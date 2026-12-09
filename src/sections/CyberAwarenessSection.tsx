import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import './CyberAwarenessSection.scss';

export default function CyberAwarenessSection() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(false);
  const [motionReady, setMotionReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const node = section.current, player = video.current;
    if (!node || !player) return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, started = false, ended = false, disposed = false;
    const sync = () => {
      if (disposed) return;
      if (media.matches) {
        setActive(true); setMotionReady(false); setPlaying(false); player.pause(); return;
      }
      setMotionReady(true);
      if (!visible || document.hidden) { player.pause(); return; }
      if (!started) {
        started = true;
        setActive(true);
      }
      if (!ended && !player.error) {
        player.muted = true;
        void player.play().catch(() => { if (!disposed) setPlaying(false); });
      }
    };
    const finish = () => { ended = true; };
    const measure = () => {
      const rect = node.getBoundingClientRect();
      const available = Math.min(rect.height, window.innerHeight);
      const intersection = Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0));
      // Use the visible portion of the smaller of the section and viewport.
      // Reset only after leaving completely to avoid restarting around the threshold.
      if (intersection <= 0) {
        visible = false;
        if (started) {
          started = false; ended = false;
          player.pause(); player.currentTime = 0;
          setActive(false); setPlaying(false);
        }
      } else {
        visible = available > 0 && intersection >= available * .7;
      }
      sync();
    };
    let frame = 0;
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(() => { frame = 0; measure(); });
    };
    player.addEventListener('ended', finish);
    media.addEventListener('change', measure);
    document.addEventListener('visibilitychange', measure);
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    measure();
    return () => {
      disposed = true; cancelAnimationFrame(frame); player.pause();
      player.removeEventListener('ended', finish);
      media.removeEventListener('change', measure);
      document.removeEventListener('visibilitychange', measure);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  const base = import.meta.env.BASE_URL;
  return (
    <section ref={section} id="cyber-awareness" className={'cyber-awareness'+(motionReady?' motion-ready':'')+(active?' is-active':'')} data-cursor-theme="light" aria-label={t('awareness.label')}>
      <img className="cyber-awareness__background" src={base+'images/img.webp'} alt="" loading="lazy" decoding="async" />
      <video ref={video} className={'cyber-awareness__video'+(playing&&!failed?' is-visible':'')} src={base+'videos/awareness-video.mp4'} poster={base+'images/img.webp'} muted playsInline preload="metadata" aria-hidden="true" tabIndex={-1}
        onPlaying={()=>setPlaying(true)} onError={()=>{setFailed(true);setPlaying(false);}} />
      <div className="cyber-awareness__card">
        <p><span className="awareness-accent">{t('awareness.accentStart')}</span><span className="phase-one">{t('awareness.first')}</span><span className="awareness-accent">{t('awareness.accentEnd')}</span><span className="phase-three">{t('awareness.last')}</span></p>
      </div>
    </section>
  );
}
