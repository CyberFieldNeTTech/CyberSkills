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
    const lines: SVGLineElement[]=[];
    const line=(x1:number,y1:number,x2:number,y2:number)=>{
      const el=document.createElementNS(ns,'line');
      Object.entries({x1,y1,x2,y2}).forEach(([k,v])=>el.setAttribute(k,String(v)));
      el.setAttribute('pathLength','1');
      el.setAttribute('stroke-dasharray','1');
      el.setAttribute('stroke-dashoffset','1');
      svg.appendChild(el);lines.push(el);
    };
    for(let x=80;x<w;x+=80)line(x,0,x,h);
    for(let y=80;y<h;y+=80)line(0,y,w,y);
    const state={p:0,n:0,t:0};
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    let landed=false;
    const ctx=gsap.context(()=>{
      const tl=gsap.timeline({onComplete:()=>onComplete(target.id)});
      tl.fromTo(node,{opacity:0},{opacity:1,duration:.15,ease:'power1.out'},0)
        .to(lines,{attr:{'stroke-dashoffset':0},duration:.36,stagger:{amount:.19,from:'start'},ease:'power2.inOut'},.06)
        .fromTo('.sector-transfer__corner',{opacity:0},{opacity:1,duration:.2,stagger:.035},.22)
        .to(state,{p:100,duration:.94,ease:'none',onUpdate:()=>{if(progress.current)progress.current.textContent=String(Math.floor(state.p)).padStart(3,'0')+'%';}},.08)
        .to(state,{n:('SECTOR '+target.number+'//').length,duration:.22,ease:'none',onUpdate:()=>{if(number.current)number.current.textContent=('SECTOR '+target.number+'//').slice(0,Math.floor(state.n));}},.26)
        .to(state,{t:target.title.length,duration:.43,ease:'none',onUpdate:()=>{if(title.current)title.current.textContent=target.title.slice(0,Math.floor(state.t));}},.48)
        .call(()=>{if(status.current)status.current.textContent='[ READY ]';},[],1.02)
        .call(()=>{landed=true;onLand(target.id);},[],1.08)
        .to(node,{opacity:0,duration:.24,ease:'sine.inOut'},1.16);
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
