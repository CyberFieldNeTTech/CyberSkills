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

const SVG_NS = 'http://www.w3.org/2000/svg';
const ACCENT = '#DB7053';

function addPortalSignals(svg: SVGSVGElement, animations: gsap.core.Animation[]) {
  const group = document.createElementNS(SVG_NS, 'g');
  group.id = 'hero-motion-signals';
  group.setAttribute('pointer-events', 'none');
  group.setAttribute('fill', 'none');
  group.setAttribute('stroke', ACCENT);
  group.setAttribute('stroke-linecap', 'round');
  group.setAttribute('stroke-linejoin', 'round');
  svg.appendChild(group);

  const path = (d: string, width: number, opacity = 0) => {
    const node = document.createElementNS(SVG_NS, 'path');
    node.setAttribute('d', d);
    node.setAttribute('stroke-width', String(width));
    node.setAttribute('opacity', String(opacity));
    group.appendChild(node);
    return node;
  };
  const polar = (radius: number, degrees: number) => {
    const a = degrees * Math.PI / 180;
    return [627 + radius * Math.cos(a), 627 + radius * Math.sin(a)];
  };

  // 01: independent short arcs on three concentric tracks, not a rotating portal.
  const arcs = [
    { r: 486, angle: -78, span: 22, duration: 18, direction: 1 },
    { r: 434, angle: 150, span: 15, duration: 14, direction: -1 },
    { r: 396, angle: 38, span: 12, duration: 12, direction: 1 },
  ];
  arcs.forEach(({r, angle, span, duration, direction}, i) => {
    const a = polar(r, angle), b = polar(r, angle + span);
    const arc = path('M'+a.join(' ')+' A'+r+' '+r+' 0 0 1 '+b.join(' '), i === 0 ? 2.5 : 1.8, .68);
    animations.push(gsap.to(arc, {svgOrigin:'627 627', rotation:direction*360, duration, ease:'none', repeat:-1}));
  });

  // Use real vector outlines from the blueprint; do not redraw its geometry.
  const contours = Array.from(svg.querySelectorAll<SVGPathElement>('#blueprint-tone-07 > path'))
    .map(p => {
      const b = p.getBBox();
      const x = b.x + b.width / 2, y = b.y + b.height / 2;
      return {p,b,x,y,r:Math.hypot(x-627,y-627),size:Math.max(b.width,b.height)};
    });
  const sample = (p: SVGPathElement, start: number, end: number) => {
    const length = p.getTotalLength();
    if (!Number.isFinite(length) || length < 2) return '';
    const n = Math.max(2, Math.min(28, Math.ceil(length*(end-start)/4)));
    return Array.from({length:n+1},(_,i) => {
      const point = p.getPointAtLength(length*(start+(end-start)*i/n));
      return (i?'L':'M')+point.x.toFixed(2)+' '+point.y.toFixed(2);
    }).join(' ');
  };

  // 02: highlights progress from the larger inner contours towards the opening.
  const depth = gsap.timeline({repeat:-1, repeatDelay:1.6});
  const chosen = new Set<SVGPathElement>();
  [310,245,185,125].forEach((radius,i) => {
    [-1,1].forEach(side => {
      const match = contours.filter(c=>!chosen.has(c.p) && c.size>=28 && c.size<=155 &&
        c.y<627-20 && (c.x-627)*side>12 && Math.abs(c.r-radius)<52)
        .sort((a,b)=>Math.abs(a.r-radius)-Math.abs(b.r-radius) || b.size-a.size)[0];
      if (!match) return;
      chosen.add(match.p);
      const d = sample(match.p,0,.42);
      if (!d) return;
      const line = path(d, 1.7);
      depth.fromTo(line,{opacity:0},{opacity:.83,duration:.34,ease:'sine.out'},i*.48)
        .to(line,{opacity:0,duration:.75,ease:'sine.inOut'},i*.48+.48);
    });
  });
  if (depth.duration()) animations.push(depth); else depth.kill();

  // 03: short moving packets follow existing guide/outline paths.
  const routes = Array.from(svg.querySelectorAll<SVGPathElement>(
    '#upper-left-main, #lower-left-main, #upper-right-outline, #upper-left-secondary'
  ));
  routes.forEach((source,i) => {
    const d = sample(source,0,source.id==='upper-right-outline'?.46:1);
    if (!d) return;
    const signal = path(d, 2.1);
    const length = signal.getTotalLength();
    const dash = Math.min(26,length*.22);
    signal.setAttribute('stroke-dasharray', dash+' '+(length+dash));
    const tl = gsap.timeline({repeat:-1,repeatDelay:1.4+i*.45,delay:i*.65});
    tl.fromTo(signal,{strokeDashoffset:dash,opacity:0},{strokeDashoffset:-length,opacity:.85,duration:2.5+i*.15,ease:'none'},0)
      .to(signal,{opacity:0,duration:.35},2.15+i*.15);
    animations.push(tl);
  });

  // 04: selected original small technical marks briefly turn coral.
  const ticks = contours.filter(c=>c.r>350 && c.r<540 && c.size>=5 && c.size<=19 &&
    Math.min(c.b.width,c.b.height)<c.size*.45);
  const selected: typeof ticks = [];
  for (const tick of ticks) {
    if (selected.every(t=>Math.hypot(t.x-tick.x,t.y-tick.y)>65)) selected.push(tick);
    if (selected.length>=9) break;
  }
  selected.forEach((tick,i)=>{
    const mark = path(sample(tick.p,0,.5),1.6);
    animations.push(gsap.fromTo(mark,{opacity:0},{opacity:.85,duration:1.3+(i%3)*.35,
      delay:i*.37,repeat:-1,repeatDelay:1.4+(i%4)*.3,yoyo:true,ease:'sine.inOut'}));
  });
}


export default function HeroSection({ active, brandActive, onVideoReady }: Props) {
  const { t, i18n } = useTranslation();
  const english = i18n.resolvedLanguage === 'en';
  const nextLabel = english ? 'NEXT SECTOR' : 'НАСТУПНИЙ SECTOR';
  const nextText = useButtonScramble(nextLabel);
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
    const animations: gsap.core.Animation[] = [];
    const sync = () => animations.forEach(a => a.paused(media.matches || document.hidden || !visible));
    const setup = () => {
      context?.revert();
      animations.length = 0;
      host.querySelector('#hero-motion-signals')?.remove();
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
        // Animate actual separated vector components, rather than duplicated radial masks.
        // Match tonal outlines by their shared bounds so their edges remain registered.
        const candidates = Array.from(svg.querySelectorAll<SVGPathElement>('#blueprint-tone-07 > path'));
        const details = candidates.map(p => ({ p, b: p.getBBox() }))
          .filter(({b}) => Math.max(b.width,b.height) >= 12 && Math.max(b.width,b.height) <= 165)
          .filter(({b}) => b.width > 0 && b.height > 0);
        const layers = Array.from(svg.querySelectorAll<SVGPathElement>('#blueprint-tone-06 > path, #blueprint-tone-08 > path, #blueprint-tone-09 > path'))
          .map(p => ({p,b:p.getBBox()}));
        const used = new Set<SVGPathElement>();
        details.filter((_,i) => i % 3 === 0).slice(0,48).forEach(({p,b},i) => {
          const cx = b.x+b.width/2, cy = b.y+b.height/2;
          const matches = layers.filter(({p:q,b:c}) => !used.has(q) &&
            Math.abs(c.x+c.width/2-cx)<3 && Math.abs(c.y+c.height/2-cy)<3 &&
            Math.abs(c.width-b.width)<7 && Math.abs(c.height-b.height)<7).map(x=>x.p);
          const parts = [p,...matches];
          parts.forEach(q=>used.add(q));
          animations.push(gsap.to(parts,{opacity:.35 + (i%4)*.12,
            duration:2.8+(i%6)*.55,delay:(i%9)*.18,ease:'sine.inOut',repeat:-1,yoyo:true}));
        });
        svg.querySelectorAll<SVGPathElement>('#repaired-contours path').forEach((line,i) => {
          const original = Number(line.getAttribute('opacity') || 1);
          animations.push(gsap.to(line, { opacity: original * .48,
            duration: 2.4 + (i % 4) * .45, ease: 'sine.inOut',
            repeat: -1, yoyo: true, delay: i * .12 }));
        });
        addPortalSignals(svg, animations);
      }, host);
      sync();
    };
    fetch(import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=4', { signal: controller.signal })
      .then(response => { if (!response.ok) throw new Error('Hero SVG unavailable'); return response.text(); })
      .then(source => {
        if (controller.signal.aborted) return;
        const parsed = new DOMParser().parseFromString(source, 'image/svg+xml');
        if (parsed.querySelector('parsererror')) throw new Error('Invalid Hero SVG');
        const svg = document.importNode(parsed.documentElement, true) as unknown as SVGSVGElement;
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
        fallback.src = import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=4';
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
        <p className="hero__course"><strong>{t('course')}</strong><br/>{t('courseTail')}</p>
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
      <div className="hero__sector" aria-label={english ? 'Current sector: Home' : 'Поточний сектор: Головна'}><span>001//</span><span>{english ? 'Home' : 'Головна'}</span></div>
      <a className="hero__next" aria-label={nextLabel} href="#about-course" onPointerEnter={e => { if (e.pointerType === 'mouse') nextText.play(); }} onPointerLeave={nextText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) nextText.play(); }} onBlur={nextText.stop} onClick={e => { const target = document.getElementById('about-course'); if (!target) return; e.preventDefault(); nextText.stop(); target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' }); }}><ButtonScrambleText label={nextLabel} text={nextText.text} /><MenuPlus open={false} /></a>
    </section>
  );
}
