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
  // Softer forward camera flight from the video hero into section 02.
  useLayoutEffect(() => {
    const main=mainRef.current;
    const intro=main?.querySelector<HTMLElement>('.intro-overlap');
    const hero=intro?.querySelector<HTMLElement>('.hero');
    const next=intro?.querySelector<HTMLElement>('.why-course');
    if(!main||!intro||!hero||!next)return;
    const media=window.matchMedia('(min-width:1001px) and (prefers-reduced-motion:no-preference)');
    let frame=0,boundary=0,range=1,nextHeight=0,sticky=false,last=-1,engaged=false;
    const smooth=(v:number)=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x);};
    const clear=()=>{
      if(!engaged)return;
      for(const node of [hero,next]){
        for(const prop of ['transform','transform-origin','opacity','will-change','pointer-events','z-index'])node.style.removeProperty(prop);
      }
      engaged=false;
    };
    const update=()=>{
      frame=0;
      if(!media.matches){clear();last=-1;return;}
      const p=Math.max(0,Math.min(1,(window.scrollY-boundary+range)/range));
      if(p===last)return;
      last=p;
      if(p<=0||p>=1){clear();return;}
      engaged=true;
      const e=smooth(p);
      const heroScale=1+.72*e;
      const nextScale=.46+.54*e;
      const heroShift=sticky?0:range*p;
      const nextShift=-range*(1-p)+(window.innerHeight-nextHeight)*.5*(1-e);
      hero.style.transformOrigin='50% 50%';
      hero.style.transform='translate3d(0,'+heroShift.toFixed(2)+'px,0) scale('+heroScale.toFixed(5)+')';
      hero.style.opacity=String(1-smooth((p-.24)/.54));
      hero.style.zIndex='2';
      hero.style.willChange='transform,opacity';
      next.style.transformOrigin='50% 50%';
      next.style.transform='translate3d(0,'+nextShift.toFixed(2)+'px,0) scale('+nextScale.toFixed(5)+')';
      next.style.opacity=String(smooth(p/.52));
      next.style.zIndex='1';
      next.style.willChange='transform,opacity';
      hero.style.pointerEvents='none';next.style.pointerEvents='none';
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      boundary=window.scrollY+intro.getBoundingClientRect().top+next.offsetTop;
      range=Math.max(1,Math.min(window.innerHeight,hero.offsetHeight));
      nextHeight=next.offsetHeight;
      sticky=getComputedStyle(hero).position==='sticky';
      last=-1;schedule();
    };
    const observer=new ResizeObserver(measure);
    observer.observe(intro);observer.observe(hero);observer.observe(next);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);
    media.addEventListener('change',measure);
    measure();
    return()=>{
      cancelAnimationFrame(frame);observer.disconnect();clear();
      window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);media.removeEventListener('change',measure);
    };
  }, []);
  // A single continuous camera move through two real section surfaces.
  useLayoutEffect(() => {
    const main=mainRef.current;
    const outgoing=main?.querySelector<HTMLElement>('.why-course');
    const incoming=main?.querySelector<HTMLElement>('.course-benefits');
    const intro=main?.querySelector<HTMLElement>('.intro-overlap');
    if(!main||!outgoing||!incoming||!intro)return;
    const media=window.matchMedia('(min-width:1001px) and (prefers-reduced-motion:no-preference)');
    let frame=0,boundary=0,range=1,oldHeight=0,newHeight=0,last=-1,engaged=false;
    const clear=()=>{
      for(const node of [outgoing,incoming]){
        for(const prop of ['transform','transform-origin','opacity','will-change','pointer-events','z-index'])node.style.removeProperty(prop);
      }
      intro.style.removeProperty('z-index');
      main.classList.remove('sector-flight');
      engaged=false;
    };
    const update=()=>{
      frame=0;
      if(!media.matches){if(engaged)clear();return;}
      const p=Math.max(0,Math.min(1,(window.scrollY-boundary+range)/range));
      if(p===last)return;
      last=p;
      if(p<=0||p>=1){if(engaged)clear();return;}
      engaged=true;main.classList.add('sector-flight');
      const smooth=(v:number)=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x);};
      const e=smooth(p);
      const oldScale=1+1.6*e;
      const newScale=.30+.70*e;
      // Center the outgoing surface initially at its natural scroll position,
      // and the destination at its exact natural landing position.
      const oldCenter=oldHeight/2-range;
      const oldShift=range*p;
      const newShift=-range*(1-p)+ (window.innerHeight-newHeight)*.5*(1-e);
      outgoing.style.transform='translate3d(0,'+oldShift.toFixed(2)+'px,0) scale('+oldScale.toFixed(5)+')';
      outgoing.style.transformOrigin='50% '+Math.max(0,Math.min(100,(oldHeight-oldCenter)/oldHeight*100)).toFixed(2)+'%';
      outgoing.style.opacity=String(1-smooth((p-.27)/.43));
      incoming.style.transform='translate3d(0,'+newShift.toFixed(2)+'px,0) scale('+newScale.toFixed(5)+')';
      incoming.style.opacity=String(smooth(p/.46));
      outgoing.style.pointerEvents='none';incoming.style.pointerEvents='none';
      outgoing.style.willChange='transform,opacity';incoming.style.willChange='transform,opacity';
      intro.style.zIndex='3';incoming.style.zIndex='2';
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      // offsetTop is not affected by the animated transforms.
      boundary=window.scrollY+main.getBoundingClientRect().top+incoming.offsetTop;
      oldHeight=outgoing.offsetHeight;newHeight=incoming.offsetHeight;
      range=Math.max(1,Math.min(window.innerHeight*.92,oldHeight*.82));
      incoming.style.setProperty('--sector-grid-offset',-oldHeight+'px');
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
      outgoing.style.removeProperty('transform-origin');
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
