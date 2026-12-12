import { useRef, useState } from 'react';
import { MenuPlus } from '../components/PlusIcons';
import bookingArt from '../assets/curriculum/booking.svg';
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
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const portal = useRef<HTMLImageElement>(null);


  const closeMenu = () => { setMenuOpen(false); requestAnimationFrame(() => menuButton.current?.focus({ preventScroll: true })); };


  return (
    <section className={`hero${active ? ' hero--revealed' : ''}`} id="home" aria-labelledby="hero-title"
      onPointerMove={e => {
        if (e.pointerType !== 'mouse' || !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
        const rect = e.currentTarget.getBoundingClientRect();
        portal.current?.style.setProperty('--portal-x', `${((e.clientX - rect.left) / rect.width - .5) * 12}px`);
        portal.current?.style.setProperty('--portal-y', `${((e.clientY - rect.top) / rect.height - .5) * 12}px`);
      }}
      onPointerLeave={() => { portal.current?.style.removeProperty('--portal-x'); portal.current?.style.removeProperty('--portal-y'); }}>
      <img ref={portal} className="hero__portal" src={import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=2'} alt="" width="1254" height="1254" onLoad={onVideoReady} onError={onVideoReady} aria-hidden="true" />
      <header className="hero__header">
        <a className="hero__brand" href="#home" onClick={() => setMenuOpen(false)}><HeroDecode text="CyberField NeT" active={brandActive} delay={0} step={60} scrambleTime={220} highlight={false} interval={60} noiseColor="#DB7053"/></a>
        <p className="hero__course"><strong>{t('course')}</strong>{' '}{t('courseTail')}</p>
        <div className="hero__header-actions"><LanguageSwitch />
        <button ref={menuButton} className="hero__menu" type="button" aria-expanded={menuOpen} aria-controls="hero-menu" aria-label={t('menu')} onPointerEnter={e => { if (e.pointerType === 'mouse') menuText.play(); }} onPointerLeave={menuText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) menuText.play(); }} onBlur={menuText.stop} onClick={() => { menuText.stop(); setMenuOpen(v => !v); }}>
          <ButtonScrambleText label={t('menu')} text={menuText.text} /> <MenuPlus open={menuOpen} />
        </button></div>
      </header>
      <Navigation open={menuOpen} onClose={closeMenu} />
      <div className="hero__content">
        <h1 className="hero__title" id="hero-title"><span className="hero__eyebrow"><HeroDecode text="THE GRAND" active={brandActive} delay={100} step={35} scrambleTime={170}/></span><span className="hero__headline"><HeroDecode text="CYBER" active={brandActive} delay={350} step={85} scrambleTime={315}/><HeroDecode text="SKILLS" active={brandActive} delay={775} step={85} scrambleTime={315}/></span></h1>
        <div className="hero__details">
        <button className="hero__booking booking-cta" type="button" aria-disabled="true" aria-label={t('booking')}><img className="booking-cta__icon" src={bookingArt} alt="" width="48" height="48"/><span className="hero__booking-label booking-cta__label">{t('booking')}</span></button>
        </div>
      </div>
      <p className="hero__security">{t('security')}</p>
    </section>
  );
}
