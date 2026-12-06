import { useEffect, useRef, useState } from 'react';
import HeroDecode from '../components/HeroDecode';
import TextType from '../components/TextType';
import { useTranslation } from 'react-i18next';
import BenefitIcon from '../components/BenefitIcon';
import CourseHudLogo from '../components/CourseHudLogo';
import './WhyThisCourseSection.scss';

const cards = ['practice', 'interview', 'methods'] as const;

export default function WhyThisCourseSection() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const [focused, setFocused] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [titleActive, setTitleActive] = useState(false);

  const [revealed, setRevealed] = useState<Set<string>>(() => new Set());
  const [replay, setReplay] = useState(0);
  const [revealReady, setRevealReady] = useState(false);
  const [visibleCards, setVisibleCards] = useState<Set<string>>(() => new Set());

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
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const target = entry.target as HTMLElement;
        const threshold = target === title ? 0.35 : target.dataset.reveal === 'tech' ? 0.8 : 0.3;
        if (entry.intersectionRatio < threshold) return;
        if (target === title) setTitleActive(true);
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
    const boundary = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        entered = true;
        return;
      }
      // Only re-arm when the whole section is below the viewport.
      // Returning from sections further down keeps the content visible.
      if (entered && entry.boundingClientRect.top >= window.innerHeight - 1) {
        entered = false;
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
      observer.disconnect();
      boundary.disconnect();
      visibility.disconnect();
    };
  }, []);

  return (
    <section ref={sectionRef} className={'why-course' + (revealReady ? ' reveal-ready' : '')} id="about-course" aria-labelledby="why-course-title" data-cursor-theme="light">
      <div className="why-course__layout">
        <h2 ref={titleRef} className="why-course__title" id="why-course-title"><HeroDecode text={t('whyCourse.title')} active={titleActive} step={55} scrambleTime={200} interval={60} highlight={true} wordWrap /></h2>
        <div className={'why-course__brand-label' + (revealed.has('brand') ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id="brand" aria-hidden="true">CyberField NeT</div>
        <div className={'why-course__course-label' + (revealed.has('course') ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id="course" aria-hidden="true">The Grand Cyber Skills</div>
        <div className={'why-course__system why-course__system--top' + (revealed.has('system-top') ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id="system-top" aria-hidden="true"><span>NODE : 024</span><span>MODE : SECURE</span><span>ACCESS : FULL</span><span>STATUS : READY</span></div>
        <div className={'why-course__system why-course__system--bottom' + (revealed.has('system-bottom') ? ' is-revealed' : '')} data-reveal="tech" data-reveal-id="system-bottom" aria-hidden="true"><span>CF-NET</span><span>AUTH : VERIFIED</span><span>LEVEL : 03</span></div>
        <CourseHudLogo key={replay} />
        <div className="why-course__cards">
          {cards.map((name) => {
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
                <span className="why-course__action" aria-hidden="true">
                  <svg width="44" height="44" viewBox="0 0 44 44" fill="none" focusable="false">
                    <circle cx="22" cy="22" r="22" fill="#607986" />
                    <path d="M17.2929 25.7782C16.9024 26.1688 16.9024 26.8019 17.2929 27.1925C17.6834 27.583 18.3166 27.583 18.7071 27.1925L18 26.4854L17.2929 25.7782ZM18 26.4854L18.7071 27.1925L27.1924 18.7072L26.4853 18.0001L25.7782 17.293L17.2929 25.7782L18 26.4854ZM27.4853 18.0001C27.4853 17.4478 27.0376 17.0001 26.4853 17.0001L17.4853 17.0001C16.933 17.0001 16.4853 17.4478 16.4853 18.0001C16.4853 18.5524 16.933 19.0001 17.4853 19.0001L25.4853 19.0001L25.4853 27.0001C25.4853 27.5524 25.933 28.0001 26.4853 28.0001C27.0376 28.0001 27.4853 27.5524 27.4853 27.0001L27.4853 18.0001Z" fill="#E3E9EA"/>
                  </svg>
                </span>
                <span className="why-course__card-content">
                  <span className="why-course__icon" aria-hidden="true">
                    <BenefitIcon name={name} />
                  </span>
                  <span className="why-course__card-title" aria-hidden="true">{title}</span>
                  <span className="why-course__description" id={'why-course-' + name}><TextType key={description + String(active)} text={description} active={active} typingSpeed={20} initialDelay={350} /></span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
