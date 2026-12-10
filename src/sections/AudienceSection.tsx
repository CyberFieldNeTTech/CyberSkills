import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import HeroDecode from '../components/HeroDecode';
import beginnerArt from '../assets/audience/beginner.svg?raw';
import careerArt from '../assets/audience/career.svg?raw';
import youngArt from '../assets/audience/young.svg?raw';
import militaryArt from '../assets/audience/military.svg?raw';
import entrepreneurArt from '../assets/audience/entrepreneur.svg?raw';
import beginnerActiveArt from '../assets/audience/beginnerActive.svg?raw';
import careerActiveArt from '../assets/audience/careerActive.svg?raw';
import youngActiveArt from '../assets/audience/youngActive.svg?raw';
import militaryActiveArt from '../assets/audience/militaryActive.svg?raw';
import entrepreneurActiveArt from '../assets/audience/entrepreneurActive.svg?raw';
import lineArt from '../assets/audience/line.svg';
import lineSmallArt from '../assets/audience/lineSmall.svg';
import lineActiveArt from '../assets/audience/lineActive.svg';
import TextType from '../components/TextType';
import { createAudienceMotion } from './audienceMotion';
import './AudienceSection.scss';

const profiles = [
  ['beginner','001','START',beginnerArt,beginnerActiveArt],
  ['career','002','CHANGE',careerArt,careerActiveArt],
  ['young','003','GROWTH',youngArt,youngActiveArt],
  ['military','004','DEFENSE',militaryArt,militaryActiveArt],
  ['entrepreneur','005','BUSINESS',entrepreneurArt,entrepreneurActiveArt],
] as const;
type Profile = typeof profiles[number][0];

export default function AudienceSection() {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState<Profile | null>(null);
  const [selected, setSelected] = useState<Profile | null>(null);
  const active = hovered ?? selected;
  const sectionRef = useRef<HTMLElement>(null);
  const [decoded, setDecoded] = useState<Set<string>>(() => new Set());
  const [maskReady, setMaskReady] = useState(false);
  const [revealing, setRevealing] = useState<Set<string>>(() => new Set());
  const [revealedCards, setRevealedCards] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !CSS.supports('clip-path', 'inset(100% 0 0 0)')) return;
    const row = section.querySelector<HTMLElement>('.audience__cards');
    const cards = Array.from(section.querySelectorAll<HTMLElement>('[data-audience-card]'));
    if (!row || !cards.length) return;
    const started = new Set<string>();
    const timers = new Map<string, number>();
    let frame = 0;
    let entered = false;
    setMaskReady(true);

    const visible = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      const height = Math.min(rect.height, window.innerHeight);
      return height > 0 && Math.max(0, Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)) >= height * .4;
    };
    const start = (card: HTMLElement, delay: number) => {
      const key = card.dataset.audienceCard!;
      if (started.has(key)) return;
      started.add(key);
      setRevealing(previous => new Set(previous).add(key));
      timers.set(key, window.setTimeout(() => {
        timers.delete(key);
        setRevealedCards(previous => new Set(previous).add(key));
      }, delay + 1200));
    };
    const check = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      if (rect.top >= window.innerHeight - 1) {
        if (entered) {
          entered = false;
          timers.forEach(timer => window.clearTimeout(timer));
          timers.clear();
          started.clear();
          setRevealing(new Set());
          setRevealedCards(new Set());
        }
        return;
      }
      if (rect.bottom <= 0) {
        // A fast scroll or anchor jump must never leave skipped content hidden.
        if (entered) cards.forEach(card => start(card, 0));
        return;
      }
      entered = true;
      const desktop = window.matchMedia('(min-width: 1101px)').matches;
      if (desktop && visible(row)) {
        cards.forEach((card, i) => start(card, i * 180));
      } else if (!desktop) {
        cards.forEach(card => { if (visible(card)) start(card, 0); });
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };
    const focus = (event: FocusEvent) => {
      const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-audience-card]');
      if (!card) return;
      const key = card.dataset.audienceCard!;
      const timer = timers.get(key);
      if (timer !== undefined) window.clearTimeout(timer);
      timers.delete(key);
      started.add(key);
      setRevealing(previous => new Set(previous).add(key));
      setRevealedCards(previous => new Set(previous).add(key));
    };
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    section.addEventListener('focusin', focus);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach(timer => window.clearTimeout(timer));
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      section.removeEventListener('focusin', focus);
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const elements = Array.from(section.querySelectorAll<HTMLElement>('[data-audience-decode]'));
    const keys = elements.map(element => element.dataset.audienceDecode!);
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDecoded(new Set(keys));
      return;
    }
    let entered = false;
    const reveal = (entries: IntersectionObserverEntry[], observer: IntersectionObserver) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting || entry.intersectionRatio < .6) return;
        const key = (entry.target as HTMLElement).dataset.audienceDecode;
        if (key) setDecoded(previous => new Set(previous).add(key));
        observer.unobserve(entry.target);
      });
    };
    const observer = new IntersectionObserver(reveal, { threshold: .6 });
    // Start the tiny HUD labels only after they have moved well inside the viewport.
    const labelObserver = new IntersectionObserver(reveal, {
      threshold: .6,
      rootMargin: '0px 0px -15% 0px',
    });
    const observeAll = () => elements.forEach(element => {
      (element.dataset.audienceDecode === 'heading' ? observer : labelObserver).observe(element);
    });
    const boundary = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) entered = true;
      else if (entered && entry.boundingClientRect.top >= window.innerHeight - 1) {
        entered = false;
        observer.disconnect();
        labelObserver.disconnect();
        setDecoded(new Set());
        observeAll();
      }
    });
    observeAll();
    boundary.observe(section);
    return () => { observer.disconnect(); labelObserver.disconnect(); boundary.disconnect(); };
  }, []);

  const motion = useRef<ReturnType<typeof createAudienceMotion> | null>(null);
  useEffect(() => {
    if (!sectionRef.current) return;
    const controller = createAudienceMotion(sectionRef.current);
    motion.current = controller;
    return () => { controller.dispose(); motion.current = null; };
  }, []);
  useEffect(() => {
    motion.current?.update(active, maskReady, revealedCards);
  }, [active, maskReady, revealedCards]);
  return (
    <section ref={sectionRef} className={'audience' + (maskReady ? ' mask-ready' : '')} id="audience" aria-labelledby="audience-title" data-cursor-theme="light">
      <span className="audience__tech audience__tech--profile" aria-hidden="true">PROFILE SYSTEM</span>
      <span className="audience__tech audience__tech--code" aria-hidden="true">[ CF-NET / 005 ]</span>
      <span className="audience__tech audience__tech--level" aria-hidden="true">LEVEL : ANY</span>
      <span className="audience__tech audience__tech--access" aria-hidden="true">ACCESS : OPEN</span>
      <h2 className="audience__heading" id="audience-title" data-audience-decode="heading"><HeroDecode text={t('audience.title')} active={decoded.has('heading')} step={Math.floor(1050 / Math.max(1, t('audience.title').length - 1))} scrambleTime={200} interval={60} wordWrap /></h2>
      <div className={'audience__cards' + (active ? ' has-active' : '')}
        onPointerLeave={() => setHovered(null)}
        onKeyDown={event => {
          if (event.key === 'Escape') { setHovered(null); setSelected(null); }
        }}>
        {profiles.map(([name, number, kind, art, activeArt]) => {
          const expanded = active === name;
          const title = t('audience.' + name + '.title');
          const description = t('audience.' + name + '.description');
          return (
            <button type="button" key={name}
              data-audience-card={name}
              className={'audience__card' + (expanded ? ' is-active' : '') + (revealing.has(name) ? ' is-revealing' : '') + (revealedCards.has(name) ? ' is-revealed' : '')}
              aria-label={title} aria-expanded={expanded}
              aria-describedby={expanded ? 'audience-desc-' + name : undefined}
              onPointerEnter={event => {
                if ((!maskReady || revealedCards.has(name)) && event.pointerType === 'mouse' && window.matchMedia('(hover: hover) and (min-width: 1101px)').matches) {
                  setHovered(name);
                  setSelected(null);
                }
              }}
              onClick={event => {
                if (event.detail === 0 || !window.matchMedia('(hover: hover) and (min-width: 1101px)').matches) {
                  setHovered(null);
                  setSelected(value => value === name ? null : name);
                }
              }}>
              <span className="audience__system" aria-hidden="true">{'PROFILE : '+number+'\nTYPE : '+kind}</span>
              <span className="audience__slashes" aria-hidden="true">///</span>
              <span className="audience__icon" aria-hidden="true">
                <span className="audience__icon-default audience__art" dangerouslySetInnerHTML={{__html:art}}/>
                <span className="audience__icon-active audience__art" dangerouslySetInnerHTML={{__html:activeArt}}/>
              </span>
              <span className="audience__footer" aria-hidden="true">
                <span className="audience__line"><img className="line-normal" src={lineArt} alt=""/><img className="line-small" src={lineSmallArt} alt=""/><img className="line-active" src={lineActiveArt} alt=""/></span>
                <span className="audience__dots"><i/><i/><i/></span>
              </span>
              <span className="audience__card-title" aria-hidden="true">{title}</span>
              <span className="audience__description" id={'audience-desc-' + name} aria-hidden={!expanded}><TextType key={description + String(expanded)} text={description} active={expanded} typingSpeed={20} initialDelay={450} /></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
