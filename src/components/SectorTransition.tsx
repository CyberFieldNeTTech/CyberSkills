import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './SectorTransition.scss';

export type SectorTarget = { id: string; number: string; title: string; from?: string };
type Props = {target:SectorTarget;onLand:(id:string)=>void;onAssembly:()=>void;onComplete:(id:string)=>void};

export default function SectorTransition({target,onLand,onAssembly,onComplete}:Props) {
  const documentTarget=target.id.startsWith('legal-');
  const legalTransfer=documentTarget||!!target.from?.startsWith('legal-');
  const fullNumber=(documentTarget?'DOCUMENT ':'SECTOR ')+target.number+'//';
  const root=useRef<HTMLDivElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const identity=useRef<HTMLDivElement>(null);
  const number=useRef<HTMLSpanElement>(null);
  const title=useRef<HTMLSpanElement>(null);
  useLayoutEffect(()=>{
    const node=root.current, surface=canvas.current, label=identity.current;
    if(!node||!surface||!label)return;
    const ctx=surface.getContext('2d');
    const body=document.body.style;
    const oldOverflow=body.overflow;
    const mobile=matchMedia('(max-width: 700px), (max-width: 1000px) and (hover: none) and (pointer: coarse) and (orientation: landscape)').matches;
    const viewport=mobile?window.visualViewport:null;
    const scrollX=window.scrollX,scrollY=window.scrollY;
    const oldPosition=body.position,oldInset=[body.top,body.left,body.right] as const;
    let lockedBody=false;
    const blockScroll=(event:Event)=>{if(event.cancelable)event.preventDefault();};
    body.overflow='hidden';
    if(mobile){
      node.classList.add('sector-transfer--mobile');
      node.addEventListener('touchmove',blockScroll,{passive:false});
      node.addEventListener('wheel',blockScroll,{passive:false});
    }
    const land=()=>{
      if(mobile){
        // Freeze the new page while the canvas fully covers it. Waiting until
        // now also prevents the outgoing scroll-driven scene from jumping.
        lockedBody=true;
        body.position='fixed';
        body.top=legalTransfer?-scrollY+'px':'0px';
        body.left='0';
        body.right='0';
      }
      onLand(target.id);
    };
    let w=0,h=0,ratio=1;
    const state={time:0};
    const contact=target.id==='contact'&&!legalTransfer;
    const clamp=(n:number)=>Math.max(0,Math.min(1,n));
    const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t);};
    const step=80;
    const reverse=Number(target.number)<(({home:1,'about-course':2,'course-benefits':3,audience:4,curriculum:5,learning:6,upgrade:7,mentor:8,pricing:9,support:10,contact:11,'cyber-awareness':12} as Record<string,number>)[target.from||'']||0);
    const render=()=>{
      if(!ctx)return;
      const t=state.time;
      ctx.clearRect(0,0,w,h);
      const cols=Math.ceil(w/step), rows=Math.ceil(h/step);
      for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
        const px=x*step,py=y*step;
        const u=(x+.5)/cols,v=(y+.5)/rows;
        // A coherent diagonal front, with restrained stepped timing on the site grid.
        const position=(reverse?1-u:u)*.72+v*.28;
        const close=smooth((t-position*.30)/.40);
        const open=contact?smooth((t-2.72)/.18):smooth((t-2.85-position*.38)/.32);
        const coverage=close*(1-open);
        if(coverage<=0)continue;
        const width=Math.min(step,w-px),height=Math.min(step,h-py);
        ctx.globalAlpha=coverage;
        ctx.fillStyle='#172B36';
        ctx.fillRect(px,py,width,height);
        ctx.globalAlpha=coverage*(contact?.12:.33);
        ctx.strokeStyle=contact?'#AFC3CC':'#607986';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(px+.5,py+height);ctx.lineTo(px+.5,py+.5);ctx.lineTo(px+width,py+.5);ctx.stroke();
        const edge=Math.max(Math.sin(Math.PI*close)*(1-open),Math.sin(Math.PI*open));
        if(!legalTransfer&&edge>.08&&!(target.from==='contact'&&target.id==='support')){
          ctx.globalAlpha=edge*.75;
          ctx.strokeStyle='#AFC3CC';
          ctx.beginPath();ctx.moveTo(px+.5,py+.5);ctx.lineTo(px+Math.min(width,24),py+.5);ctx.stroke();
        }
      }
      if(contact&&t>=2.12){
        const grow=smooth((t-2.12)/.40), split=smooth((t-2.55)/.76);
        const alpha=1-smooth((t-3.18)/.42);
        const half=w*.5*grow;
        ctx.globalAlpha=alpha;ctx.strokeStyle='#DB7053';ctx.lineWidth=1;
        for(const y of [h*.5*(1-split),h*.5*(1+split)]){
          ctx.beginPath();ctx.moveTo(w*.5-half,y);ctx.lineTo(w*.5+half,y);ctx.stroke();
          if(split===0)break;
        }
      }
      ctx.globalAlpha=1;
    };
    const resize=()=>{
      ratio=Math.min(window.devicePixelRatio||1,2);
      if(mobile){
        // Safari's toolbar can change the visible height independently of
        // innerHeight. Measure the actual cover, then draw to its edges.
        const visibleHeight=viewport?viewport.height+viewport.offsetTop:window.innerHeight;
        node.style.setProperty('--transfer-visible-height',Math.ceil(visibleHeight)+'px');
        const rect=node.getBoundingClientRect();
        w=rect.width;h=rect.height;
      }else{
        w=window.innerWidth;h=window.innerHeight;
      }
      surface.width=mobile?Math.ceil(w*ratio):Math.round(w*ratio);
      surface.height=mobile?Math.ceil(h*ratio):Math.round(h*ratio);
      ctx?.setTransform(ratio,0,0,ratio,0,0);render();
    };
    resize();
    window.addEventListener('resize',resize);
    viewport?.addEventListener('resize',resize);
    viewport?.addEventListener('scroll',resize);
    const scope=gsap.context(()=>{
      const n={value:0},s={value:0};
      const tl=gsap.timeline({onComplete:()=>onComplete(target.id)});
      tl.set(node,{opacity:1},0)
        .set(label,{opacity:0},0)
        .to(state,{time:3.6,duration:3.6,ease:'none',onUpdate:render},0)
        .set(node,{background:ctx?'transparent':'#172B36'},.70)
        .call(land,[],.72)
        .to(label,{opacity:1,duration:.15,ease:'none'},.75)
        .to(n,{value:fullNumber.length,duration:.25,ease:'none',onUpdate:()=>{if(number.current)number.current.textContent=fullNumber.slice(0,Math.floor(n.value));}},.75)
        .to(s,{value:target.title.length,duration:.50,ease:'none',onUpdate:()=>{if(title.current)title.current.textContent=target.title.slice(0,Math.floor(s.value));}},.95)
        .call(()=>{if(number.current)number.current.textContent=fullNumber;if(title.current)title.current.textContent=target.title;},[],1.45)
                ;
      if(contact){
        tl.to(label,{scaleY:.015,opacity:0,duration:.38,ease:'power2.inOut'},2.12)
          .call(onAssembly,[],2.53);
      }else{
        tl.to(label,{clipPath:'inset(0 100% 0 0)',duration:.28,ease:'power2.inOut'},2.78)
          .call(onAssembly,[],2.98);
      }
      if(!ctx)tl.to(node,{opacity:0,duration:.60},contact?2.72:3.00);
    },node);
    return()=>{
      scope.revert();
      window.removeEventListener('resize',resize);
      viewport?.removeEventListener('resize',resize);
      viewport?.removeEventListener('scroll',resize);
      node.removeEventListener('touchmove',blockScroll);
      node.removeEventListener('wheel',blockScroll);
      node.classList.remove('sector-transfer--mobile');
      node.style.removeProperty('--transfer-visible-height');
      body.overflow=oldOverflow;
      if(lockedBody){
        body.position=oldPosition;
        [body.top,body.left,body.right]=oldInset;
        window.scrollTo({left:legalTransfer?scrollX:0,top:legalTransfer?scrollY:0,behavior:'instant'});
      }
    };
  },[target,onLand,onAssembly,onComplete,fullNumber,legalTransfer]);
  return <div ref={root} className="sector-transfer" data-cursor-theme="dark" role="status" aria-label={target.title} style={{background:'transparent'}}>
    <canvas ref={canvas} aria-hidden="true" style={{position:'absolute',inset:0,width:'100%',height:'100%',pointerEvents:'none'}}/>
    <div ref={identity} aria-hidden="true" style={{position:'absolute',inset:0,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',gap:20,opacity:0,clipPath:'inset(0 0 0 0)',padding:'0 24px',textAlign:'center'}}>
      <span style={{color:'#DB7053',fontSize:'clamp(16px,1.3vw,24px)',display:'grid'}}><span style={{gridArea:'1/1',visibility:'hidden'}}>{fullNumber}</span><span ref={number} style={{gridArea:'1/1'}}/></span>
      <span style={{fontSize:'clamp(28px,5.2vw,86px)',lineHeight:1,letterSpacing:'-.06em',display:'grid'}}><span style={{gridArea:'1/1',visibility:'hidden'}}>{target.title}</span><span ref={title} style={{gridArea:'1/1'}}/></span>
    </div>
  </div>;
}
