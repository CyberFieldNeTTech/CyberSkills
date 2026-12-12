import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function TechnicalRows({lines,active=true,delay=0,scramble=false}:{lines:readonly string[];active?:boolean;delay?:number;scramble?:boolean}){
  const root=useRef<HTMLSpanElement>(null);
  const signature=JSON.stringify(lines);
  useEffect(()=>{
    const node=root.current;
    if(!node)return;
    const rows=Array.from(node.querySelectorAll<HTMLElement>('[data-tech-row]'));
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rows.forEach(row=>{row.textContent=reduced?row.dataset.techRow||'':'';});
    if(reduced||!active)return;
    const tl=gsap.timeline({delay});
    rows.forEach((row,i)=>{
      const full=row.dataset.techRow||'';
      const count={n:0};
      tl.to(count,{n:full.length,duration:Math.max(.06,Math.min(.26,full.length*.018)),ease:'none',onUpdate:()=>{
        const n=Math.floor(count.n);
        row.textContent=full.slice(0,n)+(scramble?full.slice(n).replace(/[^\s]/g,()=> '0123456789ABCDEF'[Math.floor(Math.random()*16)]):'');
      },onComplete:()=>{row.textContent=full;}},i*.15);
    });
    return()=>{tl.kill();};
  },[signature,active,delay,scramble]);
  return <span ref={root} className="technical-rows" aria-hidden="true">{lines.map((line,i)=><span className="technical-rows__row" key={i}><span className="technical-rows__measure">{line||' '}</span><span data-tech-row={line}>{line}</span></span>)}</span>;
}
