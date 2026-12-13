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
  tracks.forEach(({ rail, span, duration, reverse }) => {
    const arc = document.createElementNS(SVG_NS, 'path');
    arc.setAttribute('stroke-width', '2.5');
    arc.setAttribute('opacity', '.9');
    group.appendChild(arc);
    const min = rail[0][0];
    const max = rail[rail.length - 1][0] - span;
    const phase = { angle: reverse ? max : min };
    const draw = () => {
      const steps = Math.ceil(span / .5);
      let d = 'M' + point(rail, phase.angle);
      for (let i = 1; i <= steps; i++) d += ' L' + point(rail, phase.angle + span * i / steps);
      arc.setAttribute('d', d);
    };
    draw();
    animations.push(gsap.to(phase, {
      angle: reverse ? min : max, duration, ease: 'sine.inOut', repeat: -1,
      yoyo: true, onUpdate: draw,
    }));
  });
}


function addPortalChoreography(svg: SVGSVGElement, animations: gsap.core.Animation[]) {
  const effects = document.createElementNS(SVG_NS, 'g');
  effects.id = 'hero-choreography';
  effects.setAttribute('pointer-events', 'none');
  effects.setAttribute('aria-hidden', 'true');
  svg.appendChild(effects);

  // Energy packets travel on existing repaired technical lines, never on
  // invented paths. The original line remains visible below each packet.
  const routes = ['upper-left-main', 'upper-left-secondary', 'lower-left-main',
    'lower-left-secondary', 'coral-upper-left-arc'];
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

  // Preserve the actual blueprint contours: no scaling, shifting, or new
  // circles. A masked duplicate of the original artwork carries the depth
  // waves, including long compound contours that cannot be split safely.
  const source = svg.querySelector<SVGGElement>('#blueprint');
  const defs = document.createElementNS(SVG_NS, 'defs');
  effects.appendChild(defs);
  const ns = SVG_NS;
  const makeMask = (id: string, stops: [string, string][]) => {
    const gradient = document.createElementNS(ns, 'radialGradient');
    gradient.id = id + '-gradient';
    gradient.setAttribute('gradientUnits', 'userSpaceOnUse');
    gradient.setAttribute('cx', '627');
    gradient.setAttribute('cy', '627');
    gradient.setAttribute('r', '600');
    stops.forEach(([offset, opacity]) => {
      const stop = document.createElementNS(ns, 'stop');
      stop.setAttribute('offset', offset);
      stop.setAttribute('stop-color', 'white');
      stop.setAttribute('stop-opacity', opacity);
      gradient.appendChild(stop);
    });
    defs.appendChild(gradient);
    const mask = document.createElementNS(ns, 'mask');
    mask.id = id;
    mask.setAttribute('maskUnits', 'userSpaceOnUse');
    mask.setAttribute('x', '0');
    mask.setAttribute('y', '0');
    mask.setAttribute('width', '1254');
    mask.setAttribute('height', '1254');
    const rect = document.createElementNS(ns, 'rect');
    rect.setAttribute('width', '1254');
    rect.setAttribute('height', '1254');
    rect.setAttribute('fill', 'url(#' + gradient.id + ')');
    mask.appendChild(rect);
    defs.appendChild(mask);
    return gradient;
  };
  const wave = makeMask('hero-depth-wave', [['0','0'],['.2','0'],['.34','1'],['.48','0'],['1','0']]);
  const core = makeMask('hero-core-wave', [['0','0'],['.08','.85'],['.24','1'],['.42','0'],['1','0']]);
  const createOverlay = (id: string, color: string) => {
    if (!source) return null;
    const layer = document.createElementNS(ns, 'g');
    layer.setAttribute('mask', 'url(#' + id + ')');
    layer.setAttribute('clip-path', 'url(#repair-blueprint-cut)');
    // Use references, not millions of duplicate path coordinates.
    // Source has its own explicit fill: use CSS on a small referenced
    // subset instead of modifying the base source's paint.
    const tones = ['blueprint-tone-07','blueprint-tone-08','blueprint-tone-09'];
    const ink = document.createElementNS(ns, 'g');
    ink.setAttribute('fill', color);
    ink.setAttribute('fill-rule', 'evenodd');
    ink.setAttribute('clip-path', 'url(#labels-6)');
    tones.forEach(tone => {
      if (!svg.querySelector('#' + tone)) return;
      const ref = document.createElementNS(ns, 'use');
      ref.setAttribute('href', '#' + tone);
      ink.appendChild(ref);
    });
    layer.appendChild(ink);
    layer.setAttribute('opacity', '0');
    effects.appendChild(layer);
    return layer;
  };
  const depthLayer = createOverlay('hero-depth-wave', ACCENT);
  const coreLayer = createOverlay('hero-core-wave', ACCENT);
  // Individual accents remain attached to their own original geometry.
  const candidates = Array.from(svg.querySelectorAll<SVGPathElement>('#blueprint-tone-07 > path'))
    .filter(p => (p.getAttribute('d') || '').length < 8000)
    .map(p => {
      const b = p.getBBox();
      const x = b.x + b.width / 2 - 627, y = b.y + b.height / 2 - 627;
      return { p, b, r: Math.hypot(x, y), angle: (Math.atan2(y, x) + Math.PI * 2) % (Math.PI * 2) };
    })
    .filter(({b, r}) => r > 65 && r < 600 && Math.max(b.width, b.height) >= 5 &&
      Math.max(b.width, b.height) <= 135 && b.width > 0 && b.height > 0);
  const chosen: typeof candidates = [];
  for (let ring = 0; ring < 4; ring++) {
    for (let sector = 0; sector < 12; sector++) {
      const match = candidates.find(c => Math.floor((c.r - 65) / 140) === ring &&
        Math.floor(c.angle / (Math.PI / 6)) === sector);
      if (match) chosen.push(match);
    }
  }
  const markers = document.createElementNS(ns, 'g');
  markers.setAttribute('clip-path', 'url(#repair-blueprint-cut)');
  effects.appendChild(markers);
  const highlights = chosen.map(({p, r, angle}, i) => {
    const node = document.createElementNS(ns, 'path');
    node.setAttribute('d', p.getAttribute('d') || '');
    node.setAttribute('fill-rule', 'evenodd');
    node.setAttribute('fill', i % 4 === 3 ? '#607986' : ACCENT);
    node.setAttribute('opacity', '0');
    markers.appendChild(node);
    return { node, r, angle };
  });
  const clock = { time: 0 };
  const pointer = { x: 0, y: 0, active: 0 };
  const target = { x: 0, y: 0, active: 0 };
  const envelope = (d: number, width: number) => {
    const t = Math.max(0, 1 - Math.abs(d) / width);
    return t * t * (3 - 2 * t);
  };
  const render = () => {
    const time = clock.time;
    const scan = time / 8 * Math.PI * 2;
    const beat = (time + 1.1) % 12;
    const travel = Math.max(0, Math.min(1, (beat - .9) / 3.4));
    const front = 60 + travel * 570;
    const strength = envelope(beat - 2.6, 2.15);
    const breath = .5 + .5 * Math.sin(time * Math.PI / 2);
    // A core charge precedes the major outward activation every 12 seconds.
    coreLayer?.setAttribute('opacity', (.16 + .28 * breath + .52 * envelope(beat - .8, 1.3)).toFixed(3));
    const stops = wave.querySelectorAll('stop');
    const center = front / 600;
    [Math.max(0, center - .15), Math.max(0, center - .07), Math.min(1, center), Math.min(1, center + .12), 1]
      .forEach((v, i) => stops[i]?.setAttribute('offset', String(Math.min(1, v))));
    depthLayer?.setAttribute('opacity', (.96 * strength).toFixed(3));
    pointer.x += (target.x - pointer.x) * .075;
    pointer.y += (target.y - pointer.y) * .075;
    pointer.active += (target.active - pointer.active) * .075;
    highlights.forEach(({node, r, angle}, i) => {
      const delta = Math.atan2(Math.sin(angle - scan), Math.cos(angle - scan));
      const sweep = envelope(delta, .55) * .58;
      const pulse = envelope(r - front, 105) * strength * .96;
      const activity = (.5 + .5 * Math.sin(time * Math.PI * 2 / 24 * (4 + i % 5) + i * 2.4)) ** 4 * .42;
      const x = r * Math.cos(angle), y = r * Math.sin(angle);
      const response = envelope(Math.hypot(x - pointer.x, y - pointer.y), 190) * pointer.active * .68;
      node.setAttribute('opacity', Math.min(.98, Math.max(sweep, pulse, activity, response)).toFixed(3));
    });
  };
  // Pointer reaction is ink-only: no geometric distortion or parallax
  // that would separate adjacent contour layers.
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const matrix = svg.getScreenCTM();
    if (!matrix) return;
    const point = svg.createSVGPoint();
    point.x = event.clientX; point.y = event.clientY;
    const local = point.matrixTransform(matrix.inverse());
    target.x = local.x - 627; target.y = local.y - 627;
    target.active = Math.hypot(target.x, target.y) < 630 ? 1 : 0;
  };
  const onLeave = () => { target.active = 0; };
  const section = svg.closest('.hero');
  section?.addEventListener('pointermove', onPointer as EventListener);
  section?.addEventListener('pointerleave', onLeave);
  render();
  const timeline = gsap.to(clock, { time: 24, duration: 24, ease: 'none', repeat: -1, onUpdate: render });
  animations.push(timeline);
  return () => {
    section?.removeEventListener('pointermove', onPointer as EventListener);
    section?.removeEventListener('pointerleave', onLeave);
  };
}

export default function HeroSection({ active, brandActive, onVideoReady, onNavigate }: Props) {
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
    let cleanupChoreography: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    let visible = true;
    const animations: gsap.core.Animation[] = [];
    const sync = () => animations.forEach(a => a.paused(media.matches || document.hidden || !visible));
    const setup = () => {
      cleanupChoreography?.();
      cleanupChoreography = undefined;
      context?.revert();
      animations.length = 0;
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
        cleanupChoreography = addPortalChoreography(svg, animations);
        addPortalSignals(svg, animations);
      }, host);
      sync();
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
      controller.abort(); observer?.disconnect(); cleanupChoreography?.(); context?.revert();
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
        <p className="hero__security">{t('security')}</p>
        <p className="hero__course"><strong>{t('course')}</strong><br/>{t('courseTail')}</p>
        <div className="hero__header-actions"><LanguageSwitch />
        <button ref={menuButton} className="hero__menu" type="button" aria-expanded={menuOpen} aria-controls="hero-menu" aria-label={t('menu')} onPointerEnter={e => { if (e.pointerType === 'mouse') menuText.play(); }} onPointerLeave={menuText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) menuText.play(); }} onBlur={menuText.stop} onClick={() => { menuText.stop(); setMenuOpen(v => !v); }}>
          <ButtonScrambleText label={t('menu')} text={menuText.text} /> <MenuPlus open={menuOpen} />
        </button></div>
      </header>
      <Navigation open={menuOpen} onClose={closeMenu} onNavigate={onNavigate} />
      <div className="hero__content">
        <h1 className="hero__title" id="hero-title"><span className="hero__eyebrow"><HeroDecode text="THE GRAND" active={brandActive} delay={100} step={35} scrambleTime={170}/></span><span className="hero__headline"><HeroDecode text="CYBER" active={brandActive} delay={350} step={85} scrambleTime={315}/><HeroDecode text="SKILLS" active={brandActive} delay={775} step={85} scrambleTime={315}/></span></h1>
        <div className="hero__details">
        <button className="hero__booking booking-cta" type="button" aria-disabled="true" aria-label={t('booking')}><img className="booking-cta__icon" src={bookingArt} alt="" width="48" height="48"/><span className="hero__booking-label booking-cta__label">{t('booking')}</span></button>
        </div>
      </div>
      <div className="hero__brand" aria-label="CyberField NeT">{['Cyber','Field','NeT'].map((word,i)=><span key={word}><HeroDecode text={word} active={brandActive} delay={i*110} step={60} scrambleTime={220} highlight={false} interval={60} noiseColor="#DB7053"/></span>)}</div>
      <div className="hero__sector" aria-label={english ? 'Current sector: Home' : 'Поточний сектор: Головна'}><span>001//</span><span>{english ? 'Home' : 'Головна'}</span></div>
      <a className="hero__next" aria-label={nextLabel} href="#about-course" onPointerEnter={e => { if (e.pointerType === 'mouse') nextText.play(); }} onPointerLeave={nextText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) nextText.play(); }} onBlur={nextText.stop} onClick={e => { e.preventDefault(); nextText.stop(); onNavigate('about-course'); }}><ButtonScrambleText label={nextLabel} text={nextText.text} /><MenuPlus open={false} /></a>
    </section>
  );
}
