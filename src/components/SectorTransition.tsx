import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import './SectorTransition.scss';

export type SectorTarget = { id: string; number: string; title: string; from?: string };
function LegacySectorTransition({target,onLand,onAssembly,onComplete}:{target:SectorTarget;onLand:(id:string)=>void;onAssembly:()=>void;onComplete:(id:string)=>void}) {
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
    // Controlled Grid Scatter: each tile is exactly one site grid cell.
    const defs=document.createElementNS(ns,'defs');
    const mask=document.createElementNS(ns,'mask');
    mask.id='sector-grid-scatter';
    mask.setAttribute('maskUnits','userSpaceOnUse');
    mask.setAttribute('maskContentUnits','userSpaceOnUse');
    mask.setAttribute('mask-type','alpha');
    Object.entries({x:0,y:0,width:w,height:h}).forEach(([k,v])=>mask.setAttribute(k,String(v)));
    const raster=document.createElementNS(ns,'image');
    Object.entries({x:0,y:0,width:w,height:h}).forEach(([k,v])=>raster.setAttribute(k,String(v)));
    raster.setAttribute('preserveAspectRatio','none');
    mask.appendChild(raster);
    defs.appendChild(mask);
    svg.prepend(defs);
    const step=80,cols=Math.ceil(w/step),rowsCount=Math.ceil(h/step);
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const maskContext=canvas.getContext('2d');
    const accent=document.createElement('canvas');
    accent.width=w;accent.height=h;
    Object.assign(accent.style,{position:'fixed',inset:'0',width:'100%',height:'100%',zIndex:'9001',pointerEvents:'none',opacity:'0'});
    const accentContext=accent.getContext('2d');
    document.body.appendChild(accent);
    // Distributed activation nodes, independent of the screen center or diagonal.
    const seeds=[[.12,.18],[.46,.12],[.83,.24],[.28,.49],[.67,.51],[.92,.76],[.13,.83],[.48,.88]];
    const cells:Array<{x:number;y:number;at:number;accent:boolean}>=[];
    const hash=(col:number,row:number)=>((Math.imul(col+1,73856093)^Math.imul(row+1,19349663))>>>0)%1000/1000;
    for(let row=0;row<rowsCount;row++){
      for(let col=0;col<cols;col++){
        const x=col*step,y=row*step;
        const nx=(col+.5)/cols,ny=(row+.5)/rowsCount;
        const nearest=Math.min(...seeds.map(([sx,sy],i)=>Math.hypot(nx-sx,ny-sy)*1.6+hash(i,17)*.23));
        cells.push({x,y,at:nearest+hash(col,row)*.18,accent:hash(col+41,row+73)<.25});
      }
    }
    const minAt=Math.min(...cells.map(c=>c.at)),maxAt=Math.max(...cells.map(c=>c.at));
    cells.forEach(c=>{c.at=(c.at-minAt)/Math.max(.001,maxAt-minAt)*.78;});
    const palette=['#607986','#AFC3CC','#E3E9EA'];
    const renderPixels=(p:number)=>{
      if(!maskContext||!accentContext)return;
      maskContext.clearRect(0,0,w,h);
      maskContext.fillStyle='#fff';
      maskContext.fillRect(0,0,w,h);
      accentContext.clearRect(0,0,w,h);
      cells.forEach(({x,y,at,accent:cellAccent})=>{
        const age=p-at;
        if(age>=0){
          maskContext.clearRect(x,y,step,step);
          if(age<.15&&cellAccent){
            accentContext.fillStyle=palette[Math.min(2,Math.floor(age/.05))];
            accentContext.fillRect(x,y,step,step);
          }
        }
      });
      // Keep grid intersections stationary while cells switch state.
      if(p>=0&&p<1){
        accentContext.strokeStyle='rgba(141,163,174,.30)';
        accentContext.lineWidth=1;
        accentContext.beginPath();
        for(let x=80;x<w;x+=80){accentContext.moveTo(x+.5,0);accentContext.lineTo(x+.5,h);}
        for(let y=80;y<h;y+=80){accentContext.moveTo(0,y+.5);accentContext.lineTo(w,y+.5);}
        accentContext.stroke();
      }
      raster.setAttribute('href',canvas.toDataURL('image/png'));
    };
    renderPixels(-1);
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
        .to(state,{p:100,duration:1.15,ease:'none',onUpdate:()=>{if(progress.current)progress.current.textContent=String(Math.floor(state.p)).padStart(3,'0')+'%';}},.45)
        .to(state,{n:('SECTOR '+target.number+'//').length,duration:.26,ease:'none',onUpdate:()=>{if(number.current)number.current.textContent=('SECTOR '+target.number+'//').slice(0,Math.floor(state.n));}},1.04)
        .to(state,{t:target.title.length,duration:.30,ease:'none',onUpdate:()=>{if(title.current)title.current.textContent=target.title.slice(0,Math.floor(state.t));}},1.30)
        .call(()=>{if(status.current)status.current.textContent='[ READY ]';if(progress.current)progress.current.textContent='100%';},[],1.60)
        .call(()=>onLand(target.id),[],1.76)
        .call(()=>{
          if(maskContext&&accentContext){
            node.style.maskImage='url(#sector-grid-scatter)';
            accent.style.opacity='1';
          }
        },[],1.80);
      const reveal={p:-.04};
      tl.to(reveal,{p:1.04,duration:1.08,ease:'none',onUpdate:()=>{
        if(maskContext&&accentContext)renderPixels(reveal.p);
        else node.style.clipPath='inset(0 0 0 '+Math.max(0,Math.min(100,reveal.p*100))+'%)';
      }},1.80);
      tl.call(onAssembly,[],2.50);
      tl.set(node,{visibility:'hidden'},2.88);
      typeCorner(0,.35,.55);
      typeCorner(1,.48,.60,true);
      typeCorner(2,.65,.65);
      typeCorner(3,.80,.35);
      lines.forEach(({el,axis,end,distance})=>{
        tl.to(el,{attr:axis==='x'?{x2:end}:{y2:end},duration:.78,ease:'power2.out'},.12+distance*.30);
      });
    },node);
    return()=>{ctx.revert();node.style.removeProperty('clip-path');node.style.removeProperty('mask-image');accent.remove();svg.replaceChildren();document.body.style.overflow=oldOverflow;};
  },[target,onLand,onAssembly,onComplete]);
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

function GridTransfer({target,onLand,onAssembly,onComplete}:{target:SectorTarget;onLand:(id:string)=>void;onAssembly:()=>void;onComplete:(id:string)=>void}) {
  const root=useRef<HTMLDivElement>(null);
  const grid=useRef<SVGSVGElement>(null);
  const label=useRef<HTMLDivElement>(null);
  useEffect(()=>{
    const node=root.current,svg=grid.current;
    if(!node||!svg)return;
    const ns='http://www.w3.org/2000/svg';
    const w=window.innerWidth,h=window.innerHeight,cx=w/2,cy=h/2;
    svg.setAttribute('viewBox','0 0 '+w+' '+h);
    const vertical: {x:number;el:SVGPathElement}[]=[];
    const horizontal: {y:number;el:SVGPathElement}[]=[];
    const path=(color:string,width:number,opacity:number)=>{
      const p=document.createElementNS(ns,'path');
      p.setAttribute('fill','none');p.setAttribute('stroke',color);
      p.setAttribute('stroke-width',String(width));p.setAttribute('opacity',String(opacity));
      svg.appendChild(p);return p;
    };
    for(let x=0;x<=w+80;x+=80)vertical.push({x,el:path('#607986',.8,.46)});
    for(let y=0;y<=h+80;y+=80)horizontal.push({y,el:path('#607986',.8,.46)});
    const signal=path('#DB7053',2,0);
    signal.setAttribute('stroke-linecap','round');
    const state={bend:0,run:0,alpha:0};
    const draw=()=>{
      vertical.forEach(({x,el})=>{
        const mid=cx+(x-cx)*(1-.32*state.bend);
        el.setAttribute('d','M'+x+' 0 L'+mid+' '+cy+' L'+x+' '+h);
      });
      horizontal.forEach(({y,el})=>{
        const mid=cy+(y-cy)*(1-.32*state.bend);
        el.setAttribute('d','M0 '+y+' L'+cx+' '+mid+' L'+w+' '+y);
      });
      const y=Math.round(cy/80)*80;
      const mid=cy+(y-cy)*(1-.32*state.bend);
      const route='M0 '+y+' L'+cx+' '+mid+' L'+w+' '+y;
      signal.setAttribute('d',route);
      const len=Math.hypot(cx,mid-y)*2;
      const packet=Math.min(180,w*.22);
      signal.setAttribute('stroke-dasharray',packet+' '+(len+packet));
      signal.setAttribute('stroke-dashoffset',String(packet-(len+packet)*state.run));
      signal.setAttribute('opacity',String(state.alpha));
    };
    draw();
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const ctx=gsap.context(()=>{
      const tl=gsap.timeline({onComplete:()=>onComplete(target.id)});
      tl.fromTo(node,{opacity:0},{opacity:1,duration:.24,ease:'power2.inOut'},0)
        .to(state,{bend:1,duration:.33,ease:'power2.inOut',onUpdate:draw},.15)
        .fromTo(label.current,{opacity:0,y:8},{opacity:1,y:0,duration:.18,ease:'power2.out'},.30)
        .to(state,{run:1,alpha:1,duration:.32,ease:'none',onUpdate:draw},.27)
        .call(()=>onLand(target.id),[],.48)
        .to(state,{bend:0,alpha:0,duration:.34,ease:'power2.inOut',onUpdate:draw},.56)
        .to(label.current,{opacity:0,y:-8,duration:.18,ease:'power2.in'},.72)
        .call(onAssembly,[],.80)
        .to(node,{opacity:0,duration:.27,ease:'power2.inOut'},.83);
    },node);
    return()=>{ctx.revert();svg.replaceChildren();document.body.style.overflow=oldOverflow;};
  },[target,onLand,onAssembly,onComplete]);
  return <div ref={root} className="sector-transfer sector-transfer--grid" role="status" aria-label={target.title}>
    <svg ref={grid} className="sector-transfer__grid" aria-hidden="true"/>
    <div ref={label} className="sector-transfer__coordinate">
      <span>ACCESS GRANTED</span><strong>SECTOR {target.number}//</strong><span>{target.title}</span>
    </div>
  </div>;
}

export default function SectorTransition(props:{target:SectorTarget;onLand:(id:string)=>void;onAssembly:()=>void;onComplete:(id:string)=>void}) {
  return props.target.from==='home'&&props.target.id==='about-course' ? <GridTransfer {...props}/> : <LegacySectorTransition {...props}/>;
}
