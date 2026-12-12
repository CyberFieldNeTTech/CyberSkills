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
        e.currentTarget.style.setProperty('--portal-x', `${((e.clientX - rect.left) / rect.width - .5) * 12}px`);
        portal.current?.style.setProperty('--portal-y', `${((e.clientY - rect.top) / rect.height - .5) * 12}px`);
      }}
      onPointerLeave={e => { e.currentTarget.style.removeProperty('--portal-x'); e.currentTarget.style.removeProperty('--portal-y'); }}>
      <img ref={portal} className="hero__portal" src={import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=3'} alt="" width="1254" height="1254" onLoad={onVideoReady} onError={onVideoReady} aria-hidden="true" />
      <svg className="hero__portal hero__portal-motion" viewBox="0 0 1254 1254" width="1254" height="1254" aria-hidden="true" focusable="false">
        <style>{`
          .hero-orbit-a,.hero-orbit-b,.hero-orbit-c {transform-origin:627px 627px}
          .hero-orbit-a{animation:heroOrbit 9s linear infinite}
          .hero-orbit-b{animation:heroOrbit 7s linear infinite reverse}
          .hero-orbit-c{animation:heroOrbit 34s linear infinite}
          .hero-depth{transform-origin:627px 627px;animation:heroDepth 5s ease-in-out infinite}
          .hero-flow{animation:heroFlow 4s linear infinite}
          .hero-wave{transform-origin:627px 627px;animation:heroWave 5s ease-out infinite}
          .hero-tick{animation:heroTick 3.8s ease-in-out infinite}
          .hero--revealed .hero__portal-motion{animation:heroBoot 1.5s ease-out both}
          @keyframes heroOrbit{to{transform:rotate(360deg)}}
          @keyframes heroDepth{0%,100%{transform:scale(.91);opacity:.28}50%{transform:scale(1.05);opacity:.8}}
          @keyframes heroFlow{to{stroke-dashoffset:-100}}
          @keyframes heroWave{0%{transform:scale(.25);opacity:0}15%{opacity:.7}80%,100%{transform:scale(1.4);opacity:0}}
          @keyframes heroTick{0%,100%{opacity:.15}45%{opacity:.9}}
          @keyframes heroBoot{from{opacity:0}to{opacity:1}}
          @media(max-width:700px){.hero--revealed .hero__portal-motion{animation:none;opacity:.55}}
          @media(prefers-reduced-motion:reduce){.hero__portal-motion{display:none}}
        `}</style>
        <g fill="none" stroke="#DB7053" strokeLinecap="butt">
          <g className="hero-orbit-a">
            <circle cx="627" cy="627" r="486" strokeWidth="3" pathLength="360" strokeDasharray="23 97 12 228"/>
            <circle cx="627" cy="627" r="493" strokeWidth="1" pathLength="360" strokeDasharray="9 111 6 234" opacity=".65"/>
          </g>
          <g className="hero-orbit-b">
            <circle cx="627" cy="627" r="392" strokeWidth="2.5" pathLength="360" strokeDasharray="18 122 9 211" strokeDashoffset="54"/>
          </g>
          <g className="hero-orbit-c" stroke="#607986">
            <circle cx="627" cy="627" r="530" strokeWidth="1.5" pathLength="360" strokeDasharray="32 88 17 223" opacity=".65"/>
            <circle cx="627" cy="627" r="450" strokeWidth="1" pathLength="360" strokeDasharray="15 105" opacity=".45"/>
          </g>
          <g className="hero-depth" strokeWidth="1.8">
            <path d="M473 539 L627 562 L781 539 L701 662 L627 716 L553 662 Z" opacity=".6"/>
            <path d="M532 579 L627 590 L722 579 L673 650 L627 684 L581 650 Z" opacity=".8"/>
          </g>
          <g className="hero-wave" strokeWidth="1.2"><path d="M552 586 L627 596 L702 586 L665 652 L627 681 L589 652 Z"/></g>
          <g strokeWidth="2" strokeDasharray="6 94">
            {['M331 450 L431 433 L516 396','M257 748 C275 806 321 868 377 918','M759 309 C807 331 857 379 904 409','M627 627 L430 823','M627 627 L824 823'].map((d,i)=><path key={d} d={d} pathLength="100" className="hero-flow" style={{animationDelay: `-${i * .73}s`}}/>)}
          </g>
          {Array.from({length:24},(_,i)=><path key={i} d="M627 82 V91" transform={`rotate(${i*15} 627 627)`} strokeWidth="2" className="hero-tick" style={{animationDelay:`-${i*.16}s`}}/>)}
        </g>
      </svg>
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
