import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import mobileBackground1Art from '../assets/curriculum/mobile-background1.png';
import background1Art from '../assets/curriculum/background1.svg';
import background2Art from '../assets/curriculum/background2.svg';
import background3Art from '../assets/curriculum/background3.svg';
import background4Art from '../assets/curriculum/background4.svg';
import background5Art from '../assets/curriculum/background5.svg';
import background6Art from '../assets/curriculum/background6.svg';
import TechnicalRows from '../components/TechnicalRows';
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

// Preserve the translated copy; choose three whole-word lines with the shortest maximum measure.
function threeLines(text:string){
  const words=text.trim().split(/\s+/);
  if(words.length<3)return text;
  let best:string[]=[],score=Infinity;
  for(let i=1;i<words.length-1;i++)for(let j=i+1;j<words.length;j++){
    const lines=[words.slice(0,i),words.slice(i,j),words.slice(j)].map(line=>line.join(' '));
    const lengths=lines.map(line=>Array.from(line).length);
    const cost=Math.max(...lengths)*10000-lengths[0]*100-lengths[1];
    if(cost<score){score=cost;best=lines;}
  }
  return best.join('\n');
}

function ModuleCard({index,active,mobile,onReading}:{index:number;active:boolean;mobile:boolean;onReading:(reading:boolean)=>void}){
  const {t}=useTranslation();
  const [shown,setShown]=useState(false);
  const key='curriculum.modules.'+(index+1);
  const title=t(key+'.title');
  const description=t(key+'.description');
  const mobileDescription=t(key+'.mobileDescription',{defaultValue:threeLines(description)});
  const descriptionChars=Math.max(...mobileDescription.split('\n').map(line=>Array.from(line).length));
  const toggle=()=>{setShown(!shown);if(mobile)onReading(!shown);};
  const label='MODULE : '+pad(index+1);
  const view=t('curriculum.view');
  const list=t(key+'.topics',{returnObjects:true}) as string[];
  const systemCode=[1,2,3,5,4,10][index];
  const system=['MODULE : '+pad(systemCode),'TOPIC  : '+topics[index],'LEVEL  : '+['BEGINNER','BEGINNER','FOUNDATION','BASIC','MID','PRACTICE'][index],'STATUS : READY','SYSTEM : '+(index===2?'CONNECTED':'ACTIVE'),'ACCESS : '+(index===3?'VERIFIED':'GRANTED'),'MODE   : '+['LEARNING','PROTECTION','NETWORK','ANALYZE','DEFEND','SIMULATE'][index],'TYPE   : '+['FOUNDATION','PERSONAL','INFRA','INFO','BUSINESS','FINAL'][index],'DATA   : '+['PROTECTED','ENCRYPTED','SECURED','SECURE','SECURE','VERIFIED'][index],'SCAN   : '+(index<3?'COMPLETE':'DONE'),'SECURE : '+(index<3?'ENABLED':'ON'),'CODE   : CFN-'+pad(systemCode)].join('\n');
  return <article className={'module-card module-card--'+(index+1)+' tone-'+tones[index]+(shown?' is-back':'')} data-cursor-theme={tones[index]==='dark'?'dark':'light'} style={{'--system-x':cq(systemBoxes[index][0]),'--system-y':cq(systemBoxes[index][1]),'--system-w':cq(systemBoxes[index][2]),'--system-h':cq(systemBoxes[index][3]),'--description-chars':descriptionChars} as CSSProperties}>

    <div key={'front-'+index} className="module-card__face module-card__front" hidden={shown} aria-hidden={shown}>
      <div className={"module-card__art-layer art-"+index} aria-hidden="true"><img className="module-card__art" src={mobile&&index===0?mobileBackground1Art:backgroundArt[index]} alt=""/></div>
      <span className="module-card__code">{label}</span>
      
      <div className="module-card__copy"><h3><TextType key={title+String(!shown)} text={title} active={active&&!shown} typingSpeed={20} initialDelay={0} initialVisible={Math.min(5,title.length)}/></h3><p className="module-card__description"><TextType key={key+String(!shown)} text={mobile ? mobileDescription : description} active={active&&!shown} typingSpeed={20} initialDelay={0} initialVisible={8}/></p></div>
    </div>
    <div key={'back-'+index} className="module-card__face module-card__back" hidden={!shown} aria-hidden={!shown}>
      <span className="module-card__system" aria-hidden="true">{system}</span>
      <div className="module-card__topics">{Array.isArray(list)&&list.map((topic,i)=><div key={i} style={{'--topic-y':cq(topicY[index][i])} as CSSProperties}><span>{shown?<HeroDecode text={'TOPIC : '+pad(i+1)} active delay={i*100+100} step={25} scrambleTime={130} interval={45} highlight={false}/>:('TOPIC : '+pad(i+1))}</span><p><TextType key={topic+String(shown)} text={topic} active={active&&shown} typingSpeed={20} initialDelay={450+i*170}/></p></div>)}</div>
    </div>
    <button type="button" className={'module-card__control'+(shown?' is-return':'')} aria-expanded={shown} aria-label={title+' — '+t(shown?'curriculum.back':'curriculum.view')} onClick={toggle} onKeyDown={e=>{if(e.key==='Escape'&&shown)toggle()}}>{!shown&&view}</button>
    {(Object.keys(corners) as (keyof typeof corners)[]).map(pos=><img key={pos} className={'module-card__corner corner-'+pos} src={(index===5?accentCorners:corners)[pos]} alt="" aria-hidden="true"/>)}
  </article>
}


const portalSources=['module-01-core-gateway-clean-separated.svg?v=dc61e82a','module-02-identity-vault.svg?v=70d37f2c','module-03-network-mesh-v3.svg?v=e8d74999'];
const portalBase=import.meta.env.BASE_URL+'portal-3d/';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const p=clamp(v);return p*p*(3-2*p);};
type PortalState={global?:number;mobile?:boolean;local:number;exit:number;entry:number;alpha:number;visible:boolean};

export default function CourseProgramSection({assemblyActive=true,onBook}:{assemblyActive?:boolean;onBook:()=>void}){
  const {i18n,t}=useTranslation();
  const [headingReady,setHeadingReady]=useState(false);
  const [mobile,setMobile]=useState(()=>window.matchMedia('(max-width:650px)').matches);
  const [reading,setReading]=useState(false);
  useLayoutEffect(()=>{
    const query=window.matchMedia('(max-width:650px)');
    const change=()=>{setMobile(query.matches);setReading(false);};
    query.addEventListener('change',change);
    return ()=>query.removeEventListener('change',change);
  },[]);
  useLayoutEffect(()=>{
    const scene=sceneRef.current,shell=sectionRef.current?.parentElement;
    if(!scene||!shell)return;
    const sync=()=>shell.style.setProperty('--curriculum-reading-scroll',scene.scrollTop+'px');
    shell.classList.toggle('curriculum-reading',mobile&&reading);
    scene.scrollTop=0;sync();
    scene.addEventListener('scroll',sync,{passive:true});
    return ()=>{scene.removeEventListener('scroll',sync);shell.classList.remove('curriculum-reading');shell.style.removeProperty('--curriculum-reading-scroll');};
  },[reading,mobile]);
  const [activeMask,setActiveMask]=useState(0);
  const [finalReady,setFinalReady]=useState(false);
  const [showScrollUp,setShowScrollUp]=useState(false);
  const scrollHint=showScrollUp?'Scroll Up':'Scroll Down';
  const scrollHintHasChanged=useRef(false);
  const finalCopy=i18n.resolvedLanguage==='en'?['Hackers',' aren’t just in movies. They’re all around us. ','You can stop them. ','We’ll give you the tools, practice, and confidence at every step.']:['Хакери',' — не у фільмах, вони поруч. ','Саме ти можеш їх зупинити. ','Ми дамо інструменти, практику і впевненість у кожному кроці.'];
  const sectionRef=useRef<HTMLElement>(null);
  const sceneRef=useRef<HTMLDivElement>(null);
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
    let sectionStart=0,travel=1,sceneWidth=0,sceneHeight=0,narrow=false,span=0,cardWidth=0,cardHeight=0;
    const measure=()=>{
      sectionStart=window.scrollY+section.getBoundingClientRect().top;
      sceneWidth=scene.clientWidth;sceneHeight=scene.clientHeight;
      travel=Math.max(1,section.offsetHeight-sceneHeight);
      narrow=window.innerWidth<=650;
      cardWidth=parseFloat(getComputedStyle(parts[0].card).width);cardHeight=parseFloat(getComputedStyle(parts[0].card).height);
      span=(narrow?cardHeight:cardWidth)+(narrow?12:32);
    };
    measure();
    const readScroll=()=>clamp((window.scrollY-sectionStart)/travel)*3.35;
    let current=readScroll(),last=0,frame=0,disposed=false,visible=false,interacted=false,mask=0,heading=false;
    let finaleStarted=false,atFinale=false,scrollUp=false,returning=false;
    let directionAnchor=current;
    const syncScrollHint=()=>{
      const next=atFinale||returning;
      if(next!==scrollUp){
        scrollUp=next;
        scrollHintHasChanged.current=true;
        setShowScrollUp(next);
      }
    };
    const finale=scene.querySelector<HTMLElement>('.curriculum__final')!;
    let unmountEngine:((()=>void)&{wake:()=>void})|undefined;let loadingEngine=false,engineFailed=false;
    const mobileCycle=()=>Math.min(5,Math.floor(current*2));
    const timeline=(i:number):PortalState=>{
      if(narrow){
        const cycle=mobileCycle(),stage=Math.floor(cycle/2),x=clamp(current*2-cycle);
        const show=current<3&&i===stage;
        if(media.matches)return {local:1,entry:1,exit:0,alpha:show?1:0,visible:show,mobile:true,global:stage+x};
        const entry=cycle===0?1:ease(x/.12),exit=ease((x-.78)/.22);
        return {local:clamp(x/.78),entry,exit,alpha:show?1-exit:0,visible:show,mobile:true,global:stage+x};
      }
      if(media.matches){const stage=Math.min(2,Math.floor(current+.11)),show=current<3;return {local:1,exit:0,entry:1,alpha:i===stage&&show?1:0,visible:i===stage&&show};}
      const x=current-i,entry=i===0?1:ease((x+.34)/.34),exit=ease((x-.78)/.22),alpha=1-exit;
      return {local:clamp(x/.78),exit,entry,alpha,visible:(i===0||x>-.34)&&alpha>.0001};
    };
    const paint=()=>{
      let nextMask=mask;
      const finalAlpha=media.matches?Number(current>=3):ease((current-2.94)/.12);
      finale.style.opacity=String(finalAlpha);
      finale.style.visibility=finalAlpha>0?'visible':'hidden';
      atFinale=finalAlpha>.08;
      syncScrollHint();
      if(atFinale&&!finaleStarted){finaleStarted=true;setFinalReady(true);}
      parts.forEach(({layer,fallback,card,second,depth},i)=>{
        const state=timeline(i),q=state.local,flight=ease(q/.66);
        const layerAlpha=String(state.alpha);if(layer.style.opacity!==layerAlpha)layer.style.opacity=layerAlpha;
        const layerVisibility=state.visible?'visible':'hidden';if(layer.style.visibility!==layerVisibility)layer.style.visibility=layerVisibility;
        const order=String(3-i);if(layer.style.zIndex!==order)layer.style.zIndex=order;
        const a=ease((q-.24)/.28),b=ease((q-.42)/.28),spreadA=ease((q-.39)/.25),spreadB=ease((q-.52)/.25);
        const cards=[{node:card,enter:a,spread:spreadA,sign:-1,start:.24},{node:second,enter:b,spread:spreadB,sign:1,start:.42}];
        cards.forEach(({node,enter,spread,sign,start},j)=>{
          if(narrow){enter=media.matches?1:a;spread=enter;start=.24;}
          const scale=enter>=.9999?1:Math.exp(Math.log(.12)*(1-enter));
          const offset=sign*(span*.5*spread+state.exit*(narrow?sceneHeight*.38:sceneWidth*.38));
          const selected=!narrow||mobileCycle()===i*2+j;
          const alpha=narrow?(selected?(media.matches?1:ease((q-start)/.15)):0):ease((q-start)/.15);
          const snap=(v:number)=>Math.round(v*devicePixelRatio)/devicePixelRatio;
          const x=snap((sceneWidth-cardWidth)/2+(narrow?0:offset));
          const y=snap(narrow?130:(sceneHeight-cardHeight)/2);
          const resting=scale===1&&spread>=.9999&&(narrow||state.exit===0);
          // Fully revealed cards use ordinary layout, not a resampled GPU scale layer.
          const left=(resting?x:0)+'px',top=(resting?y:0)+'px';
          const transform=resting?'none':'translate3d('+x+'px,'+y+'px,0) scale('+scale+')';
          if(node.style.left!==left)node.style.left=left;
          if(node.style.top!==top)node.style.top=top;
          if(node.style.transform!==transform)node.style.transform=transform;
          const hint=resting?'auto':'transform';
          if(node.style.willChange!==hint)node.style.willChange=hint;
          if(narrow)node.style.visibility=alpha>.001?'visible':'hidden';else node.style.visibility='';
          const opacity=String(alpha);if(node.style.opacity!==opacity)node.style.opacity=opacity;
          const inert=!state.visible||state.exit>.05||enter<.98||alpha<.98;if(node.inert!==inert)node.inert=inert;
          // One-shot typing: never reset printed characters during reverse scroll or small scroll fluctuations.
          if(selected&&state.visible&&q>=start-.07)nextMask|=1<<(i*2+j);
        });
        depth.textContent=(flight*100).toFixed(2);
        if(layer.dataset.ready!=='true'){
          fallback.style.opacity=String(state.entry*(1-.93*ease((q-.48)/.25))*(1-state.exit));
          fallback.style.transform='translate(-50%,-50%) scale('+(Math.max(.15,state.entry)*(1+flight*.45+state.exit*2))+')';
        }
      });
      if(mask!==nextMask){mask=nextMask;setActiveMask(nextMask);}
    };
    const restore=()=>{measure();current=readScroll();directionAnchor=current;last=0;paint();schedule();};
    const onScroll=()=>{
      const target=readScroll();
      // Use native scroll direction, not the lagging portal animation. A small dead zone avoids flicker.
      const threshold=8/travel*3.35;
      if(target===0||(!returning&&directionAnchor-target>=threshold)||(returning&&target-directionAnchor>=threshold)){
        returning=target!==0&&!returning;
        directionAnchor=target;
        syncScrollHint();
      }else{
        directionAnchor=returning?Math.min(directionAnchor,target):Math.max(directionAnchor,target);
      }
      if(!interacted){current=target;last=0;paint();}
      schedule();
    };
    const interaction=()=>{interacted=true;};
    const startEngine=()=>{
      if(disposed||unmountEngine||loadingEngine||engineFailed||media.matches)return;
      loadingEngine=true;
      void import('../portal-3d/journey-engine.js').then(module=>{
        if(!disposed&&!unmountEngine&&!media.matches)unmountEngine=module.mountPortalJourney(layers,(i:number)=>{
          const state=timeline(i);
          return {...state,global:narrow?state.global:current,visible:visible};
        });
      }).catch(error=>{engineFailed=true;if(!disposed)console.warn('Portal WebGL unavailable; SVG fallback retained',error);}).finally(()=>{loadingEngine=false;});
    };
    const mode=()=>{
      scene.classList.toggle('journey-reduced',media.matches);
      if(media.matches){unmountEngine?.();unmountEngine=undefined;parts.forEach(({layer,fallback})=>{delete layer.dataset.ready;fallback.style.display='block';});}
      else if(visible)startEngine();
      restore();
    };
    const tick=(now:number)=>{
      frame=0;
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
      unmountEngine?.wake();
      if(visible&&current!==target)frame=requestAnimationFrame(tick);
      else last=0;
    };
    const schedule=()=>{if(!disposed&&!frame)frame=requestAnimationFrame(tick);};
    const events=['wheel','touchstart','pointerdown','keydown'] as const;
    events.forEach(event=>window.addEventListener(event,interaction,{passive:true}));
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('pageshow',restore);
    window.addEventListener('resize',restore);
    media.addEventListener('change',mode);
    const observer=new ResizeObserver(restore);observer.observe(section);observer.observe(scene);if(section.parentElement)observer.observe(section.parentElement);
    mode();schedule();
    return ()=>{
      disposed=true;observer.disconnect();cancelAnimationFrame(frame);unmountEngine?.();
      events.forEach(event=>window.removeEventListener(event,interaction));
      window.removeEventListener('scroll',onScroll);window.removeEventListener('pageshow',restore);window.removeEventListener('resize',restore);media.removeEventListener('change',mode);
    };
  },[]);
  return <section ref={sectionRef} id="curriculum" className="curriculum-scroll curriculum-journey" data-cursor-theme="light">
    <div ref={sceneRef} className={'curriculum'+(headingReady?' heading-ready':'')+(mobile&&reading?' is-reading':'')}>
      <header className="curriculum__header"><h2><span>005//</span><span>{i18n.resolvedLanguage==='en'?'Program':'Програма'}</span></h2></header>
      {[
        ['SKILL ARCHITECTURE','[ CF-NET / LEARNING ]'],
        ['MODULES : 006','GATEWAYS : 003'],
        ['LEARNING   SEQUENCE','','STAGE :   01–03','MODULE :  01–06','MODE :    PROGRESSIVE'],
        ['CORE','CONNECTION','','SIGNAL :','STABLE','','LINK :','ESTABLISHED'],
        ['ACCESS','PROTOCOL','','MODE :','SEQUENTIAL','','STATUS :','ENABLED'],
        ['SYSTEM','TOPOLOGY','','NODES :','006','','LAYERS :','003','','TYPE :','MODULAR'],
        ['TRANSFER','PROTOCOL','','CHANNEL :','SECURE','','STATUS :','READY'],
        ['KNOWLEDGE TRANSFER','','PATH : INITIALIZED','SYSTEM : ACTIVE']
      ].map((lines,i)=><div key={i} className={'curriculum__hud curriculum__hud--'+i}>{i===7&&<span className="scroll-down-hint scroll-down-hint--curriculum"><TextType key={scrollHint} text={scrollHint} active={assemblyActive&&headingReady} initialDelay={1600} initialVisible={scrollHintHasChanged.current?scrollHint.length:0} typingSpeed={25}/></span>}<TechnicalRows lines={lines} active={assemblyActive&&headingReady} diagnostic profileStatuses scramble={i%2===0} delay={[.15,.42,1.3,1.65,1.9,.55,.95,1.35][i]}/></div>)}
      <div className="curriculum__stage">
        {portalSources.map((source,i)=><div key={i} className="curriculum__journey-layer" data-stage={i} style={{visibility:i===0?'visible':'hidden',opacity:i===0?1:0}}>
          <img className="fallback" data-role="clean-fallback" src={portalBase+source} alt="" draggable={false}/>
          {[0,1].map(j=><div key={j} className="curriculum__pair-card" data-role={j===0?'card':'card2'} inert><ModuleCard index={i*2+j} active={Boolean(activeMask&(1<<(i*2+j)))} mobile={mobile} onReading={setReading}/></div>)}
          <span data-role="depth" hidden>00.00</span><div className="curriculum__portal-error" data-role="error" hidden/>
        </div>)}
      </div>
      <div className="curriculum__final" style={{opacity:0,visibility:'hidden'}}><p className="curriculum__final-copy">{finalCopy.map((part,i)=><span key={i} className={i===0||i===2?'curriculum__final-accent':undefined}><TextType text={part} active={finalReady} typingSpeed={20} initialDelay={Math.max(0,finalCopy.slice(0,i).reduce((n,s)=>n+Array.from(s).length*20,0))}/></span>)}</p><button className="curriculum__final-booking booking-cta" type="button" disabled={!finalReady} onClick={onBook} aria-label={t('booking')} style={{'--booking-delay':(finalCopy.reduce((n,s)=>n+Array.from(s).length*20,0)+300)+'ms'} as CSSProperties} data-ready={finalReady}><img className="booking-cta__icon" src={bookingArt} alt="" width="48" height="48"/><span className="booking-cta__label">{t('booking')}</span></button></div>
    </div>
  </section>
}
