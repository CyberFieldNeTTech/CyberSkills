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
  // Multi-plane parallax: only independent content groups translate.
  // Never scale text or entire sections; keep the portal and awareness engines independent.
  useLayoutEffect(() => {
    const main=mainRef.current;
    if(!main)return;
    const media=window.matchMedia('(min-width:1001px) and (prefers-reduced-motion:no-preference)');
    const configs=[
      {selector:'.why-course',layers:[['.why-course__brand-label,.why-course__course-label,.why-course__system',-115],['.why-course__logo',-70],['.why-course__cards',145]]},
      {selector:'.course-benefits',layers:[['.course-benefits__tech',-115],['.course-benefits__grid',155]]},
      {selector:'.audience',layers:[['.audience__tech',-100],['.audience__cards',120]]}
    ] as const;
    const sections=configs.flatMap(config=>{
      const section=main.querySelector<HTMLElement>(config.selector);
      if(!section)return [];
      return [{section,start:0,height:0,layers:config.layers.flatMap(([selector,distance])=>
        Array.from(section.querySelectorAll<HTMLElement>(selector)).map(node=>({node,distance,last:NaN})))}];
    });
    const hero=main.querySelector<HTMLElement>('.hero');
    const video=hero?.querySelector<HTMLVideoElement>('.hero__video');
    let frame=0,heroTop=0,heroHeight=1,heroScale=1,enabled=false;
    const snap=(n:number)=>Math.round(n*window.devicePixelRatio)/window.devicePixelRatio;
    const clear=()=>{
      sections.forEach(({layers})=>layers.forEach(layer=>{layer.node.style.removeProperty('translate');layer.last=NaN;}));
      video?.style.removeProperty('scale');heroScale=1;enabled=false;
    };
    const update=()=>{
      frame=0;
      if(!media.matches){if(enabled)clear();return;}
      enabled=true;
      const y=window.scrollY,h=window.innerHeight;
      for(const {start,height,layers} of sections){
        // Bounded movement on entry/exit. Resting content retains its exact layout.
        const entry=Math.max(0,Math.min(1,(y-start+h)/Math.max(1,h*.94)));
        const exit=Math.max(0,Math.min(1,(y-start-height+h)/Math.max(1,h*.95)));
        const smooth=(p:number)=>p*p*(3-2*p);
        const ease=(1-smooth(entry))-smooth(exit);
        for(const layer of layers){
          const value=snap(ease*layer.distance);
          if(value===layer.last)continue;
          layer.last=value;
          if(value===0)layer.node.style.removeProperty('translate');
          else layer.node.style.translate='0 '+value+'px';
        }
      }
      if(video){
        const p=Math.max(0,Math.min(1,(y-heroTop)/heroHeight));
        const scale=1+.42*p*p*(3-2*p);
        if(scale!==heroScale){heroScale=scale;video.style.scale=scale===1?'none':scale.toFixed(5);}
      }
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      const y=window.scrollY;
      for(const item of sections){item.start=y+item.section.getBoundingClientRect().top;item.height=item.section.offsetHeight;}
      if(hero){heroTop=y+(hero.parentElement?.getBoundingClientRect().top??hero.getBoundingClientRect().top);heroHeight=Math.max(1,hero.offsetHeight);}
      schedule();
    };
    const observer=new ResizeObserver(measure);
    observer.observe(main);sections.forEach(({section})=>observer.observe(section));
    if(hero)observer.observe(hero);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);
    media.addEventListener('change',measure);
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
