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
  svg.insertBefore(g, svg.querySelector('#repaired-contours'));
}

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
  const polar = (r: number, degrees: number) => {
    const a = degrees * Math.PI / 180;
    return [627 + r*Math.cos(a),627 + r*Math.sin(a)];
  };
  // Six independently moving arcs, in opposite directions on three ring tracks.
  const arcs = [
    [486,-78,24,18,1], [486,105,14,18,1],
    [434,150,22,14,-1], [434,-32,13,14,-1],
    [396,38,19,12,1], [396,208,11,12,1],
  ];
  arcs.forEach(([r,a,span,duration,direction],i)=>{
    const p=polar(r,a),q=polar(r,a+span);
    const arc=path('M'+p.join(' ')+' A'+r+' '+r+' 0 0 1 '+q.join(' '),i%2===0?3:2,.9);
    animations.push(gsap.to(arc,{svgOrigin:'627 627',rotation:direction*360,duration,ease:'none',repeat:-1}));
  });

  // Exact existing blueprint contours, explicitly selected by their SVG IDs.
  // Clone the source shape rather than guessing geometry or joining disjoint contours.
  const trace = (id: number) => {
    const source=svg.querySelector<SVGPathElement>('#blueprint-tone-07-part-'+id);
    if(!source) return null;
    const node=path(source.getAttribute('d')||'',.9);
    node.setAttribute('fill',ACCENT);
    node.setAttribute('fill-rule','evenodd');
    // Filled blueprint silhouettes must not gain an extra outline.
    node.setAttribute('stroke','none');
    node.setAttribute('clip-path','url(#repair-blueprint-cut)');
    return node;
  };
  // Outer-to-inner tiers of the upper tunnel frame; sequential paired flashes.
  const tiers=[[253,375,354],[319,335,422,423],[398,417,459,310],[349,466,428]];
  const depth=gsap.timeline({repeat:-1,repeatDelay:.8});
  tiers.forEach((ids,i)=>{
    const lines=ids.map(trace).filter((p):p is SVGPathElement=>p!==null);
    if(!lines.length)return;
    const t=i*.68;
    depth.fromTo(lines,{opacity:0},{opacity:1,duration:.36,ease:'sine.out'},t)
      .to(lines,{opacity:0,duration:1.15,ease:'sine.inOut'},t+.52);
  });
  if(depth.duration())animations.push(depth);else depth.kill();

  // Short orange packets travel along original repaired technical paths.
  const routes=['lower-left-main','lower-left-guide-a','upper-right-outline'];
  routes.forEach((id,i)=>{
    const source=svg.querySelector<SVGPathElement>('#'+id);
    if(!source)return;
    const full=source.getTotalLength(),limit=id==='upper-right-outline'?full*.46:full;
    if(limit<15)return;
    const n=Math.max(4,Math.ceil(limit/4));
    const d=Array.from({length:n+1},(_,j)=>{
      const p=source.getPointAtLength(limit*j/n);
      return (j?'L':'M')+p.x.toFixed(2)+' '+p.y.toFixed(2);
    }).join(' ');
    const signal=path(d,2.8);
    const length=signal.getTotalLength(),dash=Math.min(38,length*.3);
    signal.setAttribute('stroke-dasharray',dash+' '+(length+dash));
    const tl=gsap.timeline({repeat:-1,repeatDelay:.7+i*.25,delay:i*.4});
    tl.fromTo(signal,{strokeDashoffset:dash,opacity:1},{strokeDashoffset:-length,opacity:1,duration:2.4+i*.12,ease:'none'},0);
    animations.push(tl);
  });

  // Real technical tick marks on both sides and around the outer frame.
  [27,53,135,149,315,410,461,478,522,524,547,577,579,602,752,883,955,1061].forEach((id,i)=>{
    const mark=trace(id);
    if(!mark)return;
    mark.setAttribute('stroke-width','1.35');
    animations.push(gsap.fromTo(mark,{opacity:0},{opacity:1,duration:.9+(i%3)*.25,
      delay:(i%9)*.3,repeat:-1,repeatDelay:1.3+(i%4)*.3,yoyo:true,ease:'sine.inOut'}));
  });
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
          // Keep the repaired upper-left coral assembly registered to its fixed clip.
          const bounds = part.getBBox();
          const intersectsRepair = bounds.x < 492 && bounds.x + bounds.width > 350 &&
            bounds.y < 439 && bounds.y + bounds.height > 375;
          if (!intersectsRepair) animations.push(gsap.to(part, { svgOrigin: '627 627', rotation: angle,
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
        addPortalSignals(svg, animations);
      }, host);
      sync();
    };
    fetch(import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=6', { signal: controller.signal })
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
        fallback.src = import.meta.env.BASE_URL + 'portal-3d/hero-project-convergence.svg?v=6';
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
