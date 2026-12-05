import { useEffect, useRef, useState } from 'react';
import { MenuPlus, ButtonPlus } from '../components/PlusIcons';
import './HeroSection.scss';
import HeroDecode from '../components/HeroDecode';
import { useTranslation } from 'react-i18next';
import LanguageSwitch from '../components/LanguageSwitch';
import Navigation from '../components/Navigation';
import { useButtonScramble, ButtonScrambleText } from '../components/ButtonScramble';

type Props = { active: boolean; brandActive: boolean; onVideoReady: () => void };

export default function HeroSection({ active, brandActive, onVideoReady }: Props) {
  const { t } = useTranslation();
  const menuText = useButtonScramble(t('menu'));
  const bookingText = useButtonScramble(t('booking'), 300);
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

  const closeMenu = () => { setMenuOpen(false); requestAnimationFrame(() => menuButton.current?.focus({ preventScroll: true })); };

  const toggleVideo = () => {
    if (!video.current) return;
    if (video.current.paused) { void video.current.play().then(() => setPaused(false)).catch(() => setPaused(true)); }
    else { video.current.pause(); setPaused(true); }
  };

  return (
    <section className={`hero${active ? ' hero--revealed' : ''}`} id="home" aria-labelledby="hero-title">
      <video ref={video} className="hero__video" src={import.meta.env.BASE_URL + 'videos/hero-video.mp4'} muted playsInline preload="auto" onCanPlay={onVideoReady} onCanPlayThrough={onVideoReady} onError={onVideoReady} onEnded={() => setPaused(true)} aria-hidden="true" />
      <header className="hero__header">
        <a className="hero__brand" href="#home" onClick={() => setMenuOpen(false)}><HeroDecode text="CyberField NeT" active={brandActive} delay={0} step={60} scrambleTime={220} highlight={false} interval={60} noiseColor="#172B36"/></a>
        <div className="hero__header-actions"><LanguageSwitch />
        <button ref={menuButton} className="hero__menu" type="button" aria-expanded={menuOpen} aria-controls="hero-menu" aria-label={t('menu')} onPointerEnter={e => { if (e.pointerType === 'mouse') menuText.play(); }} onPointerLeave={menuText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) menuText.play(); }} onBlur={menuText.stop} onClick={() => { menuText.stop(); setMenuOpen(v => !v); }}>
          <ButtonScrambleText label={t('menu')} text={menuText.text} /> <MenuPlus />
        </button></div>
      </header>
      <Navigation open={menuOpen} onClose={closeMenu} />
      <div className="hero__content">
        <h1 className="hero__title" id="hero-title"><span className="hero__eyebrow"><HeroDecode text="THE GRAND" active={active} delay={300} step={35} scrambleTime={170}/></span><span className="hero__headline"><HeroDecode text="CYBER SKILLS" active={active} delay={550} step={85} scrambleTime={315}/></span></h1>
        <div className="hero__details">
        <div className="hero__cards" id="hero-cards">
          <div className="hero__card hero__card--security"><p>{t('security')}</p></div>
          <div className="hero__card hero__card--course"><p><strong>{t('course')}</strong> {t('courseTail')}</p></div>
        </div>
        <button className="hero__booking" type="button" aria-disabled="true" aria-label={t('booking')} title={t('bookingHint')} onPointerEnter={e => { if (e.pointerType === 'mouse') bookingText.play(); }} onPointerLeave={bookingText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) bookingText.play(); }} onBlur={bookingText.stop}><ButtonPlus/><span className="hero__booking-label"><ButtonScrambleText label={t('booking')} text={bookingText.text}/></span></button>
        </div>
      </div>
      <button className="hero__motion" type="button" aria-label={paused ? t('play') : t('pause')} onClick={toggleVideo}><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true" focusable="false">{paused ? <path d="M5 2.5 13 8 5 13.5Z" /> : <path d="M5.5 2.5v11m5-11v11" />}</svg></button>
    </section>
  );
}
