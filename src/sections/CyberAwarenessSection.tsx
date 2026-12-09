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
    let visible = false, ended = false, disposed = false;
    const sync = () => {
      if (disposed) return;
      if (media.matches) {
        setActive(true); setMotionReady(false); setPlaying(false); player.pause(); return;
      }
      setMotionReady(true);
      if (!visible || document.hidden) { player.pause(); return; }
      setActive(true);
      if (!ended && !player.error) {
        player.muted = true;
        void player.play().catch(() => { if (!disposed) setPlaying(false); });
      }
    };
    const finish = () => { ended = true; };
    const observer = 'IntersectionObserver' in window ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { threshold: .2 }) : null;
    if (observer) observer.observe(node); else visible = true;
    player.addEventListener('ended', finish);
    media.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      disposed = true; observer?.disconnect(); player.pause();
      player.removeEventListener('ended', finish);
      media.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);

  const base = import.meta.env.BASE_URL;
  return (
    <section ref={section} id="cyber-awareness" className={'cyber-awareness'+(motionReady?' motion-ready':'')+(active?' is-active':'')} data-cursor-theme="light" aria-label={t('awareness.label')}>
      <img className="cyber-awareness__background" src={base+'images/img.webp'} alt="" loading="lazy" decoding="async" />
      <video ref={video} className={'cyber-awareness__video'+(playing&&!failed?' is-visible':'')} src={base+'videos/awareness-video.mp4'} poster={base+'images/img.webp'} muted playsInline preload="metadata" aria-hidden="true" tabIndex={-1}
        onPlaying={()=>setPlaying(true)} onError={()=>{setFailed(true);setPlaying(false);}} />
      <div className="cyber-awareness__card">
        <p><span className="awareness-phrase awareness-accent phase-one">{t('awareness.accentStart')}</span><span className="awareness-phrase phase-one">{t('awareness.first')}</span><span className="awareness-phrase awareness-accent phase-two">{t('awareness.accentEnd')}</span><span className="awareness-phrase phase-three">{t('awareness.last')}</span></p>
      </div>
    </section>
  );
}
