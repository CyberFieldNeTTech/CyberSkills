import { sectorHref } from '../sectorRoutes';
import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { MenuPlus } from '../components/PlusIcons';
import bookingArt from '../assets/curriculum/booking.svg';
import './HeroSection.scss';
import HeroDecode from '../components/HeroDecode';
import TextType from '../components/TextType';
import { useTranslation } from 'react-i18next';
import LanguageSwitch from '../components/LanguageSwitch';
import Navigation from '../components/Navigation';
import { useButtonScramble, ButtonScrambleText } from '../components/ButtonScramble';

type Props = { active: boolean; brandActive: boolean; onVideoReady: () => void; onNavigate: (id: string) => void };

const SVG_NS = 'http://www.w3.org/2000/svg';
const ACCENT = '#DB7053';


function restoreLowerPortalContour(svg: SVGSVGElement) {
  const clip = svg.querySelector<SVGPathElement>('#repair-blueprint-cut path');
  if (!clip || svg.querySelector('#lower-convergence-clean')) return;
  clip.setAttribute('d', (clip.getAttribute('d') || '') +
    ' M465 899 L789 899 L819 966 L627 986 L420 970 Z');
  const g = document.createElementNS(SVG_NS, 'g');
  g.id = 'lower-convergence-clean';
  g.setAttribute('pointer-events', 'none');
  const shape = (d: string, fill: string, opacity: number, stroke = 'none', width = 1) => {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', fill);
    p.setAttribute('opacity', String(opacity));
    p.setAttribute('stroke', stroke);
    p.setAttribute('stroke-width', String(width));
    p.setAttribute('stroke-linejoin', 'round');
    p.setAttribute('stroke-linecap', 'round');
    g.appendChild(p);
  };
  shape('M627 899 V936 M627 979 V986', 'none', .23, '#607986', .8);
  shape('M482 940 L627 979 L732 940 L627 965 Z', '#607986', .18);
  shape('M482 940 L627 979 L732 940', 'none', .35, '#607986', 1.15);
  shape('M482 940 H732', 'none', .48, '#172B36', 1.2);
  shape('M729 937 H734 V943 H729 Z', '#172B36', .72);
  // Replace the small central downward chevron and its fragmented tip.
  clip.setAttribute('d', (clip.getAttribute('d') || '') +
    ' M588 814 L627 859 L666 814 L666 829 L627 881 L588 829 Z');
  shape('M591 819 L627 864 L663 819', 'none', .38, '#607986', 1);
  shape('M627 860 L627 864', 'none', .7, '#172B36', 1.4);
  svg.insertBefore(g, svg.querySelector('#repaired-contours'));
}

function addPortalSignals(svg: SVGSVGElement, animations: gsap.core.Animation[]) {
  const group = document.createElementNS(SVG_NS, 'g');
  group.id = 'hero-motion-signals';
  group.setAttribute('pointer-events', 'none');
  group.setAttribute('fill', 'none');
  group.setAttribute('stroke', ACCENT);
  group.setAttribute('stroke-linecap', 'round');
  svg.appendChild(group);

  // The original blueprint is not a set of concentric circles.
  // These rail samples are measured from its high-opacity vector contours.
  // Never extrapolate through the gaps or across the perspective frame.
  const tracks: { rail: [number, number][]; span: number; duration: number; reverse?: boolean }[] = [
    { rail: [[8,470],[15,469],[25,470],[35,470],[45,472]], span: 12, duration: 5.2 },
    { rail: [[20,512],[30,512],[40,514],[45,516]], span: 10, duration: 4.4, reverse: true },
    { rail: [[65,532],[75,534],[85,536],[95,536],[105,536],[115,534]], span: 14, duration: 6.8 },
    { rail: [[150,529],[165,529],[180,530],[195,531],[210,531],[225,531]], span: 16, duration: 8.2, reverse: true },
    { rail: [[170,480],[180,481],[190,481],[200,481],[210,481],[220,481],[225,482]], span: 13, duration: 6.3 },
    { rail: [[250,530],[260,533],[270,534],[280,531],[285,529]], span: 11, duration: 5.4, reverse: true },
  ];
  const point = (rail: [number, number][], angle: number) => {
    let i = 1;
    while (i < rail.length - 1 && angle > rail[i][0]) i++;
    const [a, r] = rail[i - 1];
    const [b, s] = rail[i];
    const radius = r + (s - r) * (angle - a) / (b - a);
    const theta = angle * Math.PI / 180;
    return (627 + radius * Math.cos(theta)).toFixed(3) + ' ' +
      (627 + radius * Math.sin(theta)).toFixed(3);
  };
  tracks.forEach(({ rail, span, duration, reverse }, index) => {
    const min = rail[0][0];
    const end = rail[rail.length - 1][0];
    const count = index === 2 || index === 3 || index === 4 ? 2 : 1;
    const length = end - min;
    const segment = length / count;
    const arcSpan = Math.min(span, segment * .52);
    for (let lane = 0; lane < count; lane++) {
      const arc = document.createElementNS(SVG_NS, 'path');
      arc.setAttribute('stroke-width', index % 2 ? '2.1' : '2.5');
      arc.setAttribute('opacity', '.95');
      arc.setAttribute('stroke-linejoin', 'round');
      group.appendChild(arc);
      const lo = min + lane * segment + .5;
      const hi = min + (lane + 1) * segment - arcSpan - .5;
      const phase = { angle: reverse ? hi : lo };
      const draw = () => {
        const steps = Math.ceil(arcSpan / .35);
        let d = 'M' + point(rail, phase.angle);
        for (let i = 1; i <= steps; i++) d += ' L' + point(rail, phase.angle + arcSpan * i / steps);
        arc.setAttribute('d', d);
      };
      draw();
      animations.push(gsap.to(phase, {
        angle: reverse ? lo : hi, duration: duration * .5 / count,
        ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: draw,
      }));
    }
  });
}


function addPortalChoreography(svg: SVGSVGElement, animations: gsap.core.Animation[], coreAnimations: gsap.core.Animation[]) {
  const effects = document.createElementNS(SVG_NS, 'g');
  effects.id = 'hero-choreography';
  effects.setAttribute('pointer-events', 'none');
  effects.setAttribute('aria-hidden', 'true');
  svg.appendChild(effects);

  // Energy packets travel on existing repaired technical lines, never on
  // invented paths. The original line remains visible below each packet.
  const routes = ['lower-left-main', 'lower-left-secondary'];
  routes.forEach((id, i) => {
    const source = svg.querySelector<SVGPathElement>('#' + id);
    if (!source) return;
    const length = source.getTotalLength();
    if (length < 20) return;
    const packet = document.createElementNS(SVG_NS, 'path');
    packet.setAttribute('d', source.getAttribute('d') || '');
    packet.setAttribute('fill', 'none');
    packet.setAttribute('stroke', i % 2 ? '#607986' : ACCENT);
    packet.setAttribute('stroke-width', '2.6');
    packet.setAttribute('stroke-linecap', 'round');
    const size = Math.min(42, length * .18);
    packet.setAttribute('stroke-dasharray', size + ' ' + (length + size));
    packet.setAttribute('stroke-dashoffset', String(size));
    packet.setAttribute('opacity', '0');
    effects.appendChild(packet);
    const state = { offset: size, alpha: 0 };
    const draw = () => {
      packet.setAttribute('stroke-dashoffset', String(state.offset));
      packet.setAttribute('opacity', String(state.alpha));
    };
    const tl = gsap.timeline({ repeat: -1, delay: .4 + i * .65, repeatDelay: 2.8 + i * .45 });
    tl.to(state, { offset: -length, duration: 2.4 + i * .12, ease: 'none', onUpdate: draw }, 0)
      .to(state, { alpha: .95, duration: .35, ease: 'sine.inOut', onUpdate: draw }, 0)
      .to(state, { alpha: 0, duration: .4, ease: 'sine.inOut', onUpdate: draw }, 2 + i * .12)
      .set(state, { offset: size, alpha: 0 });
    animations.push(tl);
  });

  // Three independently moving perspective levels, traced directly from
  // verified original vector components. The structural artwork stays fixed.
  const levels = [
    { ids: [174,253,319,354,725,726,829,830], scale: 1.075, phase: 0 },
    { ids: [202,335,375,398,407,421,422,426,428,459,700], scale: 1.105, phase: .32 },
    { ids: [269,310,349,417,440,460,466,479,509,535,703], scale: 1.15, phase: .64 },
  ];
  const rings = levels.map(({ids, scale, phase}) => {
    const layer = document.createElementNS(SVG_NS, 'g');
    layer.setAttribute('fill', ACCENT);
    layer.setAttribute('fill-rule', 'evenodd');
    layer.setAttribute('opacity', '0');
    effects.appendChild(layer);
    ids.forEach(id => {
      const original = svg.querySelector('#blueprint-tone-07-part-' + id);
      if (!original) return;
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', original.getAttribute('d') || '');
      layer.appendChild(p);
    });
    return {layer, scale, phase};
  });
  // Strong, directed inward travel. Fade at the endpoints so the loop never
  // jumps. A second packet follows the first; no artificial orbit geometry.
  const clock = { time: 0 };
  const render = () => {
    const t = clock.time;
    const cycle = t % 6;
    rings.forEach(({layer, scale, phase}, i) => {
      const local = (cycle + 6 - phase) % 6;
      const p = Math.min(1, local / 2.7);
      const alpha = local < 2.7 ? Math.sin(Math.PI * p) ** .65 : 0;
      const s = scale - (scale - .87) * p;
      layer.setAttribute('transform', 'translate(627 627) scale(' + s.toFixed(4) + ') translate(-627 -627)');
      layer.setAttribute('opacity', (alpha * (.85 + i * .06)).toFixed(3));
    });
  };
  render();
  const coreMotion = gsap.to(clock, {time: 12, duration: 12, ease: 'none', repeat: -1, onUpdate: render, paused: true});
  coreAnimations.push(coreMotion);

  // Core and the existing brand respond together at the end of each inward
  // sequence, without changing text position or triggering the decoder again.
  const brand = svg.closest('.hero')?.querySelector<HTMLElement>('.hero__brand');
  if (brand) {
    const tl = gsap.timeline({repeat: -1, paused: true});
    tl.to(brand, {opacity: .68, duration: 1.8, ease: 'sine.inOut'})
      .to(brand, {opacity: 1, duration: .65, ease: 'power2.out'})
      .to(brand, {opacity: .85, duration: .7, ease: 'sine.inOut'})
      .to(brand, {opacity: 1, duration: .65, ease: 'sine.inOut'})
      .to({}, {duration: 2.2});
    coreAnimations.push(tl);
  }
  return () => { effects.remove(); };
}

export default function HeroSection({ active, onVideoReady, onNavigate }: Props) {
  const { t, i18n } = useTranslation();
  const english = i18n.resolvedLanguage === 'en';
  const nextLabel = english ? '002// THE COURSE' : '002// ПРО КУРС';
  const nextAriaLabel = english ? '002// About the course' : nextLabel;
  const nextText = useButtonScramble(nextLabel);
  const menuText = useButtonScramble(t('menu'));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const portal = useRef<HTMLDivElement>(null);
  const entranceTime = useRef<number | null>(null);
  const coreStart = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (!active) { entranceTime.current = null; return; }
    entranceTime.current = performance.now();
    coreStart.current?.();
  }, [active]);
  const ready = useRef(onVideoReady);
  ready.current = onVideoReady;
  useEffect(() => {
    const host = portal.current;
    if (!host) return;
    const controller = new AbortController();
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let context: gsap.Context | undefined;
    let cleanupChoreography: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    let visible = true;
    const animations: gsap.core.Animation[] = [];
    const coreAnimations: gsap.core.Animation[] = [];
    let coreTimer = 0;
    let coreStarted = false;
    const startCore = () => {
      window.clearTimeout(coreTimer);
      if (entranceTime.current === null || coreStarted || !coreAnimations.length) return;
      coreTimer = window.setTimeout(() => { coreStarted = true; sync(); }, Math.max(0, 1800 - (performance.now() - entranceTime.current)));
    };
    coreStart.current = startCore;
    const sync = () => {
      const paused = media.matches || document.hidden || !visible;
      animations.forEach(a => a.paused(paused));
      coreAnimations.forEach(a => a.paused(paused || !coreStarted));
    };
    const setup = () => {
      cleanupChoreography?.();
      cleanupChoreography = undefined;
      context?.revert();
      animations.length = 0;
      coreAnimations.length = 0;
      coreStarted = false;
      window.clearTimeout(coreTimer);
      host.querySelector('#hero-motion-signals')?.remove();
      host.querySelector('#hero-choreography')?.remove();
      if (media.matches) return;
      context = gsap.context(() => {
        const svg = host.querySelector('svg');
        if (!svg) return;
        // Original coral accents stay registered to the blueprint; only the clean
        // analytic ring arcs rotate. Do not move irregular traced contours.
        svg.querySelectorAll<SVGGElement>('#coral > g').forEach((part, i) => {
          if (!part.querySelector('path')) return;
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
        details.filter((_,i) => i % 3 === 0).slice(0,16).forEach(({p,b},i) => {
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
        cleanupChoreography = addPortalChoreography(svg, animations, coreAnimations);
        addPortalSignals(svg, animations);
      }, host);
      sync();
      startCore();
    };
    fetch(import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=8', { signal: controller.signal })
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
        restoreLowerPortalContour(svg);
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
        fallback.src = import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=8';
        host.replaceChildren(fallback);
      });
    media.addEventListener('change', setup);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.clearTimeout(coreTimer); coreStart.current = null; controller.abort(); observer?.disconnect(); cleanupChoreography?.(); context?.revert();
      media.removeEventListener('change', setup);
      document.removeEventListener('visibilitychange', sync);
      host.replaceChildren();
    };
  }, []);


  const closeMenu = () => { setMenuOpen(false); requestAnimationFrame(() => menuButton.current?.focus({ preventScroll: true })); };


  return (
    <section className={`hero${active ? ' hero--revealed' : ''}`} id="home" aria-labelledby="hero-title">
      <div ref={portal} className="hero__portal" aria-hidden="true" style={{ aspectRatio: "1 / 1" }} />
      <header className="hero__header">
        <p className="hero__security"><TextType text={t('security')} active={active} initialDelay={400} typingSpeed={20}/></p>
        <p className="hero__course"><strong><TextType text={t('course')} active={active} initialDelay={500} typingSpeed={20}/></strong><TextType text={t('courseTail')} active={active} initialDelay={700} typingSpeed={20}/></p>
        <div className="hero__header-actions"><LanguageSwitch introActive={active} />
        <button ref={menuButton} className="hero__menu" type="button" aria-expanded={menuOpen} aria-controls="hero-menu" aria-label={t('menu')} onPointerEnter={e => { if (e.pointerType === 'mouse') menuText.play(); }} onPointerLeave={menuText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) menuText.play(); }} onBlur={menuText.stop} onClick={() => { menuText.stop(); setMenuOpen(v => !v); }}>
          <span className="hero__intro-menu"><TextType text={t('menu')} active={active} initialDelay={850} typingSpeed={20}/></span><span className="hero__idle-menu"><ButtonScrambleText label={t('menu')} text={menuText.text} /></span> <MenuPlus open={menuOpen} />
        </button></div>
      </header>
      <Navigation open={menuOpen} onClose={closeMenu} onNavigate={onNavigate} />
      <div className="hero__content">
        <h1 className="hero__title" id="hero-title"><span className="hero__eyebrow"><HeroDecode text="THE GRAND" active={active} delay={600} step={45} scrambleTime={180} highlight={false} noiseColor="#172B36"/></span><span className="hero__headline"><HeroDecode text="CYBER" active={active} delay={1000} step={85} scrambleTime={315} highlight={false} noiseColor="#172B36"/><HeroDecode text="SKILLS" active={active} delay={1600} step={85} scrambleTime={315} highlight={false} noiseColor="#172B36"/></span></h1>
        <div className="hero__details">
        <button className="hero__booking booking-cta" type="button" onClick={()=>onNavigate('contact')} aria-label={t('booking')}><img className="booking-cta__icon" src={bookingArt} alt="" width="48" height="48"/><span className="hero__booking-label booking-cta__label"><TextType text={t('booking')} active={active} initialDelay={2200} typingSpeed={20}/></span></button>
        </div>
      </div>
      <div className="hero__brand" aria-label="CyberField NeT">{['Cyber','Field','NeT'].map((word,i)=><span key={word}><HeroDecode text={word} active={active} delay={1800+i*110} step={60} scrambleTime={220} highlight={false} interval={60} noiseColor="#DB7053"/></span>)}</div>
      <div className="hero__sector" aria-label={english ? 'Current sector: Home' : 'Поточний сектор: Головна'}><span><TextType text="001//" active={active} initialDelay={2500} typingSpeed={20}/></span><span><TextType text={english ? 'Home' : 'Головна'} active={active} initialDelay={2650} typingSpeed={20}/></span></div>
      <a className="hero__next" aria-label={nextAriaLabel} href={sectorHref('about-course')} onPointerEnter={e => { if (e.pointerType === 'mouse') nextText.play(); }} onPointerLeave={nextText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) nextText.play(); }} onBlur={nextText.stop} onClick={e => { if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return; e.preventDefault(); nextText.stop(); onNavigate('about-course'); }}><span className="hero__intro-next"><TextType text={nextLabel} active={active} initialDelay={2600} typingSpeed={20}/></span><span className="hero__idle-next"><ButtonScrambleText label={nextLabel} text={nextText.text} /></span><MenuPlus open={false} /></a>
    </section>
  );
}
