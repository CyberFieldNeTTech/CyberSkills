import { useEffect, useRef, useState } from 'react';
import HeroDecode from '../components/HeroDecode';
import TextType from '../components/TextType';
import { useTranslation } from 'react-i18next';
import practiceGraphic from '../assets/why-course/practice.svg?raw';
import interviewGraphic from '../assets/why-course/interview.svg?raw';
import methodsGraphic from '../assets/why-course/methods.svg?raw';
import CourseHudLogo from '../components/CourseHudLogo';
import { buildBenefitMotion } from './benefitMotion';
import './WhyThisCourseSection.scss';

const cards = ['practice', 'interview', 'methods'] as const;
const graphics = { practice: practiceGraphic, interview: interviewGraphic, methods: methodsGraphic };
const meta = { practice: ['001', 'PRACTICE', 'HANDS-ON'], interview: ['002', 'INTERVIEW', 'PREPARATION'], methods: ['003', 'METHODS', 'UP-TO-DATE'] } as const;

export default function WhyThisCourseSection() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [titleActive, setTitleActive] = useState(false);
  const [decodeProgress, setDecodeProgress] = useState<number | null>(null);

  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [replay, setReplay] = useState(0);
  const [revealReady, setRevealReady] = useState(false);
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
        motion.timeline.timeScale(card?.classList.contains('is-active') ? 1.35 : 1);
        if (!('IntersectionObserver' in window) || card?.classList.contains('is-visible')) motion.timeline.play();
      }
    };
    setup();
    preference.addEventListener('change', setup);
    return () => { preference.removeEventListener('change', setup); clear(); };
  }, []);

  useEffect(() => {
    motions.current.forEach((motion, name) => {
      motion.timeline.timeScale(selected === name || hovered === name || focused === name ? 1.35 : 1);
      motion.timeline.paused(revealReady && !visibleCards.has(name));
    });
  }, [selected, hovered, focused, revealReady, visibleCards]);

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
    let titleFrame = 0;
    const startTitle = () => {
      if (titleStarted) return;
      titleStarted = true;
      setTitleActive(true);
    };
    const checkTitle = () => {
      titleFrame = 0;
      if (titleStarted || section.dataset.irisPending === 'true') return;
      const rect = title.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight) startTitle();
    };
    const scheduleTitle = () => { if (!titleFrame) titleFrame = requestAnimationFrame(checkTitle); };
    window.addEventListener('scroll', scheduleTitle, { passive: true });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || section.dataset.irisPending === 'true') return;
        const target = entry.target as HTMLElement;
        const threshold = target === title ? 0.35 : target.dataset.reveal === 'tech' ? 0.8 : 0.3;
        if (entry.intersectionRatio < threshold) return;
        if (target === title) scheduleTitle();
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
      if (portalRevealed) { startTitle(); return; }
      portalRevealed = true;
      observer.disconnect();
      startTitle();
      setRevealed(new Set(elements.map(element => element.dataset.revealId).filter((id): id is string => !!id)));
    };
    const onReset = () => {
      portalRevealed = false;
      setDecodeProgress(null);
      titleStarted = false;
      observer.disconnect();
      setTitleActive(false);
      setRevealed(new Set());
      setReplay(value => value + 1);
      observeAll();
    };
    const syncDecode = () => { const p=section.dataset.decodeProgress; setDecodeProgress(p===undefined?null:Number(p)); };
    section.addEventListener('iris:decode',syncDecode);
    section.addEventListener('iris:reset',onReset);
    section.addEventListener('iris:landed',onLanding);
    const boundary = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entered = true;
        return;
      }
      // Only re-arm when the whole section is below the viewport.
      // Returning from sections further down keeps the content visible.
      if (entered && !portalRevealed && entry.boundingClientRect.top >= window.innerHeight - 1) {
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
      cancelAnimationFrame(titleFrame);
      window.removeEventListener('scroll', scheduleTitle);
      section.removeEventListener('iris:landed',onLanding);
      section.removeEventListener('iris:reset',onReset);
      section.removeEventListener('iris:decode',syncDecode);
      observer.disconnect();
      boundary.disconnect();
      visibility.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} className={'why-course' + (revealReady ? ' reveal-ready' : '')} id="about-course" aria-labelledby="why-course-title" data-cursor-theme="light">
      <div className="why-course__layout">
        <h2 ref={titleRef} className="why-course__title" id="why-course-title">{decodeProgress === null ? <HeroDecode key={replay} text={t('whyCourse.title')} active={titleActive} step={65} scrambleTime={280} interval={45} highlight={true} wordWrap /> : <span aria-label={t('whyCourse.title')} className="why-course__scroll-decode">{Array.from(t('whyCourse.title'), (ch,i,all) => { const locked=i < Math.floor(decodeProgress*all.length); const noise='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'; return <span aria-hidden="true" key={i} style={{display:'inline-block',width:'1ch',color:locked?'inherit':'#607986'}}>{ch===' '? '\u00a0' : locked?ch:noise[(i*13+Math.floor(decodeProgress*160))%noise.length]}</span>; })}</span>}</h2>
        <div className={'why-course__brand-label' + (revealed.has('brand') ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id="brand" aria-hidden="true">{'Cyber\nField\nNeT'}</div>
        <div className={'why-course__course-label' + (revealed.has('course') ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id="course" aria-hidden="true">{'The\nGrand\nCyber\nSkills'}</div>
        <>{
          [
            ['NODE :     024', '\u00a0', 'MODE :     SECURE', 'ACCESS :   FULL', 'STATUS :   READY'],
            ['SYSTEM :   CF-NET', '\u00a0', 'MODULE :   LEARNING', 'STATUS :   ONLINE'],
            ['//         KNOWLEDGE', '//         PRACTICE', '\u00a0', '//         EXPERIENCE'],
            ['TRAINING   PROTOCOL', '[ 001 —    003 ]', 'INITIALIZED'],
            ['CF-NET', 'AUTH :     VERIFIED', 'LEVEL :    03'],
          ].map((lines, index) => {
            const id = 'system-' + index;
            return (
              <div key={id} className={'why-course__system why-course__system--' + (index + 1) + (revealed.has(id) ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id={id}>
                {lines.map(line => <span key={line}>{line}</span>)}
              </div>
            );
          })
        }</>
        <CourseHudLogo key={replay} />
        <div className="why-course__cards">
          {cards.map((name) => {
            const active = selected === name || hovered === name || focused === name;
            const title = t('whyCourse.' + name + '.title');
            const rawDescription = t('whyCourse.' + name + '.description');
            const description = /^[a-z]/i.test(rawDescription.trim()) ? (name === 'practice' ? 'Practise real-world attacks\nand cyber defence.' : rawDescription.replace(/\s*\n\s*/g, ' ')) : rawDescription;
            return (
              <button key={name} type="button" data-reveal="card" data-reveal-id={name} className={'why-course__card why-course__card--' + name + (active ? ' is-active' : '') + (revealed.has(name) ? ' is-revealed' : '') + (visibleCards.has(name) ? ' is-visible' : '')}
                aria-label={title} aria-expanded={active} aria-describedby={'why-course-' + name}
                onPointerEnter={e => { if (e.pointerType === 'mouse' && window.matchMedia('(hover: hover)').matches) setHovered(name); }}
                onPointerLeave={() => setHovered(value => value === name ? null : value)}
                onFocus={e => { if (e.currentTarget.matches(':focus-visible')) setFocused(name); }}
                onBlur={() => setFocused(value => value === name ? null : value)}
                onClick={() => setSelected(value => value === name ? null : name)}
                onKeyDown={e => { if (e.key === 'Escape') { setSelected(null); setHovered(null); setFocused(null); } }}>
                <span className="why-course__card-meta" aria-hidden="true">{`BENEFIT : ${meta[name][0]}\nTYPE    : ${meta[name][1]}\nMODE    : ${meta[name][2]}`}</span>
                <span className="why-course__slashes why-course__slashes--top" aria-hidden="true">///</span>
                <span className="why-course__slashes why-course__slashes--bottom" aria-hidden="true">///</span>
                <span className="why-course__card-line" aria-hidden="true" />
                <span className="why-course__card-content">
                  <span className="why-course__icon" aria-hidden="true">
                    <span className="why-course__art" dangerouslySetInnerHTML={{ __html: graphics[name] }} />
                  </span>
                  <span className="why-course__card-title" aria-hidden="true">{title}</span>
                  <span className={'why-course__description' + (/^[a-z]/i.test(rawDescription.trim()) ? ' why-course__description--en' : '')} id={'why-course-' + name}>{/^[a-z]/i.test(rawDescription.trim()) && name === 'practice' ? <span className="why-course__en-practice-lines">{description.split('\n').map(line => <span key={line}>{line}</span>)}</span> : <TextType key={description + String(active)} text={description} active={active} typingSpeed={20} initialDelay={350} />}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
