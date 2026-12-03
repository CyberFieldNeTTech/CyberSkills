import { useEffect, useRef, useState } from 'react';
import { MenuPlus, ButtonPlus } from '../components/PlusIcons';
import './HeroSection.scss';

type Props = { active: boolean; onVideoReady: () => void };

export default function HeroSection({ active, onVideoReady }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paused, setPaused] = useState(true);
  const video = useRef<HTMLVideoElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      if (!active || media.matches) { video.current?.pause(); setPaused(true); }
      else { void video.current?.play().then(() => setPaused(false)).catch(() => setPaused(true)); }
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, [active]);

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus(); }
    };
    window.addEventListener('keydown', close);
    return () => window.removeEventListener('keydown', close);
  }, [menuOpen]);

  const toggleVideo = () => {
    if (!video.current) return;
    if (video.current.paused) { void video.current.play().then(() => setPaused(false)).catch(() => setPaused(true)); }
    else { video.current.pause(); setPaused(true); }
  };

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <video ref={video} className="hero__video" src={import.meta.env.BASE_URL + 'videos/hero-video.mp4'} muted playsInline preload="auto" onCanPlay={onVideoReady} onCanPlayThrough={onVideoReady} onError={onVideoReady} onEnded={() => setPaused(true)} aria-hidden="true" />
      <header className="hero__header">
        <a className="hero__brand" href="#home" onClick={() => setMenuOpen(false)}>CyberField NeT</a>
        <button ref={menuButton} className="hero__menu" type="button" aria-expanded={menuOpen} aria-controls="hero-menu" onClick={() => setMenuOpen(v => !v)}>
          меню <MenuPlus open={menuOpen} />
        </button>
        {menuOpen && <nav className="hero__nav" id="hero-menu" aria-label="Головне меню">
          <a href="#home" onClick={() => setMenuOpen(false)}>Головна</a>
          <a href="#hero-cards" onClick={() => setMenuOpen(false)}>Про курс</a>
        </nav>}
      </header>
      <div className="hero__content">
        <h1 className="hero__title" id="hero-title"><span className="hero__eyebrow">THE GRAND</span><span className="hero__headline">CYBER SKILLS</span></h1>
        <div className="hero__cards" id="hero-cards">
          <div className="hero__card hero__card--security"><p>Захисти своє цифрове майбутнє</p></div>
          <div className="hero__card hero__card--course"><p><strong>онлайн-курс</strong> з кібербезпеки</p></div>
        </div>
        <button className="hero__booking" type="button" disabled title="Бронювання буде доступне після підключення форми"><ButtonPlus/><span>забронювати місце</span></button>
      </div>
      <button className="hero__motion" type="button" aria-label={paused ? 'Відтворити відео' : 'Призупинити відео'} onClick={toggleVideo}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" focusable="false">{paused ? <path d="M5 2.5 13 8 5 13.5Z" /> : <path d="M5.5 2.5v11m5-11v11" />}</svg></button>
    </section>
  );
}
