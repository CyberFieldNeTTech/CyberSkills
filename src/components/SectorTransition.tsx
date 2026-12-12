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
    const lines: {el:SVGLineElement;axis:'x'|'y';end:number;distance:number}[]=[];
    const cx=w/2,cy=h/2;
    const line=(x:number,y:number,axis:'x'|'y',end:number,distance:number)=>{
      const el=document.createElementNS(ns,'line');
      Object.entries({x1:x,y1:y,x2:x,y2:y}).forEach(([k,v])=>el.setAttribute(k,String(v)));
      svg.appendChild(el);
      lines.push({el,axis,end,distance});
    };
    // Preserve the same 80px grid origin as the site. Each line grows in both
    // directions from the central axis, with symmetric center-out timing.
    for(let x=80;x<w;x+=80){
      const distance=Math.abs(x-cx)/Math.max(cx,1);
      line(x,cy,'y',0,distance);
      line(x,cy,'y',h,distance);
    }
    for(let y=80;y<h;y+=80){
      const distance=Math.abs(y-cy)/Math.max(cy,1);
      line(cx,y,'x',0,distance);
      line(cx,y,'x',w,distance);
    }
    // Clip the entire splash, including its text and grid, into real 80px cells.
    const defs=document.createElementNS(ns,'defs');
    const clip=document.createElementNS(ns,'clipPath');
    clip.id='sector-grid-disintegration';
    clip.setAttribute('clipPathUnits','userSpaceOnUse');
    defs.appendChild(clip);
    svg.prepend(defs);
    const cells: {el:SVGRectElement;x:number;y:number;w:number;h:number;distance:number}[]=[];
    for(let y=0;y<h;y+=80){
      for(let x=0;x<w;x+=80){
        const cw=Math.min(80,w-x),ch=Math.min(80,h-y);
        const el=document.createElementNS(ns,'rect');
        Object.entries({x,y,width:cw,height:ch}).forEach(([k,v])=>el.setAttribute(k,String(v)));
        clip.appendChild(el);
        cells.push({el,x,y,w:cw,h:ch,distance:Math.hypot(x+cw/2-cx,y+ch/2-cy)});
      }
    }
    const maxDistance=Math.max(1,...cells.map(c=>c.distance));
    const state={p:0,n:0,t:0};
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const corners=Array.from(node.querySelectorAll<HTMLElement>('.sector-transfer__corner'));
    const ctx=gsap.context(()=>{
      const tl=gsap.timeline({onComplete:()=>onComplete(target.id)});
      const typeCorner=(index:number,start:number,duration:number,scramble=false)=>{
        const corner=corners[index];
        const rows=Array.from(corner.querySelectorAll<HTMLElement>('[data-type-row]'));
        tl.set(corner,{opacity:1},start);
        rows.forEach((row,i)=>{
          const full=row.dataset.typeRow||'';
          const counter={value:0};
          const at=start+i*duration/rows.length;
          tl.to(counter,{value:full.length,duration:duration/rows.length,ease:'none',onUpdate:()=>{
            const n=Math.floor(counter.value);
            row.textContent=full.slice(0,n)+(scramble&&n<full.length?full.slice(n).replace(/[^\s]/g,()=> '0123456789ABCDEF'[Math.floor(Math.random()*16)]):'');
          },onComplete:()=>{row.textContent=full;}},at);
        });
      };
      tl.fromTo(node,{opacity:0},{opacity:1,duration:.2,ease:'power1.out'},0)
        .set(corners,{opacity:0},0)
        .to(state,{p:100,duration:1.55,ease:'none',onUpdate:()=>{if(progress.current)progress.current.textContent=String(Math.floor(state.p)).padStart(3,'0')+'%';}},.65)
        .to(state,{n:('SECTOR '+target.number+'//').length,duration:.3,ease:'none',onUpdate:()=>{if(number.current)number.current.textContent=('SECTOR '+target.number+'//').slice(0,Math.floor(state.n));}},1.4)
        .to(state,{t:target.title.length,duration:.5,ease:'none',onUpdate:()=>{if(title.current)title.current.textContent=target.title.slice(0,Math.floor(state.t));}},1.7)
        .call(()=>{if(status.current)status.current.textContent='[ READY ]';if(progress.current)progress.current.textContent='100%';},[],2.2)
        .call(()=>onLand(target.id),[],2.8)
        .set(node,{clipPath:'url(#sector-grid-disintegration)'},2.8);
      // Open the center first; each tile contracts independently, never
      // fading the whole screen. Keep the 80px origin aligned with the page.
      cells.forEach(({el,x,y,w,h,distance})=>{
        tl.to(el,{attr:{x:x+w/2,y:y+h/2,width:0,height:0},duration:.38,ease:'power2.inOut'},2.88+distance/maxDistance*.58);
      });
      typeCorner(0,.60,.65);
      typeCorner(1,.82,.72,true);
      typeCorner(2,1.05,.75);
      typeCorner(3,1.15,.45);
      lines.forEach(({el,axis,end,distance})=>{
        tl.to(el,{attr:axis==='x'?{x2:end}:{y2:end},duration:1,ease:'power2.out'},.20+distance*.40);
      });
    },node);
    return()=>{ctx.revert();node.style.removeProperty('clip-path');svg.replaceChildren();document.body.style.overflow=oldOverflow;};
  },[target,onLand,onComplete]);
  return <div ref={root} className="sector-transfer" data-cursor-theme="dark" role="status" aria-label={target.title}>
    <svg ref={grid} className="sector-transfer__grid" aria-hidden="true"/>
    {[
      ['is-tl',['SYSTEM :  CF-NET','MODE   :  TRANSFER','STATUS :  ONLINE']],
      ['is-tr',['SECTOR :  '+target.number,'ACCESS :  GRANTED','NODE   :  ACTIVE']],
      ['is-bl',['GRID SYSTEM','','PROTOCOL : ACTIVE','[ INITIALIZED ]']],
      ['is-br',['MODULE LOADING','']],
    ].map(([position,rows])=><div key={position as string} className={'sector-transfer__corner '+position} aria-hidden="true">
      {(rows as string[]).map((row,i)=><div key={i} style={{display:'grid',whiteSpace:'pre'}}><span style={{gridArea:'1/1',visibility:'hidden'}}>{row||' '}</span><span style={{gridArea:'1/1'}} data-type-row={row}/></div>)}
      {position==='is-br'&&<>{'PROGRESS : '}<span ref={progress}>000%</span>{'\n'}<span ref={status}>[ LOADING ]</span></>}
    </div>)}
    <div className="sector-transfer__number"><span className="sector-transfer__measure">{'SECTOR '+target.number+'//'}</span><span ref={number}/></div>
    <div className="sector-transfer__title"><span className="sector-transfer__measure">{target.title}</span><span ref={title}/></div>
  </div>;
}
