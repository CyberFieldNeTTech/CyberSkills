import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './SectorTransition.scss';

export type SectorTarget = { id: string; number: string; title: string; from?: string };
type Props = {target:SectorTarget;onLand:(id:string)=>void;onAssembly:()=>void;onComplete:(id:string)=>void};

export default function SectorTransition({target,onLand,onAssembly,onComplete}:Props) {
  const root=useRef<HTMLDivElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const identity=useRef<HTMLDivElement>(null);
  const number=useRef<HTMLSpanElement>(null);
  const title=useRef<HTMLSpanElement>(null);
  useLayoutEffect(()=>{
    const node=root.current, surface=canvas.current, label=identity.current;
    if(!node||!surface||!label)return;
    const ctx=surface.getContext('2d');
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    let w=0,h=0,ratio=1;
    const state={time:0};
    const clamp=(n:number)=>Math.max(0,Math.min(1,n));
    const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t);};
    const step=80;
    const ids=['home','about-course','course-benefits','audience','curriculum','learning','cyber-awareness'];
    const from=ids.indexOf(target.from||'');
    const to=ids.indexOf(target.id);
    const reverse=from>to;
    const edge=Math.abs(from-to)===1?Math.min(from,to):to-1;
    const mode=['portal','grid','signal','depth','modular','grid'][edge]||'grid';
    const portalRect=document.querySelector('.hero__portal')?.getBoundingClientRect();
    const portalX=portalRect?clamp((portalRect.left+portalRect.width/2)/window.innerWidth):.73;
    const portalY=portalRect?clamp((portalRect.top+portalRect.height/2)/window.innerHeight):.5;
    const render=()=>{
      if(!ctx)return;
      const t=state.time;
      ctx.clearRect(0,0,w,h);
      const closing=clamp(t/.63);
      const opening=clamp((t-.75)/.83);
      const progress=t<.75?closing:1-opening;
      if(progress<=0)return;
      ctx.fillStyle='#172B36';
      if(mode==='portal'||mode==='depth'){
        const cx=w*(mode==='portal'?portalX:.5),cy=h*(mode==='portal'?portalY:.5);
        const maxRadius=Math.hypot(Math.max(cx,w-cx),Math.max(cy,h-cy))+4;
        const r=maxRadius*smooth(progress);
        ctx.beginPath();
        if(mode==='portal'){
          if(t<.75){ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();}
          else {ctx.rect(0,0,w,h);ctx.arc(cx,cy,maxRadius-r,0,Math.PI*2);ctx.fill('evenodd');}
          if(progress<.995){
            const rr=t<.75?r:maxRadius-r;
            ctx.strokeStyle='#DB7053';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,rr,0,Math.PI*2);ctx.stroke();
            ctx.strokeStyle='#607986';ctx.lineWidth=1;
            for(const offset of [16,40]){ctx.beginPath();ctx.arc(cx,cy,Math.max(0,rr+offset*(t<.75?-1:1)),0,Math.PI*2);ctx.stroke();}
          }
        }else{
          const p=smooth(progress);
          const iw=w*p,ih=h*p;
          if(t<.75){ctx.rect((w-iw)/2,(h-ih)/2,iw,ih);ctx.fill();}
          else{ctx.rect(0,0,w,h);ctx.rect(w*p/2,h*p/2,w*(1-p),h*(1-p));ctx.fill('evenodd');}
          if(p<.995){ctx.strokeStyle='#DB7053';ctx.lineWidth=1;const q=t<.75?p:1-p;ctx.strokeRect(w*(1-q)/2,h*(1-q)/2,w*q,h*q);}
        }
      }else if(mode==='signal'){
        const p=smooth(progress),height=h*p;
        const top=reverse?(t<.75?0:h-height):(t<.75?h-height:0);
        ctx.fillRect(0,top,w,height);
        if(p<.995){const y=reverse?(t<.75?height:top):(t<.75?top:height);ctx.fillStyle='#DB7053';ctx.fillRect(0,y-1,w,2);ctx.fillStyle='#607986';ctx.globalAlpha=.6;ctx.fillRect(0,y+(reverse?5:-5),w,1);ctx.globalAlpha=1;}
      }else{
        const tileW=mode==='modular'?Math.ceil(w/6):step;
        const tileH=mode==='modular'?Math.ceil(h/4):step;
        const cols=Math.ceil(w/tileW),rows=Math.ceil(h/tileH);
        for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
          const px=x*tileW,py=y*tileH;
          const u=(x+.5)/cols,v=(y+.5)/rows;
          const pos=mode==='modular'?(Math.abs(u-.5)*.8+v*.45):((reverse?1-u:u)*.72+v*.28);
          const phase=t<.75?smooth((closing-pos*.38)/.62):1-smooth((opening-(reverse?1-pos:pos)*.35)/.65);
          if(phase<=0)continue;
          const ww=Math.min(tileW,w-px),hh=Math.min(tileH,h-py);
          ctx.fillStyle='#172B36';ctx.globalAlpha=mode==='grid'?phase:1;
          const sy=mode==='modular'?hh*phase:hh;
          ctx.fillRect(px,py+(hh-sy)/2,ww,sy);
          if(phase<.999){ctx.globalAlpha=Math.sin(Math.PI*phase)*.85;ctx.strokeStyle=(x+2*y)%7===0?'#DB7053':'#607986';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(px,py+(hh-sy)/2);ctx.lineTo(px+ww,py+(hh-sy)/2);ctx.stroke();}
        }
      }
      ctx.globalAlpha=1;
    };
    const resize=()=>{
      w=window.innerWidth;h=window.innerHeight;ratio=Math.min(window.devicePixelRatio||1,2);
      surface.width=Math.round(w*ratio);surface.height=Math.round(h*ratio);
      ctx?.setTransform(ratio,0,0,ratio,0,0);render();
    };
    resize();
    window.addEventListener('resize',resize);
    const scope=gsap.context(()=>{
      const fullNumber='SECTOR '+target.number+'//';
      const n={value:0},s={value:0};
      const tl=gsap.timeline({onComplete:()=>onComplete(target.id)});
      const shell=document.querySelector<HTMLElement>('main.sector-shell');
      tl.set(node,{opacity:1},0)
        .set(label,{opacity:0},0)
        .to(state,{time:1.6,duration:1.6,ease:'none',onUpdate:render},0)
        .set(node,{background:ctx?'transparent':'#172B36'},.63)
        .call(()=>onLand(target.id),[],.65)
        .to(label,{opacity:1,duration:.12,ease:'power1.out'},.49)
        .to(n,{value:fullNumber.length,duration:.16,ease:'none',onUpdate:()=>{if(number.current)number.current.textContent=fullNumber.slice(0,Math.floor(n.value));}},.43)
        .to(s,{value:target.title.length,duration:.23,ease:'none',onUpdate:()=>{if(title.current)title.current.textContent=target.title.slice(0,Math.floor(s.value));}},.49)
        .call(()=>{if(number.current)number.current.textContent=fullNumber;if(title.current)title.current.textContent=target.title;},[],.72)
        .to(label,{opacity:0,duration:.19,ease:'power1.in'},.77)
        .call(onAssembly,[],.72);
      if(shell&&from!==4&&from!==6&&((mode==='portal'&&!reverse)||(mode==='depth'&&!reverse))){
        tl.set(shell,{transformOrigin:mode==='portal'?portalX*100+'% '+portalY*100+'%':'50% 50%'},0);
        tl.to(shell,{scale:mode==='portal'?1.22:.94,duration:.62,ease:'power2.in'},0);
        tl.set(shell,{clearProps:'transform,transformOrigin'},.64);
      }
      if(!ctx)tl.to(node,{opacity:0,duration:.76},.84);
    },node);
    return()=>{scope.revert();window.removeEventListener('resize',resize);document.body.style.overflow=oldOverflow;};
  },[target,onLand,onAssembly,onComplete]);
  return <div ref={root} className="sector-transfer" data-cursor-theme="dark" role="status" aria-label={target.title} style={{background:'transparent'}}>
    <canvas ref={canvas} aria-hidden="true" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}/>
    <div ref={identity} aria-hidden="true" style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:20,opacity:0,clipPath:'inset(0 0 0 0)',padding:'0 24px',textAlign:'center'}}>
      <span style={{color:'#DB7053',fontSize:'clamp(16px,1.3vw,24px)',display:'grid'}}><span style={{gridArea:'1/1',visibility:'hidden'}}>SECTOR {target.number}//</span><span ref={number} style={{gridArea:'1/1'}}/></span>
      <span style={{fontSize:'clamp(22px,3.8vw,64px)',lineHeight:1,letterSpacing:'-.06em',display:'grid'}}><span style={{gridArea:'1/1',visibility:'hidden'}}>{target.title}</span><span ref={title} style={{gridArea:'1/1'}}/></span>
    </div>
  </div>;
}
