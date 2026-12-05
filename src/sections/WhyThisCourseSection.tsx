import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import './WhyThisCourseSection.scss';

const cards = ['practice', 'interview', 'methods'] as const;
const asset = (name: string) => import.meta.env.BASE_URL + 'images/about/' + name + '.svg';

export default function WhyThisCourseSection() {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <section className="why-course" id="about-course" aria-labelledby="why-course-title" data-cursor-theme="light">
      <div className="why-course__layout">
        <h2 className="why-course__title" id="why-course-title">{t('whyCourse.title')}</h2>
        <div className="why-course__brand-label" aria-hidden="true">CyberField NeT</div>
        <div className="why-course__course-label" aria-hidden="true">The Grand Cyber Skills</div>
        <div className="why-course__system why-course__system--top" aria-hidden="true">NODE : 024<br/>MODE : SECURE<br/>ACCESS : FULL<br/>STATUS : READY</div>
        <div className="why-course__system why-course__system--bottom" aria-hidden="true">CF-NET<br/>AUTH : VERIFIED<br/>LEVEL : 03</div>
        <div className="why-course__logo" aria-hidden="true">
          <img src={asset('section-ring')} width="240" height="240" alt="" />
          <div className="why-course__logo-text"><span>THE GRAND</span><strong>CYBER SKILLS</strong></div>
        </div>
        <div className="why-course__cards">
          {cards.map((name) => {
            const active = selected === name;
            const title = t('whyCourse.' + name + '.title');
            const description = t('whyCourse.' + name + '.description');
            return (
              <button key={name} type="button" className={'why-course__card why-course__card--' + name + (active ? ' is-active' : '')}
                aria-label={title} aria-expanded={active} aria-describedby={'why-course-' + name}
                onClick={() => setSelected(value => value === name ? null : name)}
                onKeyDown={e => { if (e.key === 'Escape') setSelected(null); }}>
                <span className="why-course__action" aria-hidden="true">
                  <img className="why-course__normal" src={asset('arrow')} width="44" height="44" alt="" />
                  <img className="why-course__active" src={asset('arrow-active')} width="44" height="44" alt="" />
                </span>
                <span className="why-course__card-content">
                  <span className="why-course__icon" aria-hidden="true">
                    <img className="why-course__normal" src={asset(name)} width="80" height="80" alt="" />
                    <img className="why-course__active" src={asset(name + '-active')} width="80" height="80" alt="" />
                  </span>
                  <span className="why-course__card-title" aria-hidden="true">{title}</span>
                  <span className="why-course__description" id={'why-course-' + name}>{description}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
