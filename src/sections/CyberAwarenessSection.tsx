import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import './CyberAwarenessSection.scss';

export default function CyberAwarenessSection() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const first = useRef<HTMLVideoElement>(null);
  const second = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    const node = section.current, a = first.current, b = second.current;
    if (!node || !a || !b) return;
    const players = [a,b];
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let front = 0, started = false, running = false, disposed = false;
    let frame = 0, pending = false, blending = false, generation = 0;
    let blendStart = 0, blendDuration = 900;
    const pause = () => players.forEach(p => p.pause());
    const rewind = (p: HTMLVideoElement) => { try { p.currentTime = 0; } catch { /* metadata not yet available */ } };
    const reset = () => {
      generation++; pause(); started = false; running = false;
      pending = false; blending = false; front = 0;
      players.forEach((p,i) => { rewind(p); p.style.opacity = '0'; p.style.zIndex = String(i === 0 ? 2 : 1); });
      setActive(false);
    };
    const play = (p: HTMLVideoElement) => { p.muted = true; return p.play(); };
    const begin = () => {
      const token = generation;
      void play(players[front]).then(() => {
        if (!disposed && token === generation && running) players[front].style.opacity = '1';
      }).catch(() => { /* retain poster if autoplay fails */ });
    };
    const measure = () => {
      if (disposed) return;
      const rect = node.getBoundingClientRect();
      const available = Math.min(rect.height, window.innerHeight);
      const intersection = Math.max(0, Math.min(rect.bottom, window.innerHeight)-Math.max(rect.top,0));
      if (media.matches) {
        if (started) reset();
        setMotionReady(false); setActive(true); return;
      }
      setMotionReady(true);
      if (intersection <= 0) { if (started) reset(); else setActive(false); return; }
      if (!started && available > 0 && intersection >= available*.7 && !document.hidden) {
        started = true; running = true; setActive(true); begin();
      } else if (started) {
        const shouldRun = !document.hidden;
        if (shouldRun !== running) {
          running = shouldRun;
          if (!running) pause();
          else {
            void play(players[front]).catch(()=>{});
            if (blending || pending) void play(players[1-front]).catch(()=>{});
          }
        }
      }
    };
    const tick = () => {
      if (disposed) return;
      measure();
      if (running && started) {
        const current = players[front], next = players[1-front];
        if (!pending && !blending && Number.isFinite(current.duration) && current.duration-current.currentTime <= .95) {
          pending = true;
          const token = generation;
          rewind(next);
          next.style.opacity = '0'; next.style.zIndex = '3';
          void play(next).then(() => {
            if (disposed || token !== generation) return;
            pending = false; blending = true;
            blendStart = next.currentTime;
            blendDuration = Math.max(200, Math.min(900,(current.duration-current.currentTime)*1000));
          }).catch(() => { if (token === generation) pending = false; });
        }
        if (blending) {
          const progress = Math.min(1, Math.max(0, (next.currentTime-blendStart)*1000/blendDuration));
          const eased = progress*progress*(3-2*progress);
          next.style.opacity = String(eased);
          if (progress >= 1) {
            next.style.opacity = '1'; next.style.zIndex = '2';
            current.style.opacity = '0'; current.style.zIndex = '1';
            current.pause(); rewind(current); front = 1-front; blending = false;
          }
        } else if (current.ended && !pending) {
          rewind(current); void play(current).catch(()=>{});
        }
      }
      frame = requestAnimationFrame(tick);
    };
    measure(); frame = requestAnimationFrame(tick);
    return () => { disposed = true; generation++; cancelAnimationFrame(frame); pause(); };
  }, []);

  const base = import.meta.env.BASE_URL;
  return (
    <section ref={section} id="cyber-awareness" className={'cyber-awareness'+(motionReady?' motion-ready':'')+(active?' is-active':'')} data-cursor-theme="light" aria-label={t('awareness.label')}>
      <div className="cyber-awareness__media" aria-hidden="true">
        <img className="cyber-awareness__background" src={base+'images/img.webp'} alt="" loading="lazy" decoding="async" />
        <video ref={first} className="cyber-awareness__video" src={base+'videos/awareness-video.mp4'} muted playsInline preload="auto" tabIndex={-1} />
        <video ref={second} className="cyber-awareness__video" src={base+'videos/awareness-video.mp4'} muted playsInline preload="auto" tabIndex={-1} />
      </div>
      <div className="cyber-awareness__card">
        <p><span className="awareness-accent">{t('awareness.accentStart')}</span>{t('awareness.first')}<span className="awareness-accent">{t('awareness.accentEnd')}</span>{t('awareness.last')}</p>
      </div>
    </section>
  );
}
