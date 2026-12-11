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
  // Three.js perspective projection on the existing DOM surfaces. No extra canvas,
  // no DOM reparenting, and only one active transition owns the shared section.
  useLayoutEffect(() => {
    const main=mainRef.current;
    const intro=main?.querySelector<HTMLElement>('.intro-overlap');
    const hero=intro?.querySelector<HTMLElement>('.hero');
    const why=intro?.querySelector<HTMLElement>('.why-course');
    const benefits=main?.querySelector<HTMLElement>('.course-benefits');
    if(!main||!intro||!hero||!why||!benefits)return;
    const media=window.matchMedia('(min-width:1001px) and (prefers-reduced-motion:no-preference)');
    const nodes=[hero,why,benefits];
    let disposed=false,frame=0,lastY=-1,active=-1;
    let stops=[0,0],ranges=[1,1],heights=[1,1,1],sticky=false;
    let project:((p:number,gap:number)=>{oldScale:number;newScale:number})|undefined;
    const smooth=(v:number)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
    const clear=()=>{
      if(active<0)return;
      nodes.forEach(node=>{
        for(const prop of ['transform','transform-origin','opacity','visibility','will-change','pointer-events','z-index'])node.style.removeProperty(prop);
        delete node.dataset.cameraTransition;
      });
      intro.style.removeProperty('z-index');
      main.classList.remove('camera-flight');
      active=-1;
    };
    const update=()=>{
      frame=0;
      const y=window.scrollY;
      if(!media.matches||!project){clear();return;}
      if(y===lastY)return;lastY=y;
      const i=stops.findIndex((end,j)=>y>end-ranges[j]&&y<end);
      if(i<0){clear();return;}
      if(i!==active){clear();active=i;}
      const p=Math.max(0,Math.min(1,(y-stops[i]+ranges[i])/ranges[i]));
      const e=smooth(p),out=nodes[i],incoming=nodes[i+1];
      const {oldScale}=project(smooth(Math.min(1,p/.52)),i===0?.45:.60);
      const {newScale}=project(smooth(Math.max(0,(p-.45)/.55)),i===0? .65 : .95);
      const oldShift=i===0&&sticky?0:ranges[i]*p;
      const newShift=-ranges[i]*(1-p)+(window.innerHeight-heights[i+1])*.5*(1-e);
      // Opaque sequential handoff: the outgoing text is gone before incoming text appears.
      const outAlpha=1-smooth((p-.28)/.18);
      const inAlpha=smooth((p-.46)/.20);
      main.classList.add('camera-flight');
      out.style.transformOrigin=i===0?'50% 50%':'50% 75%';
      const pixel=(n:number)=>Math.round(n*devicePixelRatio)/devicePixelRatio;
      out.style.transform=outAlpha===0?'none':'translate3d(0,'+pixel(oldShift)+'px,0) scale('+oldScale.toFixed(4)+')';
      incoming.style.transformOrigin='50% 50%';
      incoming.style.transform='translate3d(0,'+pixel(newShift)+'px,0) scale('+newScale.toFixed(4)+')';
      out.style.opacity=String(outAlpha);incoming.style.opacity=String(inAlpha);
      out.style.visibility=outAlpha===0?'hidden':'visible';
      incoming.style.visibility=inAlpha===0?'hidden':'visible';
      out.style.pointerEvents='none';incoming.style.pointerEvents='none';
      out.style.willChange=outAlpha===0?'auto':'transform,opacity';incoming.style.willChange='transform,opacity';
      out.style.zIndex='3';incoming.style.zIndex='2';
      incoming.dataset.cameraTransition='approaching';
      if(i===1){hero.style.visibility='hidden';intro.style.zIndex='3';}
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const measure=()=>{
      const top=window.scrollY+main.getBoundingClientRect().top;
      heights=nodes.map(node=>node.offsetHeight);
      stops=[top+intro.offsetTop+why.offsetTop,top+benefits.offsetTop];
      ranges=[Math.max(1,Math.min(window.innerHeight,heights[0])),Math.max(1,Math.min(window.innerHeight*.92,heights[1]*.82))];
      sticky=getComputedStyle(hero).position==='sticky';
      benefits.style.setProperty('--sector-grid-offset',-heights[1]+'px');
      lastY=-1;schedule();
    };
    // Same pinned Three.js version/import map already used by the portal engine.
    const threeSpecifier='three';
    void import(/* @vite-ignore */ threeSpecifier).then(T=>{
      if(disposed)return;
      const camera=new T.PerspectiveCamera(42,1,.01,100);
      const center=new T.Vector3(),edge=new T.Vector3();
      const f=1/Math.tan(42*Math.PI/360);
      project=(p,gap)=>{
        camera.position.set(0,0,1-gap*p);camera.updateMatrixWorld();
        const scaleAt=(z:number)=>{
          const distance=camera.position.z-z;
          if(distance<=.06)return 2.85;
          center.set(0,0,z).project(camera);
          edge.set(1,0,z).project(camera);
          return Math.min(2.85,Math.abs(edge.x-center.x)/f);
        };
        return {oldScale:scaleAt(0),newScale:scaleAt(-gap)};
      };
      lastY=-1;schedule();
    }).catch(error=>console.warn('Section camera unavailable; native scrolling retained',error));
    const observer=new ResizeObserver(measure);
    observer.observe(main);observer.observe(intro);nodes.forEach(node=>observer.observe(node));
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',measure);
    media.addEventListener('change',measure);
    measure();
    return()=>{
      disposed=true;cancelAnimationFrame(frame);observer.disconnect();clear();
      benefits.style.removeProperty('--sector-grid-offset');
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
