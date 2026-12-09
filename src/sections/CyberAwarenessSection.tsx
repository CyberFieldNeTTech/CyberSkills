import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import './CyberAwarenessSection.scss';

export default function CyberAwarenessSection() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const first = useRef<HTMLVideoElement>(null);
  const second = useRef<HTMLVideoElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const node = section.current, scene = stage.current, a = first.current, b = second.current;
    if (!node || !scene || !a || !b) return;
    const players = [a,b];
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 1101px) and (max-width: 1550px)');
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const ease = (v: number) => { const t = clamp(v); return t*t*(3-2*t); };
    let front = 0, started = false, running = false, disposed = false;
    let frame = 0, scrollFrame = 0, pending = false, blending = false, generation = 0;
    let blendStart = 0, blendDuration = 900;
    const pause = () => players.forEach(p => p.pause());
    const rewind = (p: HTMLVideoElement) => { try { p.currentTime = 0; } catch { /* metadata not yet available */ } };
    const reset = () => {
      generation++; pause(); started = false; running = false;
      pending = false; blending = false; front = 0;
      players.forEach((p,i) => { rewind(p); p.style.opacity = '0'; p.style.zIndex = String(i === 0 ? 2 : 1); });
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
      const bounds = scene.getBoundingClientRect();
      const intersection = Math.max(0, Math.min(bounds.bottom, window.innerHeight)-Math.max(bounds.top,0));
      const progress = media.matches ? 1 : clamp(-rect.top / Math.max(1,node.offsetHeight-window.innerHeight));
      const photo = ease(progress / .73);
      const copy = ease((progress-.76)/.2);
      scene.style.setProperty('--awareness-scale',(.58+photo*.42).toFixed(6));
      scene.style.setProperty('--awareness-radius',(desktop.matches ? progress>=.76 : photo>.995) ? '0px' : '30px');
      scene.style.setProperty('--awareness-copy-opacity',copy.toFixed(4));
      scene.style.setProperty('--awareness-copy-shift','0px');
      scene.style.setProperty('--awareness-panel-visibility',copy<.002?'hidden':'visible');
      if (media.matches) { if (started) reset(); return; }
      // Scale only the static first frame. Decode video once the canvas is full size.
      if (intersection <= 0 || progress < .76) { if (started) reset(); return; }
      if (!started && !document.hidden) {
        started = true; running = true; begin();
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
    const schedule = () => {
      if (!scrollFrame) scrollFrame = requestAnimationFrame(() => { scrollFrame = 0; measure(); });
    };
    measure(); frame = requestAnimationFrame(tick);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
    media.addEventListener('change', schedule);
    desktop.addEventListener('change', schedule);
    return () => {
      disposed = true; generation++;
      cancelAnimationFrame(frame); cancelAnimationFrame(scrollFrame); pause();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
      media.removeEventListener('change', schedule);
      desktop.removeEventListener('change', schedule);
    };
  }, []);

  const base = import.meta.env.BASE_URL;
  return (
    <section ref={section} id="cyber-awareness" className="cyber-awareness-scroll" data-cursor-theme="light" aria-label={t('awareness.label')}>
      <div className="cyber-awareness" ref={stage}>
      <div className="cyber-awareness__media" aria-hidden="true">
        <img className="cyber-awareness__background" src={base+'images/img.webp'} alt="" loading="lazy" decoding="async" />
        <video ref={first} className="cyber-awareness__video" src={base+'videos/awareness-video.mp4'} muted playsInline preload="auto" tabIndex={-1} />
        <video ref={second} className="cyber-awareness__video" src={base+'videos/awareness-video.mp4'} muted playsInline preload="auto" tabIndex={-1} />
      </div>
      <div className="cyber-awareness__card">
        <p><span className="awareness-accent">{t('awareness.accentStart')}</span>{t('awareness.first')}<span className="awareness-accent">{t('awareness.accentEnd')}</span>{t('awareness.last')}</p>
      </div>
      </div>
    </section>
  );
}
