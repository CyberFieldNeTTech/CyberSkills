import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './SectorTransition.scss';

export type SectorTarget = { id: string; number: string; title: string };
export default function SectorTransition({target,onLand,onComplete}:{target:SectorTarget;onLand:(id:string)=>void;onComplete:(id:string)=>void}) {
  const root=useRef<HTMLDivElement>(null);
  const grid=useRef<SVGSVGElement>(null);
  const title=useRef<HTMLSpanElement>(null);
  const number=useRef<HTMLSpanElement>(null);
  const progress=useRef<HTMLSpanElement>(null);
  const status=useRef<HTMLSpanElement>(null);
  useEffect(()=>{
    const node=root.current,svg=grid.current;
    if(!node||!svg)return;
    const ns='http://www.w3.org/2000/svg';
    const w=window.innerWidth,h=window.innerHeight;
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    const vertical: {el:SVGLineElement;end:number}[]=[];
    const horizontal: {el:SVGLineElement;end:number}[]=[];
    const line=(x:number,y:number,end:number,axis:'x'|'y',reverse:boolean)=>{
      const el=document.createElementNS(ns,'line');
      const x1=axis==='x'?(reverse?end:0):x;
      const y1=axis==='y'?(reverse?end:0):y;
      Object.entries({x1,y1,x2:x1,y2:y1}).forEach(([k,v])=>el.setAttribute(k,String(v)));
      svg.appendChild(el);
      return {el,end:reverse?0:end};
    };
    for(let x=80,i=0;x<w;x+=80,i++)vertical.push(line(x,0,h,'y',i%2===1));
    for(let y=80,i=0;y<h;y+=80,i++)horizontal.push(line(0,y,w,'x',i%2===1));
    const state={p:0,n:0,t:0};
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    let landed=false;
    const ctx=gsap.context(()=>{
      const tl=gsap.timeline({onComplete:()=>onComplete(target.id)});
      tl.fromTo(node,{opacity:0},{opacity:1,duration:.15,ease:'power1.out'},0)
        
        .fromTo('.sector-transfer__corner',{opacity:0},{opacity:1,duration:.2,stagger:.035},.46)
        .to(state,{p:100,duration:1.42,ease:'none',onUpdate:()=>{if(progress.current)progress.current.textContent=String(Math.floor(state.p)).padStart(3,'0')+'%';}},.08)
        .to(state,{n:('SECTOR '+target.number+'//').length,duration:.22,ease:'none',onUpdate:()=>{if(number.current)number.current.textContent=('SECTOR '+target.number+'//').slice(0,Math.floor(state.n));}},.66)
        .to(state,{t:target.title.length,duration:.43,ease:'none',onUpdate:()=>{if(title.current)title.current.textContent=target.title.slice(0,Math.floor(state.t));}},.88)
        .call(()=>{if(status.current)status.current.textContent='[ READY ]';},[],1.50)
        .call(()=>{landed=true;onLand(target.id);},[],1.58)
        .to(node,{opacity:0,duration:.24,ease:'sine.inOut'},1.68);
      vertical.forEach(({el,end},i)=>tl.to(el,{attr:{y2:end},duration:.48,ease:'power1.inOut'},.16+i/Math.max(1,vertical.length-1)*.18));
      horizontal.forEach(({el,end},i)=>tl.to(el,{attr:{x2:end},duration:.48,ease:'power1.inOut'},.37+i/Math.max(1,horizontal.length-1)*.18));
    },node);
    return()=>{ctx.revert();svg.replaceChildren();document.body.style.overflow=oldOverflow;if(!landed){}};
  },[target,onLand,onComplete]);
  return <div ref={root} className="sector-transfer" data-cursor-theme="dark" role="status" aria-label={target.title}>
    <svg ref={grid} className="sector-transfer__grid" aria-hidden="true"/>
    <div className="sector-transfer__corner is-tl">{'SYSTEM :  CF-NET\nMODE   :  TRANSFER\nSTATUS :  ONLINE'}</div>
    <div className="sector-transfer__corner is-tr">{'SECTOR :  '+target.number+'\nACCESS :  GRANTED\nNODE   :  ACTIVE'}</div>
    <div className="sector-transfer__corner is-bl">{'GRID SYSTEM\n\nPROTOCOL : ACTIVE\n[ INITIALIZED ]'}</div>
    <div className="sector-transfer__corner is-br">{'MODULE LOADING\n\nPROGRESS : '}<span ref={progress}>000%</span>{'\n'}<span ref={status}>[ LOADING ]</span></div>
    <div className="sector-transfer__number"><span className="sector-transfer__measure">{'SECTOR '+target.number+'//'}</span><span ref={number}/></div>
    <div className="sector-transfer__title"><span className="sector-transfer__measure">{target.title}</span><span ref={title}/></div>
  </div>;
}
