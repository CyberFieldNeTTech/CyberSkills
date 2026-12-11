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
  // Intro iris: the video portal becomes the aperture into the next live section.
  // Only the section silhouette changes; its text is never scaled or translated.
  useLayoutEffect(() => {
    const main=mainRef.current;
    const intro=main?.querySelector<HTMLElement>('.intro-overlap');
    const hero=intro?.querySelector<HTMLElement>('.hero');
    const next=intro?.querySelector<HTMLElement>('.why-course');
    if(!main||!intro||!hero||!next)return;
    const media=window.matchMedia('(min-width:1001px) and (min-height:740px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    let frame=0,start=0,end=1,w=0,h=0,last=-1,engaged=false;
    const smooth=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
    const clear=()=>{
      if(!engaged)return;
      next.style.removeProperty('clip-path');
      next.style.removeProperty('transform');
      next.style.removeProperty('will-change');
      next.style.removeProperty('pointer-events');
      hero.style.removeProperty('pointer-events');
      intro.classList.remove('iris-engaged');
      engaged=false;
    };
    const update=()=>{
      frame=0;
      if(!media.matches){clear();last=-1;return;}
      const p=Math.max(0,Math.min(1,(window.scrollY-start)/Math.max(1,end-start)));
      if(p===last)return;last=p;
      if(p<=0||p>=1){clear();return;}
      engaged=true;intro.classList.add('iris-engaged');
      // Keep the next panel in its natural reading position during the opening.
      const offset=Math.max(0,end-window.scrollY);
      next.style.transform='translateY('+(-offset).toFixed(2)+'px)';
      const e=smooth(p);
      const radius=e*Math.hypot(w*.5,h*.5)*1.12;
      // The portal opens radially into the continuous site grid.
      next.style.clipPath='circle('+radius.toFixed(2)+'px at 50% '+(h*.5).toFixed(2)+'px)';
      next.style.willChange='clip-path,transform';
      next.style.pointerEvents='none';
      hero.style.pointerEvents='none';
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      const top=window.scrollY+intro.getBoundingClientRect().top;
      end=top+next.offsetTop;h=window.innerHeight;w=intro.clientWidth;
      start=end-Math.min(h*.78,hero.offsetHeight*.78);
      last=-1;schedule();
    };
    const observer=new ResizeObserver(measure);observer.observe(intro);observer.observe(hero);observer.observe(next);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);media.addEventListener('change',measure);
    measure();
    return()=>{
      cancelAnimationFrame(frame);observer.disconnect();clear();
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
