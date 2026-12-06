import { useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useTranslation } from 'react-i18next';
import HeroDecode from '../components/HeroDecode';
import ModuleIcon from '../components/ModuleIcon';
import TextType from '../components/TextType';
import { ButtonPlus } from '../components/PlusIcons';
import './CourseProgramSection.scss';

const tones=['dark','light','light','dark','light','accent'];
const corners = {tl:'M0 2H30M2 4V30',tr:'M0 2H30M28 4V30',bl:'M2 0V26M0 28H30',br:'M28 0V26M0 28H30'} as const;
const topics=['CYBER BASICS','PERSONAL SECURITY','NETWORK','ATTACKS','DEFENSE','PROJECT'];
const pad=(n:number)=>String(n).padStart(3,'0');
const topicY=[[98,206,314,422,507],[109,194,279,387,495],[144,229,314,399,484],[109,194,302,410,495],[109,217,325,410,495],[144,229,314,399,484]];
const systemBoxes=[[44,58,468,564],[55,35,446,611],[55,58,446,564],[85,58,387,564],[55,58,446,564],[85,58,387,564]];
const cq=(n:number)=>n/556*100+'cqw';

function ModuleCard({index}:{index:number}){
  const {t}=useTranslation();
  const [back,setBack]=useState(false);
  const [shown,setShown]=useState(false);
  const [transition,setTransition]=useState(0);
  const cardRef=useRef<HTMLElement>(null);
  const [active,setActive]=useState(false);
  const [inViewport,setInViewport]=useState(false);
  const [preview,setPreview]=useState(false);
  useEffect(()=>{
    const card=cardRef.current;if(!card)return;
    const start=()=>setPreview(true);
    const end=()=>{setActive(true);setPreview(false);};
    const cancel=()=>setPreview(false);
    card.addEventListener('curriculum-preview',start);
    card.addEventListener('curriculum-preview-end',end);
    card.addEventListener('curriculum-preview-cancel',cancel);
    return()=>{card.removeEventListener('curriculum-preview',start);card.removeEventListener('curriculum-preview-end',end);card.removeEventListener('curriculum-preview-cancel',cancel);};
  },[]);
  useEffect(()=>{
    const card=cardRef.current;if(!card)return;
    const track=card.closest('.curriculum__track');
    const section=card.closest('.curriculum');
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches){setActive(true);setInViewport(true);return;}
    let eligible=false;
    const activate=()=>{if(eligible)setActive(true);};
    const observer=new IntersectionObserver(([entry])=>{
      setInViewport(entry.isIntersecting&&entry.intersectionRatio>0);
      eligible=entry.isIntersecting&&entry.intersectionRatio>=.12;
      if(eligible)activate();
      if(!eligible){
        const r=card.getBoundingClientRect(),t=track?.getBoundingClientRect(),b=section?.getBoundingClientRect();
        if((t&&(r.right<=t.left+1||r.left>=t.right-1))||(b&&b.top>=window.innerHeight+24))setActive(false);
      }
    },{threshold:[0,.12]});
    section?.addEventListener('curriculum-scroll-idle',activate);
    observer.observe(card);
    return()=>{observer.disconnect();section?.removeEventListener('curriculum-scroll-idle',activate);};
  },[]);
  const [grid,setGrid]=useState({columns:10,rows:12,size:60});
  useEffect(()=>{const node=cardRef.current;if(!node)return;const measure=()=>{const w=node.clientWidth,h=node.clientHeight;const columns=Math.max(1,Math.ceil(w/60));setGrid({columns,rows:Math.max(1,Math.ceil(h/(w/columns))),size:w/columns});};measure();const observer=new ResizeObserver(measure);observer.observe(node);return()=>observer.disconnect();},[]);
  const target=useRef(false);
  const timers=useRef<number[]>([]);
  const clear=()=>{timers.current.forEach(window.clearTimeout);timers.current=[];};
  useEffect(()=>()=>{timers.current.forEach(window.clearTimeout);},[]);
  const change=(next:boolean)=>{
    if(target.current===next||transition!==0)return;
    target.current=next;
    clear();setBack(next);
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setShown(next);setTransition(0);return;}
    setTransition(n=>n===0?1:n+1);
    timers.current.push(window.setTimeout(()=>setShown(next),330),window.setTimeout(()=>setTransition(0),650));
  };
  const key='curriculum.modules.'+(index+1);
  const title=t(key+'.title');
  const label='MODULE : '+pad(index+1);
  const view=t('curriculum.view');
  const frontActive=(active||preview)&&!shown&&transition===0;
  const list=t(key+'.topics',{returnObjects:true}) as string[];
  const system=['MODULE : '+pad(index+1),'TOPIC  : '+topics[index],'LEVEL  : '+['BEGINNER','BEGINNER','FOUNDATION','BASIC','MID','PRACTICE'][index],'STATUS : READY','SYSTEM : '+(index===2?'CONNECTED':'ACTIVE'),'ACCESS : '+(index===3?'VERIFIED':'GRANTED'),'MODE   : '+['LEARNING','PROTECTION','NETWORK','ANALYZE','DEFEND','SIMULATE'][index],'TYPE   : '+['FOUNDATION','PERSONAL','INFRA','INFO','BUSINESS','FINAL'][index],'DATA   : '+['PROTECTED','ENCRYPTED','SECURED','SECURE','SECURE','VERIFIED'][index],'SCAN   : '+(index<3?'COMPLETE':'DONE'),'SECURE : '+(index<3?'ENABLED':'ON'),'CODE   : CFN-'+pad(index+1)].join('\n');
  return <article ref={cardRef} className={'module-card tone-'+tones[index]+(shown?' is-back':'')+(inViewport?' is-in-view':'')} data-cursor-theme={tones[index]==='dark'?'dark':'light'} style={{'--system-x':cq(systemBoxes[index][0]),'--system-y':cq(systemBoxes[index][1]),'--system-w':cq(systemBoxes[index][2]),'--system-h':cq(systemBoxes[index][3])} as CSSProperties}>

    <div className="module-card__face module-card__front" hidden={shown} aria-hidden={shown}>
      <div className="module-card__art"><ModuleIcon index={index}/></div>
      <span className="module-card__code"><HeroDecode text={label} active={frontActive} delay={0} step={Math.floor(300/Math.max(1,label.length-1))} scrambleTime={200} interval={40} highlight={false} noiseColor="inherit"/></span>
      
      <div className="module-card__copy"><h3><TextType text={title} active={frontActive} typingSpeed={20} initialDelay={0}/></h3><p><TextType text={t(key+'.description')} active={frontActive} typingSpeed={20} initialDelay={100}/></p></div>
    </div>
    <div className="module-card__face module-card__back" hidden={!shown} aria-hidden={!shown}>
      <span className="module-card__system" aria-hidden="true">{system}</span>
      <div className="module-card__topics">{Array.isArray(list)&&list.map((topic,i)=><div key={i} style={{'--topic-y':cq(topicY[index][i])} as CSSProperties}><span>TOPIC : {pad(i+1)}</span><p>{topic}</p></div>)}</div>
    </div>
    <button type="button" className={'module-card__control'+(shown?' is-return':'')+(transition?' is-transitioning':'')} aria-expanded={back} aria-label={title+' — '+t(back?'curriculum.back':'curriculum.view')} onClick={()=>change(!target.current)} onKeyDown={e=>{if(e.key==='Escape')change(false)}} aria-disabled={transition!==0}>{!shown&&<HeroDecode text={view} active={frontActive} delay={0} step={Math.floor(300/Math.max(1,view.length-1))} scrambleTime={200} interval={40} highlight={false} noiseColor="inherit"/>}</button>
    {transition!==0&&<div key={transition} className="module-card__pixels" aria-hidden="true" style={{'--columns':grid.columns,'--rows':grid.rows,'--pixel-size':grid.size+'px'} as CSSProperties}>{Array.from({length:grid.columns*grid.rows},(_,i)=>{const count=grid.columns*grid.rows;const rank=(i*137%count);const cover=rank/Math.max(1,count-1)*250;const reveal=350+((i*73+19)%count)/Math.max(1,count-1)*250;return <i key={i} style={{'--cover':cover+'ms','--reveal':reveal+'ms'} as CSSProperties}/>;})}</div>}
    {(Object.keys(corners) as (keyof typeof corners)[]).map(pos=><svg key={pos} className={'module-card__corner corner-'+pos} viewBox="0 0 30 30" fill="none" aria-hidden="true"><path d={corners[pos]} stroke="#DB7053" strokeWidth="4" strokeLinecap="butt"/></svg>)}
  </article>
}

/** Temporary inert copies preserve the live cards, their state and native scroll layout. */
function conveyor(node:HTMLDivElement,items:HTMLElement[],left:number,direction:number,finish:()=>void){
  const bounds=node.getBoundingClientRect();
  const section=node.closest<HTMLElement>('.curriculum')!;
  const gap=parseFloat(getComputedStyle(node).columnGap)||0;
  const start=node.scrollLeft;
  const layer=document.createElement('div');
  layer.className='curriculum-motion';
  layer.setAttribute('aria-hidden','true');
  layer.inert=true;
  // Anchor the transition to the section, not the viewport. It scrolls natively.
  const sectionBounds=section.getBoundingClientRect();
  Object.assign(layer.style,{left:(bounds.left-sectionBounds.left)+'px',top:(bounds.top-sectionBounds.top)+'px',width:bounds.width+'px',height:bounds.height+'px'});
  section.append(layer);
  const oldVisibility=node.style.visibility;
  const panels: {el:HTMLElement; from:number; to:number; kind:'leave'|'move'|'enter'; paths:SVGPathElement[]; source:HTMLElement; distance:number; syncText:()=>void}[]=[];
  const inView=(x:number,w:number)=>x+w>1&&x<bounds.width-1;
  items.forEach(item=>{
    const source=item.querySelector<HTMLElement>('.module-card');if(!source)return;
    const w=item.offsetWidth,offset=item.offsetLeft-items[0].offsetLeft;
    const from=offset-start,to=offset-left;
    const was=inView(from,w),will=inView(to,w);
    if(!was&&!will)return;
    const kind=was&&will?'move':was?'leave':'enter';
    const el=source.cloneNode(true) as HTMLElement;
    el.style.width=w+'px';el.style.height=source.offsetHeight+'px';
    el.style.left=(was?from:to)+'px';
    el.style.zIndex=kind==='move'?'3':kind==='enter'?'2':'1';
    el.querySelectorAll('button').forEach(b=>b.tabIndex=-1);
    const paths=Array.from(el.querySelectorAll<SVGPathElement>('.module-card__corner path'));
    // Keep cloned text nodes stable. Copy only glyph state, not the DOM tree.
    const sourceChars=source.querySelectorAll<HTMLElement>('.text-type__char');
    const sourceDecoders=source.querySelectorAll<HTMLElement>('.hero-decode');
    const pairs=Array.from(el.querySelectorAll<HTMLElement>('.text-type__char')).map((target,i)=>({target,original:sourceChars[i]}));
    const decoderPairs=Array.from(el.querySelectorAll<HTMLElement>('.hero-decode')).map((target,i)=>({target,original:sourceDecoders[i]}));
    const syncText=()=>{
      pairs.forEach(({target,original})=>{if(original&&target.className!==original.className)target.className=original.className;});
      decoderPairs.forEach(({target,original})=>{
        if(!original)return;
        const a=original.querySelector<HTMLElement>('.hero-decode__original'),b=target.querySelector<HTMLElement>('.hero-decode__original');
        if(a&&b&&a.className!==b.className)b.className=a.className;
        const src=original.querySelector<HTMLElement>('.hero-decode__overlay'),dst=target.querySelector<HTMLElement>('.hero-decode__overlay');
        if(!dst)return;
        dst.style.display=src?'':'none';
        if(!src)return;
        const symbols=src.querySelectorAll<HTMLElement>('.hero-decode__symbol');
        dst.querySelectorAll<HTMLElement>('.hero-decode__symbol').forEach((glyph,i)=>{
          const current=symbols[i];if(!current)return;
          if(glyph.textContent!==current.textContent)glyph.textContent=current.textContent;
          if(glyph.style.cssText!==current.style.cssText)glyph.style.cssText=current.style.cssText;
        });
      });
    };
    layer.append(el);panels.push({el,from,to,kind,paths,source,distance:w+gap,syncText});
  });
  const textObserver=new MutationObserver(()=>panels.filter(p=>p.kind==='enter').forEach(p=>p.syncText()));
  panels.filter(p=>p.kind==='enter').forEach(p=>textObserver.observe(p.source,{subtree:true,attributes:true,attributeFilter:['class','style'],characterData:true,childList:true}));
  let completed=false;
  let cleaned=false;
  const clean=()=>{
    if(cleaned)return;
    cleaned=true;
    textObserver.disconnect();
    panels.filter(p=>p.kind==='enter').forEach(p=>p.source.dispatchEvent(new Event(completed?'curriculum-preview-end':'curriculum-preview-cancel')));
    layer.remove();node.style.visibility=oldVisibility;
    window.removeEventListener('resize',interrupt);
  };
  const interrupt=()=>{timeline.kill();clean();finish();};
  const signal={amount:0},motion={amount:0};
  const draw=()=>{
    const q=motion.amount,a=signal.amount,arc=Math.sin(Math.PI*q);
    panels.forEach(({el,from,to,kind,paths,distance})=>{
      // Both module pairs occupy adjacent lanes; depth never relies on transparency.
      const width=distance-gap;
      const travel=bounds.width+gap;
      const center=(kind==='enter'?to:from)+width/2;
      let projectedX=0,z=0,rotation=0;
      if(kind==='move'){projectedX=(to-from)*q;z=40*arc;rotation=-direction*5*arc;}
      else if(kind==='leave'){projectedX=-direction*travel*q;z=-240*q;rotation=direction*18*arc;}
      else{projectedX=direction*travel*(1-q);z=-240*(1-q);rotation=-direction*18*arc;}
      // Correct perspective foreshortening so panels remain in their own lanes.
      const x=(center+projectedX-bounds.width/2)*(1-z/1200)+bounds.width/2-center;
      gsap.set(el,{x,z,rotationY:rotation,opacity:1,force3D:true});
      const ext=30+160*a,stroke=4-1.6*a;
      const shapes=[`M0 2H${ext}M2 4V30`,`M${30-ext} 2H30M28 4V30`,`M2 0V26M0 28H${ext}`,`M28 0V26M${30-ext} 28H30`];
      paths.forEach((p,i)=>{p.setAttribute('d',shapes[i]);p.setAttribute('stroke-width',String(stroke));});
    });
  };
  const timeline=gsap.timeline({paused:true,onUpdate:draw,onComplete:()=>{completed=true;finish();clean();},onInterrupt:clean});
  timeline.to(signal,{amount:1,duration:.18,ease:'power2.inOut'},0)
    .call(()=>panels.filter(p=>p.kind==='enter').forEach(p=>p.source.dispatchEvent(new Event('curriculum-preview'))),[],.12)
    .to(motion,{amount:1,duration:.92,ease:'power3.inOut'},.14)
    .to(signal,{amount:0,duration:.22,ease:'power2.inOut'},.98);
  draw();node.style.visibility='hidden';
  window.addEventListener('resize',interrupt);
  timeline.play();
  return timeline;
}

export default function CourseProgramSection(){
  const {t}=useTranslation();
  const ref=useRef<HTMLElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  const [entered,setEntered]=useState(false);
  const [trackEntered,setTrackEntered]=useState(false);
  const enteredRef=useRef(false);
  const [ready,setReady]=useState(false);
  const [index,setIndex]=useState(0);
  const tween=useRef<gsap.core.Animation|null>(null);
  const destination=useRef<number|null>(null);
  useEffect(()=>()=>{tween.current?.kill();if(track.current)track.current.style.scrollSnapType='';},[]);
  useEffect(()=>{
    const n=ref.current;if(!n)return;
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){setEntered(true);setVisible(true);return;}
    setReady(true);
    let idle=0;
    let inView=false;
    let lastY=window.scrollY;
    const settle=()=>{
      n.classList.remove('is-page-scrolling');
      n.dispatchEvent(new Event('curriculum-scroll-idle'));
    };
    const schedule=()=>{
      window.clearTimeout(idle);
      idle=window.setTimeout(settle,120);
    };
    const onScroll=()=>{
      const y=window.scrollY;
      if(y===lastY)return;
      lastY=y;
      n.classList.add('is-page-scrolling');
      schedule();
    };
    const observer=new IntersectionObserver(([e])=>{
      inView=e.isIntersecting;
      setVisible(inView);
      if(inView&&!enteredRef.current){enteredRef.current=true;setEntered(true);}
      else if(!inView&&e.boundingClientRect.top>=window.innerHeight+24){
        enteredRef.current=false;setEntered(false);setTrackEntered(false);
      }
    },{threshold:0,rootMargin:'0px 0px 24px 0px'});
    const rowObserver=new IntersectionObserver(([e])=>{
      if((e.isIntersecting&&e.intersectionRatio>=.12)||e.boundingClientRect.bottom<=0)setTrackEntered(true);
    },{threshold:[0,.12]});
    if(track.current)rowObserver.observe(track.current);
    window.addEventListener('scroll',onScroll,{passive:true});
    observer.observe(n);
    return()=>{observer.disconnect();rowObserver.disconnect();window.clearTimeout(idle);window.removeEventListener('scroll',onScroll);n.classList.remove('is-page-scrolling');};
  },[]);
  const go=(direction:number,wrap=false)=>{
    const node=track.current;if(!node||destination.current!==null)return;
    const cards=Array.from(node.querySelectorAll<HTMLElement>('.curriculum__item'));
    if(!cards.length)return;
    const max=node.scrollWidth-node.clientWidth;
    const offsets=cards.map(card=>card.offsetLeft-cards[0].offsetLeft);
    const last=offsets.findIndex(offset=>offset>=max-2);
    const maxIndex=last<0?cards.length-1:last;
    const step=matchMedia('(min-width:701px)').matches?2:1;
    const current=Math.min(maxIndex,Math.round(index/step)*step);
    const next=wrap&&current>=maxIndex?0:Math.max(0,Math.min(maxIndex,current+direction*step));
    const left=Math.min(max,offsets[next]);
    if(next===current)return;
    tween.current?.kill();
    destination.current=next;
    node.style.scrollSnapType='none';
    const finish=()=>{node.scrollLeft=left;node.style.scrollSnapType='';destination.current=null;tween.current=null;setIndex(next);};
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){finish();return;}
    if(matchMedia('(min-width:701px) and (hover:hover) and (pointer:fine)').matches){
      tween.current=conveyor(node,cards,left,next>current?1:-1,finish);
    }else{
      tween.current=gsap.to(node,{scrollLeft:left,duration:.8,ease:'power3.inOut',overwrite:true,onComplete:finish});
    }
  };
  const sync=()=>{
    const n=track.current;if(!n||destination.current!==null)return;
    const cards=Array.from(n.querySelectorAll<HTMLElement>('.curriculum__item'));
    if(!cards.length)return;
    let closest=0;let distance=Infinity;
    const step=matchMedia('(min-width:701px)').matches?2:1;
    cards.forEach((card,i)=>{if(i%step!==0)return;const d=Math.abs(card.offsetLeft-cards[0].offsetLeft-n.scrollLeft);if(d<distance){distance=d;closest=i;}});
    setIndex(closest);
  };
  return <section id="curriculum" ref={ref} className={'curriculum'+(ready?' reveal-ready':'')+(entered?' is-entered':'')+(trackEntered?' is-track-entered':'')+(visible?' is-visible':'')} data-cursor-theme="light">
    <header className="curriculum__header"><h2><HeroDecode text={t('curriculum.title')} active={entered||!ready} wordWrap step={55} scrambleTime={200}/></h2>
      <div className="curriculum__navigation"><div className="curriculum__pagination"><button type="button" onClick={()=>go(-1)} aria-label={t('curriculum.previous')}>{pad(index+1)}</button><span>/</span><button type="button" onClick={()=>go(1)} aria-label={t('curriculum.next')}>006</button></div><button type="button" className="curriculum__browse" onClick={()=>go(1,true)}>{t('curriculum.hint')}</button></div>
    </header>
    <div className="curriculum__track" ref={track} onScroll={sync}>{tones.map((_,i)=><div className="curriculum__item" key={i} style={{'--module-index':i} as CSSProperties}><ModuleCard index={i}/></div>)}</div>
    <footer className="curriculum__footer"><div className="curriculum__system" aria-hidden="true">{'COURSE  : CYBER SKILLS\nMODULES : 006\nLEVEL   : BEGINNER\nFORMAT  : ONLINE\nACCESS  : ENABLED\nSTATUS  : READY'}</div><button className="curriculum__booking" type="button" aria-disabled="true" title={t('bookingHint')}><ButtonPlus />{t('booking')}</button></footer>
  </section>
}
