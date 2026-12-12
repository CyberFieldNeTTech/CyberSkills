import { useEffect, useRef, useState } from 'react';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

export function useButtonScramble(label: string, duration = 200, interval = 25) {
  const [text, setText] = useState(label);
  const timer = useRef(0);
  const stop = () => {
    window.clearInterval(timer.current);
    timer.current = 0;
    setText(label);
  };
  useEffect(() => {
    setText(label);
    return () => window.clearInterval(timer.current);
  }, [label]);
  const play = () => {
    stop();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    const tick = () => {
      const progress = Math.min(1, (performance.now() - start) / duration);
      if (progress === 1) { stop(); return; }
      const count = Math.floor(label.length * progress);
      setText(Array.from(label, (char, i) => char === ' ' || i < count ? char : CHARS[Math.floor(Math.random() * CHARS.length)]).join(''));
    };
    timer.current = window.setInterval(tick, interval);
    tick();
  };
  return { text, play, stop };
}

export function ButtonScrambleText({ label, text, renderText }: { label: string; text: string; renderText?: (value: string) => React.ReactNode }) {
  return <span aria-hidden="true" style={{ display: 'inline-grid', whiteSpace: 'nowrap' }}>
    <span style={{ gridArea: '1 / 1', visibility: 'hidden' }}>{renderText ? renderText(label) : label}</span>
    <span style={{ gridArea: '1 / 1', width: 0, minWidth: '100%', overflow: 'hidden' }}>{renderText ? renderText(text) : text}</span>
  </span>;
}
