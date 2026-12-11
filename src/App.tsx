import gsap from 'gsap';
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
  // One reversible scroll timeline. The real section never changes position.
  useLayoutEffect(() => {
    const main=mainRef.current;
    const intro=main?.querySelector<HTMLElement>('.intro-overlap');
    const hero=intro?.querySelector<HTMLElement>('.hero');
    const next=intro?.querySelector<HTMLElement>('.why-course');
    const iris=intro?.querySelector<HTMLElement>('.intro-iris');
    const label=iris?.querySelector<HTMLElement>('span');
    if(!main||!intro||!hero||!next||!iris||!label)return;
    const media=window.matchMedia('(min-width:1001px) and (min-height:740px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    const brand='CyberField NeT',chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let frame=0,start=0,end=1,cx=0,cy=0,base=0,maxRadius=0,last=-1,phase=-1;
    const state={radius:0,alpha:1,logo:0,decode:0,center:0};
    let width=0,height=0,titleExposed=false;
    const exposeTitle=()=>{if(!titleExposed){titleExposed=true;next.dispatchEvent(new Event('iris:title-visible'));}};
    const timeline=gsap.timeline({paused:true})
      .to(state,{center:1,duration:.40,ease:'power2.inOut'},.12)
      .to(state,{radius:.12,duration:.10,ease:'power2.out'},0)
      .to(state,{radius:1,duration:.56,ease:'power2.inOut'},.10)
      .to(state,{logo:1,duration:.09,ease:'power1.out'},.30)
      .to(state,{decode:1,duration:.23,ease:'none'},.30)
      .to(state,{logo:0,duration:.10,ease:'power2.inOut'},.59)
      .to(state,{alpha:0,duration:.28,ease:'power2.inOut'},.72);
    const signal=(ready:boolean)=>{
      if(ready){delete next.dataset.irisPending;next.dispatchEvent(new Event('iris:landed'));}
      else {next.dataset.irisPending='true';next.dispatchEvent(new Event('iris:reset'));}
    };
    const clear=(landed:boolean)=>{
      iris.style.display='none';
      hero.style.removeProperty('visibility');hero.style.removeProperty('opacity');
      next.style.removeProperty('visibility');
      next.style.removeProperty('transform');next.style.removeProperty('top');
      if(phase!== (landed?2:0)){phase=landed?2:0;signal(landed);}
      if(landed)exposeTitle();
      else titleExposed=false;
      if(!landed)delete next.dataset.irisPending;
    };
    const update=()=>{
      frame=0;
      if(!media.matches){iris.style.display='none';hero.style.removeProperty('visibility');hero.style.removeProperty('opacity');next.style.removeProperty('visibility');next.style.removeProperty('top');delete next.dataset.irisPending;phase=-1;titleExposed=false;last=-1;return;}
      const p=Math.max(0,Math.min(1,(window.scrollY-start)/Math.max(1,end-start)));
      if(p===last)return;last=p;
      if(p<=0){clear(false);return;}
      if(p>=1){clear(true);return;}
      if(phase===0 || phase===-1){phase=1;signal(false);}
      if(p>=.72 && phase===1){phase=3;signal(true);}
      else if(p<.66 && phase===3){phase=1;}
      timeline.progress(p,true);
      const x=cx+(width/2-cx)*state.center,y=cy+(height/2-cy)*state.center;
      label.style.left=x+'px';label.style.top=y+'px';
      iris.style.display='block';
      iris.style.clipPath=p>=.66?'none':'circle('+ (state.radius<=.12?base*state.radius/.12:base+(maxRadius-base)*(state.radius-.12)/.88).toFixed(2)+'px at '+x+'px '+y+'px)';
      iris.style.opacity=String(state.alpha);
      label.style.opacity=String(state.logo);
      const locked=Math.floor(state.decode*brand.length);
      const noiseTick=Math.floor(p*90);
      label.textContent=Array.from(brand,(c,i)=>c===' '||i<locked?c:chars[(i*17+noiseTick*11)%chars.length]).join('');
      // Keep the hero opaque until the solid iris completely covers it.
      hero.style.visibility=p>=.66?'hidden':'visible';
      next.style.visibility=p>=.66?'visible':'hidden';
      // Reveal the destination only when its natural top has reached the viewport.
      iris.style.opacity='1';
      iris.style.transform='none';
      if(p>=.72){
        // Align the destination with the viewport during the opaque handoff,
        // then reveal from the top so the heading is the first visible element.
        // Cancel natural scroll displacement without rounding or transforming text.
        const offset=Math.max(0,end-window.scrollY);
        next.style.top=(-offset)+'px';
        const opened=(1-state.alpha)*height;
        iris.style.clipPath='inset('+((1-state.alpha)*100)+'% 0 0 0)';
        const heading=next.querySelector<HTMLElement>('.why-course__title');
        if(heading && opened>=heading.getBoundingClientRect().top+2)exposeTitle();
        hero.style.visibility='visible';
        hero.style.opacity='0';
      }else {hero.style.removeProperty('opacity');next.style.removeProperty('transform');next.style.removeProperty('top');}
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      const top=window.scrollY+intro.getBoundingClientRect().top;
      // offsetTop includes the temporary relative top displacement; remove it from the measurement.
      end=top+next.offsetTop-(parseFloat(next.style.top)||0);const h=window.innerHeight,w=intro.clientWidth;width=w;height=h;
      start=end-h;const k=Math.max(w/1920,h/1002);
      cx=w/2+505*k;cy=h/2-29*k;base=187*k;
      maxRadius=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))+12;
      iris.style.height=h+'px';label.style.left=cx+'px';label.style.top=cy+'px';label.style.fontSize='76px';
      last=-1;schedule();
    };
    const observer=new ResizeObserver(measure);observer.observe(intro);observer.observe(hero);observer.observe(next);
    window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',measure);media.addEventListener('change',measure);
    measure();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();timeline.kill();clear(true);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);media.removeEventListener('change',measure);};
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
      <CustomCursor />
      <main ref={mainRef} inert={loading}>
        <div className="intro-overlap">
          <HeroSection active={videoActive} brandActive={!loading} onVideoReady={ready} />
          <WhyThisCourseSection />
          <div className="intro-iris" aria-hidden="true" style={{display:'none',position:'fixed',left:0,right:0,top:0,zIndex:10,background:'#172B36',pointerEvents:'none',overflow:'hidden'}}>
            <span style={{position:'absolute',transform:'translate(-50%, -50%)',fontFamily:'var(--font-pixel)',fontSize:76,fontStyle:'normal',fontWeight:400,lineHeight:1,letterSpacing:'-6.08px',color:'var(--Color-Accent, #DB7053)',whiteSpace:'nowrap'}}>CyberField NeT</span>
          </div>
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
