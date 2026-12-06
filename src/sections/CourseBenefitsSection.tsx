import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import DashboardIcon from '../components/DashboardIcon';
import './CourseBenefitsSection.scss';

const tiles = [
  ['practice', 'dark'], ['cases', 'light'],
  ['career', 'dark'], ['jobs', 'accent'], ['project', 'dark'],
  ['mentor', 'dark'], ['community', 'light'],
] as const;

export default function CourseBenefitsSection() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [revealReady, setRevealReady] = useState(false);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const node = section.current;
    const target = grid.current;
    if (!node || !target || !('IntersectionObserver' in window)) return;
    const arts = Array.from(target.querySelectorAll<HTMLElement>('.course-benefits__art'));
    const artObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting)), {threshold:0});
    arts.forEach(art => artObserver.observe(art));
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) { artObserver.disconnect(); return; }
    let entered = false;
    let started = false;
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      started = false;
      setActive(false);
      setProgress(0);
    };
    setRevealReady(true);
    reset();
    const observer = new IntersectionObserver(([entry]) => {
      const visibleHeight = Math.min(entry.boundingClientRect.height, window.innerHeight);
      if (!entry.isIntersecting || started || entry.intersectionRect.height < visibleHeight * 0.7) return;
      started = true;
      setActive(true);
      const start = performance.now() + 700;
      const tick = (now: number) => {
        const p = Math.max(0, Math.min(1, (now - start) / 2000));
        setProgress(1 - Math.pow(1 - p, 3));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: Array.from({ length: 101 }, (_, i) => i / 100) });
    const boundary = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) entered = true;
      else if (entered && entry.boundingClientRect.top >= window.innerHeight - 1) {
        entered = false;
        reset();
      }
    });
    observer.observe(target);
    boundary.observe(node);
    return () => {
      observer.disconnect();
      boundary.disconnect();
      artObserver.disconnect();
      cancelAnimationFrame(frame);

    };
  }, []);

  return (
    <section ref={section} id="course-benefits" aria-label={t('benefits.label')} data-cursor-theme="light"
      className={'course-benefits' + (revealReady ? ' reveal-ready' : '') + (active ? ' is-active' : '')}>
      <div ref={grid} className="course-benefits__grid">
        <div className="course-benefits__lines" aria-hidden="true">
          {[0, 1, 2].map(n => <span key={'h'+n} className={'course-benefits__line course-benefits__line--h line-h-'+n} />)}
          {[0, 1, 2, 3, 4, 5, 6].map(n => <span key={'v'+n} className={'course-benefits__line course-benefits__line--v line-v-'+n} />)}
        </div>
        <div className="course-benefits__stat course-benefits__stat--lessons">
          <span className="course-benefits__stat-label" aria-hidden="true">{t('benefits.lessons')}</span><span className="course-benefits__number" aria-hidden="true">{String(Math.round(50 * progress)).padStart(2, '0')}</span><span className="course-benefits__sr">50 {t('benefits.lessons')}</span>
        </div>
        <div className="course-benefits__stat course-benefits__stat--modules">
          <span className="course-benefits__stat-label" aria-hidden="true">{t('benefits.modules')}</span><span className="course-benefits__number" aria-hidden="true">{String(Math.round(6 * progress)).padStart(2, '0')}</span><span className="course-benefits__sr">6 {t('benefits.modules')}</span>
        </div>
        <div className="course-benefits__system course-benefits__art" aria-hidden="true"><DashboardIcon name="system" /></div>
        <div className="course-benefits__stat tile--access">
          <span className="course-benefits__stat-label" aria-hidden="true">{t('benefits.access')}</span>
          <span className="course-benefits__number-row" aria-hidden="true"><span className="course-benefits__number">{String(Math.floor(progress + .000001)).padStart(2, '0')}</span><span>{t('benefits.year')}</span></span>
          <span className="course-benefits__sr">{t('benefits.access')} 1 {t('benefits.year')}</span>
        </div>
        {tiles.map(([name, tone]) => <div key={name} className={'course-benefits__tile tile--' + name + ' tile--' + tone}><span>{t('benefits.' + name)}</span><span className="course-benefits__art" aria-hidden="true"><DashboardIcon name={name} /></span></div>)}
      </div>
    </section>
  );
}
