import { useEffect, useState } from 'react';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

type Props = {
  text: string;
  active: boolean;
  delay?: number;
  step?: number;
  scrambleTime?: number;
  highlight?: boolean;
  interval?: number;
  noiseColor?: string;
};

export default function HeroDecode({ text, active, delay = 0, step = 60, scrambleTime = 160, highlight = true, interval = 70, noiseColor = '#607986' }: Props) {
  const [frame, setFrame] = useState<{ elapsed: number; noise: string }>({ elapsed: -1, noise: '' });
  const [finished, setFinished] = useState(false);
  useEffect(() => {
    if (!active) { setFinished(false); setFrame({ elapsed: -1, noise: '' }); return; }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setFinished(true); return; }
    setFinished(false);
    const start = performance.now();
    const end = delay + scrambleTime + (text.length - 1) * step + (highlight ? 550 : 0);
    const tick = () => {
      const elapsed = performance.now() - start;
      if (elapsed >= end) { window.clearInterval(timer); setFinished(true); return; }
      setFrame({ elapsed, noise: Array.from(text, () => CHARS[Math.floor(Math.random() * CHARS.length)]).join('') });
    };
    const timer = window.setInterval(tick, interval);
    tick();
    return () => window.clearInterval(timer);
  }, [text, active, delay, step, scrambleTime, highlight, interval]);

  return (
    <span className="hero-decode">
      <span className={finished ? 'hero-decode__original hero-decode__original--visible' : 'hero-decode__original'}>{text}</span>
      {!finished && <span className="hero-decode__overlay" aria-hidden="true">
        {Array.from(text, (char, i) => {
          if (char === ' ') return ' ';
          const locked = frame.elapsed >= delay + scrambleTime + i * step;
          const shown = frame.elapsed >= delay;
          const color = !locked ? noiseColor : highlight && frame.elapsed < delay + scrambleTime + i * step + 200 ? '#DB7053' : 'inherit';
          return <span className="hero-decode__glyph" key={i}>
            <span className="hero-decode__measure">{char}</span>
            <span className="hero-decode__symbol" style={{ opacity: shown ? 1 : 0, color }}>{locked ? char : frame.noise[i] || char}</span>
          </span>;
        })}
      </span>}
    </span>
  );
}
