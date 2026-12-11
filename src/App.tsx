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
    const iris=intro?.querySelector<HTMLElement>('.intro-iris');
    const label=iris?.querySelector<HTMLElement>('span');
    if(!main||!intro||!hero||!next||!iris||!label)return;
    const media=window.matchMedia('(min-width:1001px) and (min-height:740px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    let frame=0,start=0,end=1,w=0,h=0,last=-1,engaged=false;
    const snap=(n:number)=>Math.round(n*window.devicePixelRatio)/window.devicePixelRatio;
    const smooth=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
    let landing:Animation|undefined;
    const clear=()=>{
      if(!engaged&&!landing)return;
      landing?.cancel();landing=undefined;
      iris.style.display='none';
      delete next.dataset.irisPending;
      next.style.removeProperty('opacity');
      next.style.removeProperty('clip-path');
      next.style.removeProperty('transform');
      next.style.removeProperty('will-change');
      next.style.removeProperty('pointer-events');
      hero.style.removeProperty('pointer-events');
      hero.style.removeProperty('visibility');
      intro.classList.remove('iris-engaged');
      engaged=false;
    };
    const update=()=>{
      frame=0;
      if(!media.matches){clear();last=-1;return;}
      const p=Math.max(0,Math.min(1,(window.scrollY-start)/Math.max(1,end-start)));
      if(p===last)return;last=p;
      if(p<=0){clear();return;}
      if(p>=1){
        if(engaged){
          engaged=false;
          next.style.removeProperty('opacity');next.style.removeProperty('pointer-events');
          hero.style.removeProperty('pointer-events');hero.style.removeProperty('visibility');
          iris.style.clipPath='none';iris.style.opacity='1';label.style.opacity='0';
          landing=iris.animate([{opacity:1},{opacity:0}],{duration:380,easing:'ease-out',fill:'forwards'});
          landing.onfinish=()=>{landing=undefined;iris.style.display='none';delete next.dataset.irisPending;next.dispatchEvent(new Event('iris:landed'));intro.classList.remove('iris-engaged');};
        }
        return;
      }
      if(landing){landing.cancel();landing=undefined;}
      engaged=true;intro.classList.add('iris-engaged');
      // Keep the destination opaque and stationary behind the iris. The hero is
      // removed only under full cover; never crossfade two live text surfaces.
      // Keep the real section in document flow; the opaque overlay owns the transition.
      next.dataset.irisPending='true';
      const k=Math.max(w/1920,h/1002);
      const cx=snap(w/2+(1465-960)*k),cy=snap(h/2+(472-501)*k);
      const base=187*k;
      const maxRadius=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))+12;
      // One uninterrupted expansion, with no stationary interval at the base radius.
      const grow=smooth(p/.69);
      const seed=smooth(p/.095);
      const radius=base*seed+(maxRadius-base)*grow;
      const covered=p>=.69;
      const reveal=0;
      iris.style.display='block';
      iris.style.top='0';
      iris.style.height=h+'px';
      iris.style.clipPath=covered?'none':'circle('+radius.toFixed(2)+'px at '+cx+'px '+cy+'px)';
      iris.style.opacity=String(1-reveal);
      label.style.left=cx+'px';label.style.top=cy+'px';
      label.style.fontSize=36*k+'px';
      label.style.opacity=String(smooth((p-.055)/.105)*(1-smooth((p-.38)/.23)));
      // At the handoff the solid circle already covers the viewport.
      hero.style.visibility=covered?'hidden':'visible';
      next.style.clipPath='none';
      next.style.opacity='1';
      // A fully opaque iris conceals the natural section edge until the landing.
      next.style.pointerEvents='none';
      hero.style.pointerEvents='none';
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      const top=window.scrollY+intro.getBoundingClientRect().top;
      end=top+next.offsetTop;h=window.innerHeight;w=intro.clientWidth;
      // Start before the natural section edge can enter the viewport.
      start=end-h;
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
          <div className="intro-iris" aria-hidden="true" style={{display:'none',position:'fixed',left:0,right:0,top:0,zIndex:10,background:'#D7E1E5',pointerEvents:'none',overflow:'hidden'}}>
            <span style={{position:'absolute',transform:'translate(-50%, -50%)',fontFamily:'var(--font-pixel)',fontWeight:400,lineHeight:1.3,letterSpacing:'-.02em',color:'#172B36',whiteSpace:'nowrap'}}>CyberField NeT</span>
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
