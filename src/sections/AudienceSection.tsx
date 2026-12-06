import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import HeroDecode from '../components/HeroDecode';
import AudienceIcon from '../components/AudienceIcon';
import './AudienceSection.scss';

const profiles = [
  ['beginner', 'LEVEL : 01'], ['career', 'MODE : AUTO'],
  ['young', 'LEVEL : 03'], ['military', 'MODE : SECURE'],
  ['entrepreneur', 'ACCESS : FULL'],
] as const;
type Profile = typeof profiles[number][0];

export default function AudienceSection() {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState<Profile | null>(null);
  const [selected, setSelected] = useState<Profile | null>(null);
  const active = hovered ?? selected;
  const sectionRef = useRef<HTMLElement>(null);
  const [decoded, setDecoded] = useState<Set<string>>(() => new Set());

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
      rootMargin: '0px 0px -25% 0px',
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

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const icons = Array.from(section.querySelectorAll<HTMLElement>('.audience__icon'));
    if (!('IntersectionObserver' in window)) {
      icons.forEach(icon => icon.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting));
    }, { threshold: 0 });
    icons.forEach(icon => observer.observe(icon));
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={sectionRef} className="audience" id="audience" aria-labelledby="audience-title" data-cursor-theme="light">
      <h2 className="audience__heading" id="audience-title" data-audience-decode="heading"><HeroDecode text={t('audience.title').toUpperCase()} active={decoded.has('heading')} step={Math.floor(1050 / Math.max(1, t('audience.title').length - 1))} scrambleTime={200} interval={60} wordWrap /></h2>
      <div className={'audience__cards' + (active ? ' has-active' : '')}
        onPointerLeave={() => setHovered(null)}
        onKeyDown={event => {
          if (event.key === 'Escape') { setHovered(null); setSelected(null); }
        }}>
        {profiles.map(([name, label], index) => {
          const expanded = active === name;
          const title = t('audience.' + name + '.title');
          const description = t('audience.' + name + '.description');
          return (
            <button type="button" key={name}
              className={'audience__card' + (expanded ? ' is-active' : '')}
              aria-label={title} aria-expanded={expanded}
              aria-describedby={expanded ? 'audience-desc-' + name : undefined}
              onPointerEnter={event => {
                if (event.pointerType === 'mouse' && window.matchMedia('(hover: hover) and (min-width: 1101px)').matches) {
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
              <span className="audience__icon"><AudienceIcon name={name} /></span>
              <span className="audience__system" data-audience-decode={name} aria-hidden="true"><HeroDecode key={expanded ? 'expanded' : 'default'} text={label} active={decoded.has(name) || expanded} delay={expanded ? 0 : 300 + index * 150} step={Math.floor((expanded ? 600 : 750) / Math.max(1, label.length - 1))} scrambleTime={expanded ? 300 : 450} interval={70} highlight={false} noiseColor="inherit" /></span>
              <span className="audience__card-title" aria-hidden="true">{title}</span>
              <span className="audience__description" id={'audience-desc-' + name} aria-hidden={!expanded}>{description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
