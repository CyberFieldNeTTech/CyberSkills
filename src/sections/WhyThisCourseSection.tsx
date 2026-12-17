import { sectorHref } from '../sectorRoutes';
import CardExpandMark from '../components/CardExpandMark';
import { useEffect, useRef, useState } from 'react';
import TextType from '../components/TextType';
import TechnicalRows from '../components/TechnicalRows';
import { useTranslation } from 'react-i18next';
import practiceGraphic from '../assets/why-course/practice.svg?raw';
import interviewGraphic from '../assets/why-course/interview.svg?raw';
import methodsGraphic from '../assets/why-course/methods.svg?raw';
import CourseHudLogo from '../components/CourseHudLogo';
import { buildBenefitMotion } from './benefitMotion';
import './WhyThisCourseSection.scss';
import { MenuPlus } from '../components/PlusIcons';
import SectorNavText from '../components/SectorNavText';
import { useButtonScramble, ButtonScrambleText } from '../components/ButtonScramble';

const cards = ['practice', 'interview', 'methods'] as const;
const graphics = { practice: practiceGraphic, interview: interviewGraphic, methods: methodsGraphic };
const meta = { practice: ['001', 'PRACTICE', 'HANDS-ON'], interview: ['002', 'INTERVIEW', 'PREPARATION'], methods: ['003', 'METHODS', 'UP-TO-DATE'] } as const;

export default function WhyThisCourseSection({ onNavigate, techActive, assemblyActive }: { onNavigate: (id: string) => void; techActive: boolean; assemblyActive: boolean }) {
  const { t, i18n } = useTranslation();
  const english = i18n.resolvedLanguage === 'en';
  const prevLabel = english ? 'HOME //001' : 'ГОЛОВНА //001';
  const nextLabel = english ? '003// BENEFITS' : '003// ПЕРЕВАГИ';
  const prev = useButtonScramble(prevLabel);
  const next = useButtonScramble(nextLabel);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [, setTitleActive] = useState(false);

  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [replay, setReplay] = useState(0);
  const [revealReady, setRevealReady] = useState(false);
  const [artReady,setArtReady]=useState<Set<string>>(() => new Set());
  useEffect(()=>{
    setArtReady(new Set());
    if(!assemblyActive || window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const timers=cards.map((name,i)=>window.setTimeout(()=>setArtReady(old=>new Set(old).add(name)),950+i*350));
    return()=>timers.forEach(timer=>window.clearTimeout(timer));
  },[assemblyActive]);
  const [visibleCards, setVisibleCards] = useState<Set<string>>(() => new Set());
  const motions = useRef(new Map<string, NonNullable<ReturnType<typeof buildBenefitMotion>>>());

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const clear = () => { motions.current.forEach(m => m.dispose()); motions.current.clear(); };
    const setup = () => {
      clear();
      if (preference.matches) return;
      for (const name of cards) {
        const svg = section.querySelector<SVGSVGElement>('.why-course__card--' + name + ' .why-course__art svg');
        if (!svg) continue;
        const motion = buildBenefitMotion(svg, name);
        if (!motion) continue;
        motions.current.set(name, motion);
        const card = svg.closest('.why-course__card');
        motion.timeline.timeScale(card?.classList.contains('is-active') ? 1.5 : 1);
        if (!('IntersectionObserver' in window) || card?.classList.contains('is-visible')) motion.timeline.play();
      }
    };
    setup();
    preference.addEventListener('change', setup);
    return () => { preference.removeEventListener('change', setup); clear(); };
  }, []);

  useEffect(() => {
    motions.current.forEach((motion, name) => {
      motion.timeline.timeScale(selected === name || hovered === name || focused === name ? 1.5 : 1);
      motion.timeline.paused(!artReady.has(name) || (revealReady && !visibleCards.has(name)));
    });
  }, [selected, hovered, focused, revealReady, visibleCards, artReady]);

  useEffect(() => {
    const section = sectionRef.current;
    const title = titleRef.current;
    if (!section || !title) return;
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTitleActive(true);
      return;
    }
    const elements = Array.from(section.querySelectorAll<HTMLElement>('[data-reveal]'));
    let entered = false;
    let portalRevealed = false;
    let titleStarted = false;
    let bootTimer = 0;
    const startTitle = () => {
      if (titleStarted) return;
      titleStarted = true;
      setTitleActive(true);
    };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || section.dataset.irisPending === 'true') return;
        const target = entry.target as HTMLElement;
        const threshold = target === title ? 0.35 : target.dataset.reveal === 'tech' ? 0.8 : 0.3;
        if (entry.intersectionRatio < threshold) return;
        if (target === title) startTitle();
        else if (target.dataset.revealId) {
          const id = target.dataset.revealId;
          setRevealed(previous => new Set(previous).add(id));
        }
        observer.unobserve(target);
      });
    }, { threshold: [0.3, 0.35, 0.8] });
    const observeAll = () => {
      observer.observe(title);
      elements.forEach(element => observer.observe(element));
    };
    const onLanding = () => {
      if (portalRevealed) return;
      portalRevealed = true;
      observer.disconnect();
      startTitle();
      window.clearTimeout(bootTimer);
      bootTimer = window.setTimeout(() => {
        setRevealed(new Set(elements.map(element => element.dataset.revealId).filter((id): id is string => !!id)));
      }, 240);
    };
    const onReset = () => {
      window.clearTimeout(bootTimer);
      portalRevealed = false;

      titleStarted = false;
      observer.disconnect();
      setTitleActive(false);
      setRevealed(new Set());
      setReplay(value => value + 1);
      observeAll();
    };
    section.addEventListener('iris:reset',onReset);
    section.addEventListener('iris:landed',onLanding);
    const boundary = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entered = true;
        return;
      }
      // Only re-arm when the whole section is below the viewport.
      // Returning from sections further down keeps the content visible.
      if (entered && !portalRevealed && section.dataset.irisPending !== 'true' && entry.boundingClientRect.top >= window.innerHeight - 1) {
        entered = false;
        portalRevealed = false;
        titleStarted = false;
        observer.disconnect();
        setTitleActive(false);
        setRevealed(new Set());
        setReplay(value => value + 1);
        observeAll();
      }
    });
    setRevealReady(true);
    const visibility = new IntersectionObserver(entries => {
      setVisibleCards(previous => {
        const next = new Set(previous);
        entries.forEach(entry => {
          const id = (entry.target as HTMLElement).dataset.revealId;
          if (id) { if (entry.isIntersecting) next.add(id); else next.delete(id); }
        });
        return next;
      });
    });
    elements.filter(element => element.dataset.reveal === 'card').forEach(element => visibility.observe(element));
    observeAll();
    boundary.observe(section);
    return () => {
      window.clearTimeout(bootTimer);
      section.removeEventListener('iris:landed',onLanding);
      section.removeEventListener('iris:reset',onReset);
      observer.disconnect();
      boundary.disconnect();
      visibility.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} className={'why-course knowledge-sector' + (assemblyActive ? ' knowledge-live' : '') + (revealReady ? ' reveal-ready' : '')} id="about-course" aria-labelledby="why-course-title" data-cursor-theme="light">
      <div className="why-course__layout">
        <h2 ref={titleRef} className="why-course__sector" id="why-course-title"><span>002//</span><span>{english ? 'About the course' : 'Про курс'}</span></h2>
        <nav className="why-course__navigation" aria-label={english ? 'Sector navigation' : 'Навігація секторами'}>
          {[{id:'course-benefits',label:nextLabel,motion:next,back:false},{id:'home',label:prevLabel,motion:prev,back:true}].map(({id,label,motion,back})=>
            <a key={id} href={sectorHref(id)} className={'why-course__nav-link '+(back?'is-prev':'is-next')} aria-label={label}
              onPointerEnter={e=>{if(e.pointerType==='mouse')motion.play();}} onPointerLeave={motion.stop}
              onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))motion.play();}} onBlur={motion.stop}
              onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();motion.stop();onNavigate(id);}}>
              {back && <MenuPlus />}<SectorNavText label={label} text={motion.text} active={assemblyActive} delay={2050} back={back}/>{!back && <MenuPlus />}
            </a>)}
        </nav>
        <div className={'why-course__brand-label' + (revealed.has('brand') ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id="brand" aria-hidden="true"><TechnicalRows lines={['Cyber','Field','NeT']} active={techActive} delay={.45} diagnostic scramble/></div>
        <div className={'why-course__course-label' + (revealed.has('course') ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id="course" aria-hidden="true"><TechnicalRows lines={['The','Grand','Cyber','Skills']} active={techActive} delay={.67} diagnostic scramble/></div>
        <>{
          [
            ['NODE :', '024', '\u00a0', 'MODE :', 'SECURE', '\u00a0', 'ACCESS :', 'FULL', '\u00a0', 'STATUS :', 'READY'],
            ['SYSTEM :   CF-NET', '\u00a0', '\u00a0', 'MODULE :   LEARNING', 'STATUS :   ONLINE'],
            ['//         KNOWLEDGE', '//         PRACTICE', '\u00a0', '//         EXPERIENCE'],
            ['CF-NET', '\u00a0', 'AUTH  :', 'VERIFIED', '\u00a0', 'LEVEL :', '03'],
            ['SECTOR /', '002', '\u00a0', 'LEARNING', 'ENVIRONMENT', '\u00a0', 'ACCESS :', 'GRANTED'],
            ['SYS.LOG /', '002', '\u00a0', 'PROCESS :', 'ACTIVE'],
            ['KNOWLEDGE', 'TRANSFER', '\u00a0', 'STATUS :', 'ENABLED'],
            ['SKILL', 'DEVELOPMENT', '\u00a0', 'PROTOCOL :', 'ACTIVE', '[ 01 / 03 ]'],
            ['TRAINING', 'PROTOCOL', '\u00a0', '[ 001 —', '003 ]', '\u00a0', 'INITIALIZED'],
          ].map((lines, index) => {
            const id = 'system-' + index;
            // Stagger the diagnostic wave by the actual vertical Figma positions.
            const diagnosticDelays = [0.52, 0.10, 0.89, 2.00, 0.10, 2.45, 1.65, 1.65, 3.03];
            return (
              <div key={id} className={'why-course__system why-course__system--' + (index + 1) + (revealed.has(id) ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id={id}>
                <TechnicalRows lines={lines} active={techActive} delay={diagnosticDelays[index]} diagnostic scramble={[2,3,7].includes(index)}/>
              </div>
            );
          })
        }</>
        <CourseHudLogo key={replay} />
        <div className="why-course__cards">
          {cards.map((name, index) => {
            const active = selected === name || hovered === name || focused === name;
            const title = t('whyCourse.' + name + '.title');
            const description = t('whyCourse.' + name + '.description');
            return (
              <button key={name} type="button" data-reveal="card" data-reveal-id={name} className={'why-course__card why-course__card--' + name + (active ? ' is-active' : '') + (revealed.has(name) ? ' is-revealed' : '') + (visibleCards.has(name) ? ' is-visible' : '')}
                aria-label={title} aria-expanded={active} aria-describedby={'why-course-' + name}
                onPointerEnter={e => { if (e.pointerType === 'mouse' && window.matchMedia('(hover: hover)').matches) setHovered(name); }}
                onPointerLeave={() => setHovered(value => value === name ? null : value)}
                onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setFocused(name); }}
                onBlur={() => setFocused(value => value === name ? null : value)}
                onClick={() => setSelected(value => value === name ? null : name)}
                onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setHovered(null); setFocused(null); } }}>
                <svg className="why-course__activation-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                  <rect className="why-course__frame-outline" x=".7" y=".7" width="98.6" height="98.6" rx="5" pathLength="1" vectorEffect="non-scaling-stroke"/>
                  <rect className="why-course__frame-signal" x=".7" y=".7" width="98.6" height="98.6" rx="5" pathLength="1" vectorEffect="non-scaling-stroke"/>
                </svg>
                <span className="why-course__card-meta" aria-hidden="true">{`BENEFIT : ${meta[name][0]}\nTYPE    : ${meta[name][1]}\nMODE    : ${meta[name][2]}`}</span>
                <CardExpandMark className="why-course__slashes why-course__slashes--top"/>
                <span className="why-course__slashes why-course__slashes--bottom" aria-hidden="true">///</span>
                <span className="why-course__card-line" aria-hidden="true" />
                <span className="why-course__card-content">
                  <span className="why-course__icon" aria-hidden="true">
                    <span className="why-course__art" dangerouslySetInnerHTML={{ __html: graphics[name] }} />
                  </span>
                  <span className="why-course__card-title" aria-hidden="true"><TextType text={title} active={assemblyActive} initialDelay={1350+index*350} typingSpeed={20} /></span>
                  <span className={'why-course__description' + (english ? ' why-course__description--en' : '')} id={'why-course-' + name}><TextType key={description + String(active)} text={description} active={active} typingSpeed={20} initialDelay={350} /></span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
