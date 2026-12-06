import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import './CourseBenefitsSection.scss';

const tiles = [
  ['practice', 'dark'], ['cases', 'light'], ['access', 'clear'],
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
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) return;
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
          <span className="course-benefits__stat-label" aria-hidden="true">{t('benefits.lessons')}</span><span className="course-benefits__number" aria-hidden="true">{Math.round(50 * progress)}</span><span className="course-benefits__sr">50 {t('benefits.lessons')}</span>
        </div>
        <div className="course-benefits__stat course-benefits__stat--modules">
          <span className="course-benefits__stat-label" aria-hidden="true">{t('benefits.modules')}</span><span className="course-benefits__number" aria-hidden="true">{Math.round(6 * progress)}</span><span className="course-benefits__sr">6 {t('benefits.modules')}</span>
        </div>
        {tiles.map(([name, tone]) => <div key={name} className={'course-benefits__tile tile--' + name + ' tile--' + tone}>{t('benefits.' + name)}</div>)}
      </div>
    </section>
  );
}
