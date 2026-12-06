import { useEffect, useRef, useState, type CSSProperties } from 'react';
import gsap from 'gsap';
import { useTranslation } from 'react-i18next';
import HeroDecode from '../components/HeroDecode';
import ModuleIcon from '../components/ModuleIcon';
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
  const list=t(key+'.topics',{returnObjects:true}) as string[];
  const system=['MODULE : '+pad(index+1),'TOPIC  : '+topics[index],'LEVEL  : '+['BEGINNER','BEGINNER','FOUNDATION','BASIC','MID','PRACTICE'][index],'STATUS : READY','SYSTEM : '+(index===2?'CONNECTED':'ACTIVE'),'ACCESS : '+(index===3?'VERIFIED':'GRANTED'),'MODE   : '+['LEARNING','PROTECTION','NETWORK','ANALYZE','DEFEND','SIMULATE'][index],'TYPE   : '+['FOUNDATION','PERSONAL','INFRA','INFO','BUSINESS','FINAL'][index],'DATA   : '+['PROTECTED','ENCRYPTED','SECURED','SECURE','SECURE','VERIFIED'][index],'SCAN   : '+(index<3?'COMPLETE':'DONE'),'SECURE : '+(index<3?'ENABLED':'ON'),'CODE   : CFN-'+pad(index+1)].join('\n');
  return <article ref={cardRef} className={'module-card tone-'+tones[index]+(shown?' is-back':'')} data-cursor-theme={tones[index]==='dark'?'dark':'light'} style={{'--system-x':cq(systemBoxes[index][0]),'--system-y':cq(systemBoxes[index][1]),'--system-w':cq(systemBoxes[index][2]),'--system-h':cq(systemBoxes[index][3])} as CSSProperties}>

    <div className="module-card__face module-card__front" hidden={shown} aria-hidden={shown}>
      <div className="module-card__art"><ModuleIcon index={index}/></div>
      <span className="module-card__code">MODULE : {pad(index+1)}</span>
      
      <div className="module-card__copy"><h3>{title}</h3><p>{t(key+'.description')}</p></div>
    </div>
    <div className="module-card__face module-card__back" hidden={!shown} aria-hidden={!shown}>
      <span className="module-card__system" aria-hidden="true">{system}</span>
      <div className="module-card__topics">{Array.isArray(list)&&list.map((topic,i)=><div key={i} style={{'--topic-y':cq(topicY[index][i])} as CSSProperties}><span>TOPIC : {pad(i+1)}</span><p>{topic}</p></div>)}</div>
    </div>
    <button type="button" className={'module-card__control'+(shown?' is-return':'')+(transition?' is-transitioning':'')} aria-expanded={back} aria-label={title+' — '+t(back?'curriculum.back':'curriculum.view')} onClick={()=>change(!target.current)} onKeyDown={e=>{if(e.key==='Escape')change(false)}} aria-disabled={transition!==0}>{!shown&&t('curriculum.view')}</button>
    {transition!==0&&<div key={transition} className="module-card__pixels" aria-hidden="true" style={{'--columns':grid.columns,'--rows':grid.rows,'--pixel-size':grid.size+'px'} as CSSProperties}>{Array.from({length:grid.columns*grid.rows},(_,i)=>{const count=grid.columns*grid.rows;const rank=(i*137%count);const cover=rank/Math.max(1,count-1)*250;const reveal=350+((i*73+19)%count)/Math.max(1,count-1)*250;return <i key={i} style={{'--cover':cover+'ms','--reveal':reveal+'ms'} as CSSProperties}/>;})}</div>}
    {(Object.keys(corners) as (keyof typeof corners)[]).map(pos=><svg key={pos} className={'module-card__corner corner-'+pos} viewBox="0 0 30 30" fill="none" aria-hidden="true"><path d={corners[pos]} stroke="#DB7053" strokeWidth="4" strokeLinecap="butt"/></svg>)}
  </article>
}
export default function CourseProgramSection(){
  const {t}=useTranslation();
  const ref=useRef<HTMLElement>(null);
  const track=useRef<HTMLDivElement>(null);
  const [visible,setVisible]=useState(false);
  const [entered,setEntered]=useState(false);
  const [ready,setReady]=useState(false);
  const [index,setIndex]=useState(0);
  const tween=useRef<gsap.core.Tween|null>(null);
  const destination=useRef<number|null>(null);
  useEffect(()=>()=>{tween.current?.kill();if(track.current)track.current.style.scrollSnapType='';},[]);
  useEffect(()=>{
    const n=ref.current;if(!n)return;
    if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches){setEntered(true);setVisible(true);return;}
    setReady(true);
    const observer=new IntersectionObserver(([e])=>{setVisible(e.isIntersecting);if(e.isIntersecting)setEntered(true);else if(e.boundingClientRect.top>=window.innerHeight-1)setEntered(false);},{threshold:0});
    observer.observe(n);return()=>observer.disconnect();
  },[]);
  const go=(direction:number,wrap=false)=>{
    const node=track.current;if(!node)return;
    const cards=Array.from(node.querySelectorAll<HTMLElement>('.curriculum__item'));
    if(!cards.length)return;
    const max=node.scrollWidth-node.clientWidth;
    const offsets=cards.map(card=>card.offsetLeft-cards[0].offsetLeft);
    const last=offsets.findIndex(offset=>offset>=max-2);
    const maxIndex=last<0?cards.length-1:last;
    const current=destination.current??index;
    const next=wrap&&current>=maxIndex?0:Math.max(0,Math.min(maxIndex,current+direction));
    const left=Math.min(max,offsets[next]);
    tween.current?.kill();
    destination.current=next;
    node.style.scrollSnapType='none';
    const finish=()=>{node.scrollLeft=left;node.style.scrollSnapType='';destination.current=null;tween.current=null;setIndex(next);};
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){finish();return;}
    tween.current=gsap.to(node,{scrollLeft:left,duration:.8,ease:'power3.inOut',overwrite:true,onComplete:finish});
  };
  const sync=()=>{
    const n=track.current;if(!n||destination.current!==null)return;
    const cards=Array.from(n.querySelectorAll<HTMLElement>('.curriculum__item'));
    if(!cards.length)return;
    let closest=0;let distance=Infinity;
    cards.forEach((card,i)=>{const d=Math.abs(card.offsetLeft-cards[0].offsetLeft-n.scrollLeft);if(d<distance){distance=d;closest=i;}});
    setIndex(closest);
  };
  return <section id="curriculum" ref={ref} className={'curriculum'+(ready?' reveal-ready':'')+(entered?' is-entered':'')+(visible?' is-visible':'')} data-cursor-theme="light">
    <header className="curriculum__header"><h2><HeroDecode text={t('curriculum.title')} active={entered||!ready} wordWrap step={55} scrambleTime={200}/></h2>
      <div className="curriculum__navigation"><div className="curriculum__pagination"><button type="button" onClick={()=>go(-1)} aria-label={t('curriculum.previous')}>{pad(index+1)}</button><span>/</span><button type="button" onClick={()=>go(1)} aria-label={t('curriculum.next')}>006</button></div><button type="button" className="curriculum__browse" onClick={()=>go(1,true)}>{t('curriculum.hint')}</button></div>
    </header>
    <div className="curriculum__track" ref={track} onScroll={sync}>{tones.map((_,i)=><div className="curriculum__item" key={i} style={{'--module-index':i} as CSSProperties}><ModuleCard index={i}/></div>)}</div>
    <footer className="curriculum__footer"><div className="curriculum__system" aria-hidden="true">{'COURSE  : CYBER SKILLS\nMODULES : 006\nLEVEL   : BEGINNER\nFORMAT  : ONLINE\nACCESS  : ENABLED\nSTATUS  : READY'}</div><button className="curriculum__booking" type="button" aria-disabled="true" title={t('bookingHint')}><ButtonPlus />{t('booking')}</button></footer>
  </section>
}
