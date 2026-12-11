import { useState, useCallback, useLayoutEffect, useRef } from 'react';
import HeroSection from './sections/HeroSection';
import WhyThisCourseSection from './sections/WhyThisCourseSection';
import CourseBenefitsSection from './sections/CourseBenefitsSection';
import AudienceSection from './sections/AudienceSection';
import CourseProgramSection from './sections/CourseProgramSection';
import CyberAwarenessSection from './sections/CyberAwarenessSection';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import useSmoothScroll from './hooks/useSmoothScroll';

export default function App() {
  const mainRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const main = mainRef.current;
    const second = main?.querySelector<HTMLElement>('.why-course');
    const hero = main?.querySelector<HTMLElement>('.hero');
    if (!main || !second || !hero) return;
    const alignGrid = () => {
      const start = second.getBoundingClientRect().top - main.getBoundingClientRect().top;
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
  // Depth handoff between sections 02 and 03, driven by native scroll position.
  useLayoutEffect(() => {
    const main=mainRef.current;
    const outgoing=main?.querySelector<HTMLElement>('.why-course');
    const incoming=main?.querySelector<HTMLElement>('.course-benefits');
    if(!main||!outgoing||!incoming)return;
    const media=window.matchMedia('(min-width: 1001px) and (prefers-reduced-motion: no-preference)');
    let frame=0, boundary=0, range=1, last=-1;
    const clear=()=>{
      outgoing.style.removeProperty('transform');
      outgoing.style.removeProperty('will-change');
      incoming.style.removeProperty('clip-path');
      incoming.style.removeProperty('border-radius');
      incoming.style.removeProperty('will-change');
      last=-1;
    };
    const update=()=>{
      frame=0;
      if(!media.matches){clear();return;}
      const p=Math.max(0,Math.min(1,(window.scrollY-boundary+range)/range));
      if(p===last)return;
      last=p;
      if(p===0||p===1){clear();last=p;return;}
      const e=p*p*(3-2*p);
      outgoing.style.willChange='transform';
      outgoing.style.transform='translate3d(0,'+(range*p*.82).toFixed(2)+'px,0) scale('+(1-.16*e).toFixed(5)+')';
      const inset=(1-e)*5;
      incoming.style.clipPath='inset(0 '+inset.toFixed(3)+'% 0 round '+((1-e)*22).toFixed(2)+'px)';
      incoming.style.willChange='clip-path';
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      boundary=window.scrollY+incoming.getBoundingClientRect().top;
      range=Math.min(window.innerHeight*.88,outgoing.offsetHeight*.82);
      incoming.style.setProperty('--sector-grid-offset',-(outgoing.offsetHeight)+'px');
      last=-1;schedule();
    };
    const observer=new ResizeObserver(measure);
    observer.observe(main);observer.observe(incoming);observer.observe(outgoing);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);
    media.addEventListener('change',measure);
    measure();
    return()=>{
      cancelAnimationFrame(frame);observer.disconnect();clear();
      incoming.style.removeProperty('--sector-grid-offset');
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);media.removeEventListener('change',measure);
    };
  }, []);
  const [loading, setLoading] = useState(true);
  useSmoothScroll(!loading);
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
      <CustomCursor enabled={!loading} />
      <main ref={mainRef} inert={loading}>
        <div className="intro-overlap">
          <HeroSection active={videoActive} brandActive={!loading} onVideoReady={ready} />
          <WhyThisCourseSection />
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
