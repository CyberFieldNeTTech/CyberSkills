import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';

export default function TechnicalRows({lines,active=true,delay=0,scramble=false,diagnostic=false,profileStatuses=false}:{lines:readonly string[];active?:boolean;delay?:number;scramble?:boolean;diagnostic?:boolean;profileStatuses?:boolean}){
  const root=useRef<HTMLSpanElement>(null);
  const signature=JSON.stringify(lines);
  useLayoutEffect(()=>{
    const node=root.current;
    if(!node)return;
    const rows=Array.from(node.querySelectorAll<HTMLElement>('[data-tech-row]'));
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rows.forEach(row=>{row.textContent=reduced?row.dataset.techRow||'':'';row.classList.remove('tech-typing');});
    if(reduced||!active)return;
    const tl=gsap.timeline({delay:delay+.25});
    // Normalize each group's sequential rows to the same total duration.
    const weights=rows.map(row=>{const length=(row.dataset.techRow||'').trim().length;return length?Math.max(.18,length*.05):.12;});
    const total=weights.reduce((sum,w)=>sum+w,0)||1;
    const groupDuration=2.4;
    rows.forEach((row,i)=>{
      const full=row.dataset.techRow||'';
      const count={n:0};
      if(diagnostic){
        tl.call(()=>{if(full.trim()&&!scramble)row.classList.add('tech-typing');});
        tl.to(count,{n:full.length,duration:full.trim()?full.length*.022:.08,ease:'none',onUpdate:()=>{const n=Math.floor(count.n);row.textContent=full.slice(0,n)+(scramble?full.slice(n).replace(/[^\s]/g,()=> '0123456789ABCDEF'[Math.floor(Math.random()*16)]):'');},onComplete:()=>{row.textContent=full;row.classList.remove('tech-typing');}});
        return;
      }
      tl.to(count,{n:full.length,duration:groupDuration*weights[i]/total,ease:'none',onUpdate:()=>{
        const n=Math.floor(count.n);
        row.textContent=full.slice(0,n)+(scramble?full.slice(n).replace(/[^\s]/g,()=> '0123456789ABCDEF'[Math.floor(Math.random()*16)]):'');
      },onComplete:()=>{row.textContent=full;}});
    });
    if(diagnostic){
      tl.call(()=>{
        rows.forEach(row=>{
          const full=row.dataset.techRow||'';
          const split=profileStatuses?/(\b(?:ONLINE|ACTIVE|READY|VERIFIED|ENABLED)\b)/:/(\b(?:ONLINE|ACTIVE|READY)\b)/;
          const match=profileStatuses?/^(ONLINE|ACTIVE|READY|VERIFIED|ENABLED)$/:/^(ONLINE|ACTIVE|READY)$/;
          row.replaceChildren(...full.split(split).map(part=>{
            if(!match.test(part))return document.createTextNode(part);
            const status=document.createElement('span');status.className='tech-status-pulse';status.textContent=part;return status;
          }));
        });
      });
    }
    return()=>{tl.kill();rows.forEach(row=>row.classList.remove('tech-typing'));};
  },[signature,active,delay,scramble,diagnostic,profileStatuses]);
  return <span ref={root} className="technical-rows" aria-hidden="true">{lines.map((line,i)=><span className="technical-rows__row" key={i}><span className="technical-rows__measure">{line||' '}</span><span data-tech-row={line}></span></span>)}</span>;
}
