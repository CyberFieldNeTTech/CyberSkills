import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import background1Art from '../assets/curriculum/background1.svg';
import background2Art from '../assets/curriculum/background2.svg';
import background3Art from '../assets/curriculum/background3.svg';
import background4Art from '../assets/curriculum/background4.svg';
import background5Art from '../assets/curriculum/background5.svg';
import background6Art from '../assets/curriculum/background6.svg';
import bookingArt from '../assets/curriculum/booking.svg';
import brArt from '../assets/curriculum/br.svg';
import trArt from '../assets/curriculum/tr.svg';
import blArt from '../assets/curriculum/bl.svg';
import tlArt from '../assets/curriculum/tl.svg';
import accentBrArt from '../assets/curriculum/accentBr.svg';
import accentTrArt from '../assets/curriculum/accentTr.svg';
import accentBlArt from '../assets/curriculum/accentBl.svg';
import accentTlArt from '../assets/curriculum/accentTl.svg';
import HeroDecode from '../components/HeroDecode';
import TextType from '../components/TextType';
import './CourseProgramSection.scss';
const tones=['dark','light','light','dark','light','accent'];
const corners = {tl:tlArt,tr:trArt,bl:blArt,br:brArt} as const;
const accentCorners = {tl:accentTlArt,tr:accentTrArt,bl:accentBlArt,br:accentBrArt} as const;
const backgroundArt=[background1Art,background2Art,background3Art,background4Art,background5Art,background6Art];
const topics=['CYBER BASICS','PERSONAL SECURITY','NETWORK','INFOSEC','DEFENSE','PROJECT'];
const pad=(n:number)=>String(n).padStart(3,'0');
const topicY=[[98,206,314,422,507],[109,194,279,387,495],[144,229,314,399,484],[109,194,302,410,495],[109,217,325,410,495],[144,229,314,399,484]];
const systemBoxes=[[44,58,468,564],[55,35,446,611],[55,58,446,564],[85,58,387,564],[55,58,446,564],[85,58,387,564]];
const cq=(n:number)=>n/556*100+'cqw';

function ModuleCard({index,active}:{index:number;active:boolean}){
  const {t}=useTranslation();
  const [shown,setShown]=useState(false);
  const key='curriculum.modules.'+(index+1);
  const title=t(key+'.title');
  const label='MODULE : '+pad(index+1);
  const view=t('curriculum.view');
  const list=t(key+'.topics',{returnObjects:true}) as string[];
  const systemCode=[1,2,3,5,4,10][index];
  const system=['MODULE : '+pad(systemCode),'TOPIC  : '+topics[index],'LEVEL  : '+['BEGINNER','BEGINNER','FOUNDATION','BASIC','MID','PRACTICE'][index],'STATUS : READY','SYSTEM : '+(index===2?'CONNECTED':'ACTIVE'),'ACCESS : '+(index===3?'VERIFIED':'GRANTED'),'MODE   : '+['LEARNING','PROTECTION','NETWORK','ANALYZE','DEFEND','SIMULATE'][index],'TYPE   : '+['FOUNDATION','PERSONAL','INFRA','INFO','BUSINESS','FINAL'][index],'DATA   : '+['PROTECTED','ENCRYPTED','SECURED','SECURE','SECURE','VERIFIED'][index],'SCAN   : '+(index<3?'COMPLETE':'DONE'),'SECURE : '+(index<3?'ENABLED':'ON'),'CODE   : CFN-'+pad(systemCode)].join('\n');
  return <article className={'module-card module-card--'+(index+1)+' tone-'+tones[index]+(shown?' is-back':'')} data-cursor-theme={tones[index]==='dark'?'dark':'light'} style={{'--system-x':cq(systemBoxes[index][0]),'--system-y':cq(systemBoxes[index][1]),'--system-w':cq(systemBoxes[index][2]),'--system-h':cq(systemBoxes[index][3])} as CSSProperties}>

    <div key={'front-'+index} className="module-card__face module-card__front" hidden={shown} aria-hidden={shown}>
      <div className={"module-card__art-layer art-"+index} aria-hidden="true"><img className="module-card__art" src={backgroundArt[index]} alt=""/></div>
      <span className="module-card__code">{label}</span>
      
      <div className="module-card__copy"><h3><TextType key={title+String(!shown)} text={title} active={active&&!shown} typingSpeed={20} initialDelay={80}/></h3><p className="module-card__description"><TextType key={key+String(!shown)} text={t(key+'.description')} active={active&&!shown} typingSpeed={20} initialDelay={80}/></p></div>
    </div>
    <div key={'back-'+index} className="module-card__face module-card__back" hidden={!shown} aria-hidden={!shown}>
      <span className="module-card__system" aria-hidden="true">{system}</span>
      <div className="module-card__topics">{Array.isArray(list)&&list.map((topic,i)=><div key={i} style={{'--topic-y':cq(topicY[index][i])} as CSSProperties}><span>{shown?<HeroDecode text={'TOPIC : '+pad(i+1)} active delay={i*100+100} step={25} scrambleTime={130} interval={45} highlight={false}/>:('TOPIC : '+pad(i+1))}</span><p><TextType key={topic+String(shown)} text={topic} active={active&&shown} typingSpeed={20} initialDelay={450+i*170}/></p></div>)}</div>
    </div>
    <button type="button" className={'module-card__control'+(shown?' is-return':'')} aria-expanded={shown} aria-label={title+' — '+t(shown?'curriculum.back':'curriculum.view')} onClick={()=>setShown(!shown)} onKeyDown={e=>{if(e.key==='Escape'&&shown)setShown(false)}}>{!shown&&view}</button>
    {(Object.keys(corners) as (keyof typeof corners)[]).map(pos=><img key={pos} className={'module-card__corner corner-'+pos} src={(index===5?accentCorners:corners)[pos]} alt="" aria-hidden="true"/>)}
  </article>
}


const portalSources=['module-01-core-gateway-clean-separated.svg?v=7','module-02-identity-vault.svg?v=9bae3d4b6536','module-03-network-mesh-v3.svg?v=58491367149d'];
const portalBase=import.meta.env.BASE_URL+'portal-3d/';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const p=clamp(v);return p*p*(3-2*p);};
type PortalState={local:number;exit:number;alpha:number;visible:boolean};

export default function CourseProgramSection(){
  const {t}=useTranslation();
  const [index,setIndex]=useState(0);
  const [headingReady,setHeadingReady]=useState(false);
  const [activeMask,setActiveMask]=useState(0);
  const sectionRef=useRef<HTMLElement>(null);
  const sceneRef=useRef<HTMLDivElement>(null);
  const indexRef=useRef(0);
  const reducedPair=useRef(0);
  const repaint=useRef<()=>void>(()=>{});
  useLayoutEffect(()=>{
    const section=sectionRef.current,scene=sceneRef.current;
    if(!section||!scene)return;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const layers=Array.from(scene.querySelectorAll<HTMLDivElement>('.curriculum__journey-layer'));
    const parts=layers.map(layer=>({
      layer,
      fallback:layer.querySelector<HTMLImageElement>('.fallback')!,
      card:layer.querySelector<HTMLDivElement>('[data-role="card"]')!,
      second:layer.querySelector<HTMLDivElement>('[data-role="card2"]')!,
      depth:layer.querySelector<HTMLElement>('[data-role="depth"]')!
    }));
    let sectionStart=0,travel=1,sceneWidth=0,sceneHeight=0,narrow=false,span=0;
    const measure=()=>{
      sectionStart=window.scrollY+section.getBoundingClientRect().top;
      sceneWidth=scene.clientWidth;sceneHeight=scene.clientHeight;
      travel=Math.max(1,section.offsetHeight-sceneHeight);
      narrow=window.innerWidth<=650;
      span=(narrow?parts[0].card.offsetHeight:parts[0].card.offsetWidth)+(narrow?12:32);
    };
    measure();
    const readScroll=()=>clamp((window.scrollY-sectionStart)/travel)*2.78;
    let current=readScroll(),last=0,frame=0,disposed=false,visible=false,interacted=false,mask=-1,heading=false;
    let unmountEngine:(()=>void)|undefined;let loadingEngine=false;
    const timeline=(i:number):PortalState=>{
      if(media.matches)return {local:1,exit:0,alpha:i===reducedPair.current?1:0,visible:i===reducedPair.current};
      const x=current-i,incoming=i===0?1:ease((x+.22)/.22),exit=i===2?0:ease((x-.78)/.22),alpha=incoming*(1-exit);
      return {local:clamp(x/.78),exit,alpha,visible:alpha>.0001};
    };
    const paint=()=>{
      let nextMask=0;
      parts.forEach(({layer,fallback,card,second,depth},i)=>{
        const state=timeline(i),q=state.local,flight=ease(q/.66);
        layer.style.opacity=String(state.alpha);layer.style.visibility=state.visible?'visible':'hidden';layer.style.zIndex=String(i+1);
        const a=ease((q-.24)/.28),b=ease((q-.42)/.28),spreadA=ease((q-.39)/.25),spreadB=ease((q-.52)/.25);
        const cards=[{node:card,enter:a,spread:spreadA,sign:-1,start:.24},{node:second,enter:b,spread:spreadB,sign:1,start:.42}];
        cards.forEach(({node,enter,spread,sign,start},j)=>{
          const scale=Math.exp(Math.log(.12)*(1-enter));
          const offset=sign*(span*.5*spread+state.exit*(narrow?sceneHeight*.38:sceneWidth*.38));
          const alpha=ease((q-start)/.15);
          node.style.transform='translate(-50%,-50%) translate3d('+(narrow?0:offset)+'px,'+(narrow?offset:0)+'px,0) scale('+scale+')';
          node.style.opacity=String(alpha);
          node.inert=!state.visible||state.exit>.05||enter<.98;
          if(state.visible&&alpha>.08)nextMask|=1<<(i*2+j);
        });
        depth.textContent=(flight*100).toFixed(2);
        if(layer.dataset.ready!=='true'){
          fallback.style.opacity=String(1-.93*ease((q-.48)/.25));
          fallback.style.transform='translate(-50%,-50%) scale('+(1+flight*.45)+')';
        }
      });
      const stage=media.matches?reducedPair.current:Math.min(2,Math.floor(current+.11));
      const next=stage*2+(media.matches?0:timeline(stage).local>=.57?1:0);
      if(indexRef.current!==next){indexRef.current=next;setIndex(next);}
      if(mask!==nextMask){mask=nextMask;setActiveMask(nextMask);}
    };
    const restore=()=>{measure();current=readScroll();last=0;paint();};
    repaint.current=paint;
    const onScroll=()=>{if(!interacted)restore();};
    const interaction=()=>{interacted=true;};
    const startEngine=()=>{
      if(disposed||unmountEngine||loadingEngine||media.matches)return;
      loadingEngine=true;
      const url=portalBase+'journey-engine.js';
      void import(/* @vite-ignore */ url).then(module=>{
        if(!disposed&&!unmountEngine&&!media.matches)unmountEngine=module.mountPortalJourney(layers,(i:number)=>{
          const state=timeline(i);
          return {...state,visible:state.visible&&visible};
        });
      }).catch(error=>console.warn('Portal WebGL unavailable; SVG fallback retained',error)).finally(()=>{loadingEngine=false;});
    };
    const mode=()=>{
      scene.classList.toggle('journey-reduced',media.matches);
      if(media.matches){unmountEngine?.();unmountEngine=undefined;parts.forEach(({layer,fallback})=>{delete layer.dataset.ready;fallback.style.display='block';});}
      else if(visible)startEngine();
      restore();
    };
    const tick=(now:number)=>{
      if(disposed)return;
      const top=sectionStart-window.scrollY;
      visible=top<window.innerHeight&&top+travel+sceneHeight>0;
      const nextHeading=visible||top<0;
      if(nextHeading!==heading){heading=nextHeading;setHeadingReady(nextHeading);}
      if(top<window.innerHeight*3&&top+travel+sceneHeight>0)startEngine();
      const target=readScroll(),dt=last?Math.min(50,now-last):16;
      last=now;
      const previous=current;
      current=!interacted||!visible||media.matches?target:current+(target-current)*(1-Math.exp(-dt/180));
      if(Math.abs(target-current)<.00001)current=target;
      if(current!==previous)paint();
      frame=requestAnimationFrame(tick);
    };
    const events=['wheel','touchstart','pointerdown','keydown'] as const;
    events.forEach(event=>window.addEventListener(event,interaction,{passive:true}));
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('pageshow',restore);
    window.addEventListener('resize',restore);
    media.addEventListener('change',mode);
    const observer=new ResizeObserver(restore);observer.observe(section);observer.observe(scene);if(section.parentElement)observer.observe(section.parentElement);
    mode();frame=requestAnimationFrame(tick);
    return ()=>{
      disposed=true;observer.disconnect();cancelAnimationFrame(frame);unmountEngine?.();repaint.current=()=>{};
      events.forEach(event=>window.removeEventListener(event,interaction));
      window.removeEventListener('scroll',onScroll);window.removeEventListener('pageshow',restore);window.removeEventListener('resize',restore);media.removeEventListener('change',mode);
    };
  },[]);
  const go=(direction:number)=>{
    const section=sectionRef.current,scene=sceneRef.current;
    if(!section||!scene)return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      reducedPair.current=(reducedPair.current+direction+3)%3;repaint.current();return;
    }
    const next=(indexRef.current+direction+6)%6,stage=Math.floor(next/2),local=next%2===0?.56:.77;
    const start=window.scrollY+section.getBoundingClientRect().top,travel=Math.max(1,section.offsetHeight-scene.offsetHeight);
    window.scrollTo({top:start+travel*(stage+local*.78)/2.78,behavior:'smooth'});
  };
  return <section ref={sectionRef} id="curriculum" className="curriculum-scroll curriculum-journey" data-cursor-theme="light">
    <div ref={sceneRef} className={'curriculum'+(headingReady?' heading-ready':'')}>
      <header className="curriculum__header"><h2><HeroDecode text={t('curriculum.title').toLocaleLowerCase().replace(/^./u,c=>c.toLocaleUpperCase())} active={headingReady} step={45} scrambleTime={180} interval={55} highlight={false} wordWrap/></h2>
      <div className="curriculum__navigation"><div className="curriculum__pagination"><button type="button" onClick={()=>go(-1)} aria-label={t('curriculum.previous')}>{pad(index+1)}</button><span>/</span><button type="button" onClick={()=>go(1)} aria-label={t('curriculum.next')}>006</button></div><button type="button" className="curriculum__browse" onClick={()=>go(1)}>{t('curriculum.hint')}</button></div></header>
      <div className="curriculum__stage">
        {portalSources.map((source,i)=><div key={i} className="curriculum__journey-layer" data-stage={i} style={{visibility:i===0?'visible':'hidden',opacity:i===0?1:0}}>
          <img className="fallback" data-role="clean-fallback" src={portalBase+source} alt="" draggable={false}/>
          {[0,1].map(j=><div key={j} className="curriculum__pair-card" data-role={j===0?'card':'card2'} inert><ModuleCard index={i*2+j} active={Boolean(activeMask&(1<<(i*2+j)))}/></div>)}
          <span data-role="depth" hidden>00.00</span><div className="curriculum__portal-error" data-role="error" hidden/>
        </div>)}
      </div>
    <span className="curriculum__matrix curriculum__matrix--label" aria-hidden="true">LEARNING    MATRIX</span>
    <span className="curriculum__matrix curriculum__matrix--core" aria-hidden="true">[ CORE /    001–006 ]</span>
    <footer className="curriculum__footer"><span className="curriculum__system curriculum__system--1" aria-hidden="true">COURSE  : CYBER SKILLS</span><span className="curriculum__system curriculum__system--2" aria-hidden="true">MODULES : 006</span><span className="curriculum__system curriculum__system--3" aria-hidden="true">LEVEL   : BEGINNER</span><span className="curriculum__system curriculum__system--4" aria-hidden="true">FORMAT  : ONLINE</span><span className="curriculum__system curriculum__system--5" aria-hidden="true">ACCESS  : ENABLED</span><span className="curriculum__system curriculum__system--6" aria-hidden="true">STATUS  : READY</span><button className="curriculum__booking booking-cta" type="button" aria-disabled="true" title={t('bookingHint')}><img className="booking-cta__icon" src={bookingArt} alt="" width="48" height="48"/><span className="booking-cta__label">{t('booking')}</span></button></footer>
    </div>
  </section>
}
