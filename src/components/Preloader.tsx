import { useEffect, useRef, useState } from 'react';
import './Preloader.scss';
import { useTranslation } from 'react-i18next';

const TITLE = 'CyberField NeT';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
type Props = { ready: boolean; onReveal: () => void; onComplete: () => void };

export default function Preloader({ ready, onReveal, onComplete }: Props) {
  const { t } = useTranslation();
  const readyRef = useRef(ready);
  const [progress, setProgress] = useState(0);
  const [decoded, setDecoded] = useState(TITLE);
  const [exiting, setExiting] = useState(false);

  useEffect(() => { readyRef.current = ready; }, [ready]);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const min = reduced ? 0 : 850;
    const limit = 5500;
    let fontsReady = !document.fonts;
    let cancelled = false;
    if (document.fonts) {
      void Promise.allSettled([
        document.fonts.load('400 16px "Departure Mono"'),
        document.fonts.load('500 16px "Fira Code"'),
        document.fonts.ready,
      ]).then(() => { if (!cancelled) fontsReady = true; });
    }
    let tick = 0;
    let finish = 0;
    let reveal = 0;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const step = () => {
      const elapsed = performance.now() - start;
      const done = (readyRef.current && (fontsReady || elapsed >= 2500) && elapsed >= min) || elapsed >= limit;
      const p = done ? 100 : Math.min(95, Math.floor(95 * elapsed / Math.max(min, 1)));
      setProgress(p);
      const n = Math.floor(TITLE.length * Math.min(1, elapsed / 850));
      setDecoded(reduced || done ? TITLE : Array.from(TITLE, (c, i) =>
        c === ' ' || i < n ? c : CHARS[Math.floor(Math.random() * CHARS.length)]
      ).join(''));
      if (done) {
        reveal = window.setTimeout(() => {
          onReveal();
          setExiting(true);
          finish = window.setTimeout(onComplete, reduced ? 0 : 650);
        }, reduced ? 0 : 100);
      } else {
        tick = window.setTimeout(step, reduced ? 100 : 40);
      }
    };
    step();
    return () => {
      cancelled = true;
      window.clearTimeout(tick);
      window.clearTimeout(reveal);
      window.clearTimeout(finish);
      document.body.style.overflow = previous;
    };
  }, [onReveal, onComplete]);

  return (
    <div className={'preloader' + (exiting ? ' preloader--exit' : '')} role="status" aria-label={t('loading')}>
      <div className="preloader__inner" aria-hidden="true">
        <div className="preloader__title" aria-hidden="true">
          {Array.from(decoded, (c, i) => <span key={i}>{c === ' ' ? '\u00a0' : c}</span>)}
        </div>
        <div className="preloader__line"><div className="preloader__fill" style={{ width: progress + '%' }} /></div>
        <div className="preloader__status">SYSTEM LOADING / {progress}%</div>
      </div>
    </div>
  );
}
