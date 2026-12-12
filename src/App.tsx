import SectorTransition, { type SectorTarget } from './components/SectorTransition';
import { useTranslation } from 'react-i18next';
import { useState, useCallback, useLayoutEffect, useRef } from 'react';
import HeroSection from './sections/HeroSection';
import WhyThisCourseSection from './sections/WhyThisCourseSection';
import CourseBenefitsSection from './sections/CourseBenefitsSection';
import AudienceSection from './sections/AudienceSection';
import CourseProgramSection from './sections/CourseProgramSection';
import CyberAwarenessSection from './sections/CyberAwarenessSection';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import useSmoothScroll, { type ScrollGate } from './hooks/useSmoothScroll';

export default function App() {
  const { i18n } = useTranslation();
  const english = i18n.resolvedLanguage === 'en';
  const [transfer, setTransfer] = useState<SectorTarget | null>(null);
  const transferLock = useRef(false);
  const navigate = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target || transferLock.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      target.scrollIntoView({behavior:'instant',block:'start'}); return;
    }
    const names: Record<string, [string,string,string]> = {
      home: ['001','Головна','Home'],
      'about-course': ['002','Про курс','About the course'],
      'course-benefits': ['003','Переваги','Benefits'],
    };
    const entry = names[id];
    if (!entry) return;
    transferLock.current = true;
    scrollGate.current.locked = true;
    setTransfer({id,number:entry[0],title:entry[english?2:1]});
  }, [english]);
  const land = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({behavior:'instant',block:'start'});
  }, []);
  const finishTransfer = useCallback((id: string) => {
    scrollGate.current.locked = false;
    transferLock.current = false;
    setTransfer(null);
    requestAnimationFrame(() => {
      const target = document.getElementById(id);
      if (target) { target.tabIndex = -1; target.focus({preventScroll:true}); }
    });
  }, []);
  const mainRef = useRef<HTMLElement>(null);
  const scrollGate = useRef<ScrollGate>({ end: null, locked: false });
  useLayoutEffect(() => {
    const main = mainRef.current;
    const second = main?.querySelector<HTMLElement>('.why-course');
    const hero = main?.querySelector<HTMLElement>('.hero');
    if (!main || !second || !hero) return;
    const alignGrid = () => {
      const intro = second.parentElement;
      const start = intro ? intro.getBoundingClientRect().top - main.getBoundingClientRect().top + second.offsetTop : hero.offsetHeight;
      main.style.setProperty('--site-grid-start', start + 'px');
    };
    alignGrid();
    const observer = new ResizeObserver(alignGrid);
    observer.observe(hero);
    observer.observe(second);
    observer.observe(main);
    window.addEventListener('resize', alignGrid);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', alignGrid);
    };
  }, []);
  const [loading, setLoading] = useState(true);
  useSmoothScroll(!loading, scrollGate);
  const [videoReady, setVideoReady] = useState(false);
  const [videoActive, setVideoActive] = useState(false);
  const ready = useCallback(() => setVideoReady(true), []);
  const startVideo = useCallback(() => {
    if ((performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined)?.type === 'reload') {
      window.scrollTo({ top: 0, behavior: 'instant' });
    }
    setVideoActive(true);
  }, []);
  const complete = useCallback(() => setLoading(false), []);
  return (
    <>
      {loading && <Preloader ready={videoReady} onReveal={startVideo} onComplete={complete} />}
      <CustomCursor />
      {transfer && <SectorTransition target={transfer} onLand={land} onComplete={finishTransfer} />}
      <main ref={mainRef} inert={loading || !!transfer}>
        <div className="intro-overlap">
          <HeroSection active={videoActive} brandActive={!loading} onVideoReady={ready} onNavigate={navigate} />
          <WhyThisCourseSection onNavigate={navigate} />

        </div>
        <CourseBenefitsSection />
        <div className="section-transition" aria-hidden="true">
          <span className="section-transition__left">{'USER       PROFILE'}</span>
          <span className="section-transition__center">{'SCAN :     COMPLETE'}</span>
          <span className="section-transition__right">{'STATUS  :   VERIFIED'}</span>
        </div>
        <AudienceSection />
        <CourseProgramSection />
        <CyberAwarenessSection />
      </main>
    </>
  );
}
