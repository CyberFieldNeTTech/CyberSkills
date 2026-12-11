import { useEffect, useMemo, useState } from 'react';
import './TextType.scss';

type Props = {
  text: string;
  active: boolean;
  typingSpeed?: number;
  initialDelay?: number;
  initialVisible?: number;
};

/** One-shot terminal typing. Hidden characters reserve the final line layout. */
export default function TextType({ text, active, typingSpeed = 15, initialDelay = 650, initialVisible = 0 }: Props) {
  const chars = useMemo(() => Array.from(text), [text]);
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    setCount(initialVisible);
    setStarted(false);
    if (!active) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) {
      setCount(chars.length);
      return;
    }
    let frame = 0;
    const timer = window.setTimeout(() => {
      setStarted(true);
      const start = performance.now();
      const tick = (now: number) => {
        const next = Math.min(chars.length, Math.max(1, initialVisible) + Math.floor((now - start) / Math.max(1, typingSpeed)));
        setCount(next);
        if (next < chars.length) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, initialDelay);
    const reduce = () => {
      if (media.matches) {
        window.clearTimeout(timer);
        cancelAnimationFrame(frame);
        setCount(chars.length);
        setStarted(false);
      }
    };
    media.addEventListener('change', reduce);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      media.removeEventListener('change', reduce);
    };
  }, [active, chars, typingSpeed, initialDelay, initialVisible]);

  const cursor = active && started && count < chars.length;
  let caretIndex = count;
  while (caretIndex < chars.length && /\s/.test(chars[caretIndex])) caretIndex++;

  return (
    <span className="text-type">
      <span className="text-type__sr">{text}</span>
      <span className="text-type__content" aria-hidden="true">
        {text.split(/(\s+)/).map((part, index, parts) => {
          const offset = Array.from(parts.slice(0, index).join('')).length;
          const render = (char: string, i: number) => {
            const position = offset + i;
            return <span key={position} className={'text-type__char' + (position < Math.max(initialVisible, active ? count : 0) ? ' is-typed' : '') + (cursor && position === caretIndex ? ' has-caret' : '')}>{char}</span>;
          };
          return /^\s+$/.test(part)
            ? Array.from(part, render)
            : <span className="text-type__word" key={'word-' + index}>{Array.from(part, render)}</span>;
        })}
      </span>
    </span>
  );
}
