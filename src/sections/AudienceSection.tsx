import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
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
      <h2 className="audience__heading" id="audience-title">{t('audience.title')}</h2>
      <div className={'audience__cards' + (active ? ' has-active' : '')}
        onPointerLeave={() => setHovered(null)}
        onKeyDown={event => {
          if (event.key === 'Escape') { setHovered(null); setSelected(null); }
        }}>
        {profiles.map(([name, label]) => {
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
              <span className="audience__system" aria-hidden="true">{label}</span>
              <span className="audience__card-title" aria-hidden="true">{title}</span>
              <span className="audience__description" id={'audience-desc-' + name} aria-hidden={!expanded}>{description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
