import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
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
  const portal = useRef<HTMLDivElement>(null);
  const ready = useRef(onVideoReady);
  ready.current = onVideoReady;
  useEffect(() => {
    const host = portal.current;
    if (!host) return;
    const controller = new AbortController();
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let context: gsap.Context | undefined;
    let observer: IntersectionObserver | undefined;
    let visible = true;
    const animations: gsap.core.Tween[] = [];
    const sync = () => animations.forEach(a => a.paused(media.matches || document.hidden || !visible));
    const setup = () => {
      context?.revert();
      animations.length = 0;
      if (media.matches) return;
      context = gsap.context(() => {
        const svg = host.querySelector('svg');
        if (!svg) return;
        // Keep the tonal layers of each original coral assembly together.
        svg.querySelectorAll<SVGGElement>('#coral > g').forEach((part, i) => {
          const inner = part.id.includes('inner');
          const middle = part.id.includes('middle');
          const duration = (inner ? 5.2 : middle ? 7.4 : 9.6) + (i % 4) * .65;
          const angle = (i % 2 ? -1 : 1) * (inner ? 2.2 : middle ? 1.4 : .85);
          animations.push(gsap.to(part, { svgOrigin: '627 627', rotation: angle,
            duration, ease: 'sine.inOut', repeat: -1, yoyo: true }));
          animations.push(gsap.to(part, { opacity: .48 + (i % 4) * .1,
            duration: 2.5 + (i % 5) * .55, delay: (i % 6) * .12,
            ease: 'sine.inOut', repeat: -1, yoyo: true }));
        });
        // Radial zones preserve compound paths and their holes.
        svg.querySelectorAll<SVGGElement>('[data-hero-zone]').forEach((zone, i) => {
          animations.push(gsap.to(zone, { opacity: [.78,.62,.56,.67][i],
            duration: 3.8 + i * .8, ease: 'sine.inOut', repeat: -1, yoyo: true }));
        });
        svg.querySelectorAll<SVGPathElement>('#repaired-contours path').forEach((line,i) => {
          const original = Number(line.getAttribute('opacity') || 1);
          animations.push(gsap.to(line, { opacity: original * .48,
            duration: 2.4 + (i % 4) * .45, ease: 'sine.inOut',
            repeat: -1, yoyo: true, delay: i * .12 }));
        });
      }, host);
      sync();
    };
    fetch(import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=3', { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Hero SVG unavailable'); return response.text(); })
      .then(source => {
        if (controller.signal.aborted) return;
        const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
        if (parsed.querySelector('parsererror')) throw new Error('Invalid Hero SVG');
        const svg = document.importNode(parsed.documentElement, true) as unknown as SVGSVGElement;
        const ns = 'http://www.w3.org/2000/svg';
        svg.querySelectorAll('style, [mask="url(#hero-scan-mask)"]').forEach(node => node.remove());
        svg.querySelectorAll('#coral > g').forEach(node => node.removeAttribute('style'));
        const blueprint = svg.querySelector('#blueprint');
        const defs = svg.querySelector('defs');
        if (blueprint && defs && blueprint.parentNode) {
          const parent = blueprint.parentNode;
          defs.appendChild(blueprint);
          const radii = [0, 115, 320, 485, 1000];
          for (let i = 0; i < radii.length - 1; i++) {
            const clip = document.createElementNS(ns,'clipPath');
            clip.id = 'hero-zone-clip-' + i;
            const ring = document.createElementNS(ns,'path');
            const circle = (r: number) => 'M' + (627-r) + ' 627a' + r + ' ' + r + ' 0 1 0 ' + (2*r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2*r) + ' 0Z';
            ring.setAttribute('d', circle(radii[i+1]) + (radii[i] ? circle(radii[i]) : ''));
            ring.setAttribute('clip-rule','evenodd');
            clip.appendChild(ring); defs.appendChild(clip);
            const zone = document.createElementNS(ns,'g');
            zone.setAttribute('data-hero-zone', ['core','inner','middle','outer'][i]);
            zone.setAttribute('clip-path','url(#' + clip.id + ')');
            const use = document.createElementNS(ns,'use');
            use.setAttribute('href','#blueprint');
            zone.appendChild(use); parent.appendChild(zone);
          }
        }
        svg.setAttribute('aria-hidden','true');
        svg.setAttribute('focusable','false');
        svg.style.display = 'block';
        svg.style.width = '100%';
        svg.style.height = 'auto';
        host.replaceChildren(svg);
        setup();
        if ('IntersectionObserver' in window) {
          observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
          observer.observe(host);
        }
        ready.current();
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        const fallback = new Image();
        fallback.alt = '';
        fallback.style.cssText = 'display:block;width:100%;height:auto';
        fallback.onload = fallback.onerror = () => { if (!controller.signal.aborted) ready.current(); };
        fallback.src = import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=3';
        host.replaceChildren(fallback);
      });
    media.addEventListener('change', setup);
    document.addEventListener('visibilitychange', sync);
    return () => {
      controller.abort(); observer?.disconnect(); context?.revert();
      media.removeEventListener('change', setup);
      document.removeEventListener('visibilitychange', sync);
      host.replaceChildren();
    };
  }, []);


  const closeMenu = () => { setMenuOpen(false); requestAnimationFrame(() => menuButton.current?.focus({ preventScroll: true })); };


  return (
    <section className={`hero${active ? ' hero--revealed' : ''}`} id="home" aria-labelledby="hero-title"
      onPointerMove={e => {
        if (e.pointerType !== 'mouse' || !window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
        const rect = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--portal-x', `${((e.clientX - rect.left) / rect.width - .5) * 12}px`);
        e.currentTarget.style.setProperty('--portal-y', `${((e.clientY - rect.top) / rect.height - .5) * 12}px`);
      }}
      onPointerLeave={e => { e.currentTarget.style.removeProperty('--portal-x'); e.currentTarget.style.removeProperty('--portal-y'); }}>
      <div ref={portal} className="hero__portal" aria-hidden="true" style={{ aspectRatio: "1 / 1" }} />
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
