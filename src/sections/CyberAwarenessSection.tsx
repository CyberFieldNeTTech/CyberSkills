import { useLayoutEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import './CyberAwarenessSection.scss';

export default function CyberAwarenessSection() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useLayoutEffect(() => {
    const node = section.current, scene = stage.current, player = video.current;
    if (!node || !scene || !player) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(min-width: 1101px) and (max-width: 1550px)');
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const ease = (v: number) => { const t = clamp(v); return t*t*(3-2*t); };
    let frame = 0;
    let requested = false;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const bounds = scene.getBoundingClientRect();
      const progress = reduced.matches ? 1 : clamp(-rect.top / Math.max(1,node.offsetHeight-window.innerHeight));
      const desktopPin = desktop.matches && !reduced.matches;
      const expansion = ease(progress/.73);
      const copy = desktopPin ? ease((progress-.76)/.2) : ease((progress-.65)/.3);
      scene.style.setProperty('--awareness-scale',(.58+expansion*.42).toFixed(6));
      scene.style.setProperty('--awareness-radius',(desktopPin ? progress>=.76 : expansion>.995) ? '0px' : '30px');
      scene.style.setProperty('--awareness-copy-opacity',copy.toFixed(4));
      scene.style.setProperty('--awareness-panel-visibility',desktopPin && copy<.002?'hidden':'visible');
      scene.style.setProperty('--awareness-copy-shift',`${((1-copy)*22).toFixed(2)}px`);
      if (rect.top < window.innerHeight * 2 && rect.bottom > 0 && !player.hasAttribute('src')) {
        player.src = import.meta.env.BASE_URL+'videos/awareness-video.mp4';
        player.load();
      }
      const shouldPlay = bounds.bottom > 0 && bounds.top < window.innerHeight && !document.hidden && !reduced.matches;
      if (shouldPlay && !requested) {
        requested = true;
        player.muted = true;
        void player.play().catch(() => { requested = false; });
      } else if (!shouldPlay && requested) {
        requested = false;
        player.pause();
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', schedule);
    desktop.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      player.pause();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      document.removeEventListener('visibilitychange', schedule);
      reduced.removeEventListener('change', schedule);
      desktop.removeEventListener('change', schedule);
    };
  }, []);

  return (
    <section ref={section} id="cyber-awareness" className="cyber-awareness-scroll" data-cursor-theme="light" aria-label={t('awareness.label')}>
      <div className="cyber-awareness" ref={stage}>
        <div className="cyber-awareness__media" aria-hidden="true">
          <video ref={video} className="cyber-awareness__video" muted playsInline loop preload="auto" tabIndex={-1} />
        </div>
        <div className="cyber-awareness__card">
          <p><span className="awareness-accent">{t('awareness.accentStart')}</span>{t('awareness.first')}<span className="awareness-accent">{t('awareness.accentEnd')}</span>{t('awareness.last')}</p>
        </div>
      </div>
    </section>
  );
}
