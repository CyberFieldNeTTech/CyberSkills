import gsap from 'gsap';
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
  // SYSTEM BOOT: one forward passage, rearmed only on return to the hero.
  useLayoutEffect(() => {
    const intro=mainRef.current?.querySelector<HTMLElement>('.intro-overlap');
    const hero=intro?.querySelector<HTMLElement>('.hero');
    const next=intro?.querySelector<HTMLElement>('.why-course');
    const iris=intro?.querySelector<HTMLElement>('.intro-iris');
    const label=iris?.querySelector<HTMLElement>('span');
    if(!intro||!hero||!next||!iris||!label)return;
    const media=window.matchMedia('(min-width:1001px) and (min-height:740px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    const brand=i18n.resolvedLanguage==='en'?'WHY THIS COURSE':'ЧОМУ ЦЕЙ КУРС',chars='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const ring=iris.querySelector<HTMLElement>('.intro-iris__ring');
    const fill=iris.querySelector<HTMLElement>('.intro-iris__fill');
    if(!ring||!fill)return;
    let frame=0, end=0, start=0, w=0,h=0,cx=0,cy=0,base=0,maxRadius=0;
    let phase:'ready'|'portal'|'boot'|'done'='ready';
    let fade:gsap.core.Tween|null=null;
    const gate=scrollGate.current;
    const unlock=()=>{gate.locked=false;};
    const state={radius:0,logo:0,decode:0,center:0,fill:0,ring:0};
    const timeline=gsap.timeline({paused:true})
      .to(state,{ring:1,radius:.075,duration:.20,ease:'power2.out'},0)
      .to(state,{radius:.17,fill:.35,duration:.15,ease:'sine.inOut'},.20)
      .to(state,{center:1,radius:1,fill:1,duration:.37,ease:'power3.inOut'},.35)
      .to(state,{ring:0,duration:.18,ease:'sine.out'},.54)
      .to(state,{logo:1,decode:1,duration:.18,ease:'power1.out'},.76)
      .to(state,{logo:1,duration:.22},.94);
    const hide=()=>{
      fade?.kill();fade=null;unlock();
      iris.style.display='none';
      iris.style.opacity='1';
      next.style.removeProperty('visibility');
    };
    const reset=()=>{
      hide();
      phase='ready';
      gate.end=end;
      next.dataset.irisPending='true';
      next.dispatchEvent(new Event('iris:reset'));
    };
    const boot=(animate:boolean)=>{
      phase='boot';
      gate.end=null;
      next.style.removeProperty('visibility');
      delete next.dataset.irisPending;
      const finish=()=>{
        fade=null;iris.style.display='none';phase='done';unlock();
        next.dispatchEvent(new Event('iris:title-visible'));
        next.dispatchEvent(new Event('iris:landed'));
      };
      if(!animate){finish();return;}
      gate.locked=true;
      iris.style.display='block';iris.style.clipPath='none';
      iris.style.opacity='1';fill.style.opacity='1';ring.style.opacity='0';
      label.style.left=w/2+'px';label.style.top=h/2+'px';label.style.opacity='1';label.textContent=brand;
      fade=gsap.to(iris,{opacity:0,delay:.45,duration:.38,ease:'sine.inOut',onComplete:finish});
    };
    const update=()=>{
      frame=0;
      if(!media.matches){hide();gate.end=null;delete next.dataset.irisPending;phase='ready';return;}
      const y=window.scrollY;
      // Native navigation is never pulled backwards by the iris controller.
      if(phase==='boot'){
        if(Math.abs(y-end)>2)fade?.progress(1);
        else return;
      }
      if(y<=start+1){if(phase!=='ready')reset();return;}
      if(phase==='done')return;
      // The wheel engine caps its target before landing, not after overshooting.
      if(y>=end-1){boot(phase==='portal' && Math.abs(y-end)<=2);return;}
      if(phase==='ready'){
        if(y<=start+8)return;
        phase='portal';next.dataset.irisPending='true';
      }
      const p=Math.max(0,Math.min(1,(y-start)/Math.max(1,end-start)));
      timeline.progress(Math.min(1,p),true);
      const portal=hero.querySelector<HTMLElement>('.hero__portal')?.getBoundingClientRect();
      const originX=portal?portal.left+portal.width/2:cx;
      const originY=portal?portal.top+portal.height/2:cy;
      const x=originX+(w/2-originX)*state.center, yy=originY+(h/2-originY)*state.center;
      const radius=state.radius<=.17?base*state.radius/.17:base+(maxRadius-base)*(state.radius-.17)/.83;
      iris.style.display='block';iris.style.opacity='1';
      iris.style.clipPath=state.radius>=.999?'none':'circle('+radius.toFixed(2)+'px at '+x+'px '+yy+'px)';
      fill.style.opacity=String(state.fill);
      ring.style.left=x+'px';ring.style.top=yy+'px';ring.style.width=ring.style.height=Math.max(0,2*radius-4)+'px';ring.style.opacity=String(state.ring);
      label.style.left=x+'px';label.style.top=yy+'px';label.style.opacity=String(state.logo);
      const locked=Math.floor(state.decode*brand.length), noiseTick=Math.floor(p*90);
      label.textContent=Array.from(brand,(c,i)=>c===' '||i<locked?c:chars[(i*17+noiseTick*11)%chars.length]).join('');
      // Neither section is translated, hidden, or resized during the passage.
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      end=window.scrollY+next.getBoundingClientRect().top;
      h=window.innerHeight;w=intro.clientWidth;
      start=Math.max(0,end-h);
      if(media.matches&&(phase==='ready'||phase==='portal')){
        gate.end=end;
        next.dataset.irisPending='true';
      }else gate.end=null;
      const portal=hero.querySelector<HTMLElement>('.hero__portal')?.getBoundingClientRect();
      cx=portal?portal.left+portal.width/2:w*.72;cy=h/2;base=(portal?.width??w*.65)*.085;
      maxRadius=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))+12;
      iris.style.height=h+'px';schedule();
    };
    const observer=new ResizeObserver(measure);observer.observe(hero);observer.observe(next);
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);media.addEventListener('change',measure);
    measure();
    return()=>{cancelAnimationFrame(frame);observer.disconnect();timeline.kill();hide();gate.end=null;delete next.dataset.irisPending;window.removeEventListener('scroll',schedule);window.removeEventListener('resize',measure);media.removeEventListener('change',measure);};
  }, [i18n.resolvedLanguage]);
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
      <main ref={mainRef} inert={loading}>
        <div className="intro-overlap">
          <HeroSection active={videoActive} brandActive={!loading} onVideoReady={ready} />
          <WhyThisCourseSection />
          <div className="intro-iris" aria-hidden="true" style={{display:'none',position:'fixed',left:0,right:0,top:0,zIndex:10,background:'transparent',pointerEvents:'none',overflow:'hidden'}}>
            <div className="intro-iris__fill" style={{position:'absolute',inset:0,background:'#172B36'}} />
            <div className="intro-iris__ring" style={{position:'absolute',transform:'translate(-50%,-50%)',border:'2px solid #DB7053',borderRadius:'50%'}} />
            <span style={{position:'absolute',transform:'translate(-50%, -50%)',fontFamily:'var(--font-pixel)',fontSize:'clamp(28px,4vw,76px)',fontStyle:'normal',fontWeight:400,lineHeight:1,letterSpacing:'-.06em',color:'var(--Color-Accent, #DB7053)',whiteSpace:'nowrap'}}>{i18n.resolvedLanguage==='en'?'WHY THIS COURSE':'ЧОМУ ЦЕЙ КУРС'}</span>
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
