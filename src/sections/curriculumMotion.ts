import { useEffect, useLayoutEffect, useRef, type RefObject, type Dispatch, type SetStateAction } from 'react';
import { gsap } from 'gsap';

const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS='http://www.w3.org/2000/svg';
const origin='280 280';
const accent='#DB7053';

export function useCurriculumHud(ref:RefObject<HTMLDivElement|null>,index:number,ready:boolean,continuous=false){
  const entered=useRef(false);
  useLayoutEffect(()=>{
    const host=ref.current,svg=host?.querySelector('svg');
    if(!host||!svg||reduce())return;
    if(!ready&&!continuous){entered.current=false;return;}
    const initialize=!entered.current;
    entered.current=true;
    const paths=Array.from(svg.querySelectorAll<SVGPathElement>('path')).filter(p=>!p.closest('defs'));
    const extra:SVGElement[]=[];
    const boot=gsap.timeline({paused:true});
    const loop=gsap.timeline({paused:true,repeat:-1});
    const rings=gsap.timeline({paused:true,repeat:-1});
    const ctx=gsap.context(()=>{
      const start=index===0?204:196;
      const end=[225,224,216,224,222,223][index];
      if(!continuous&&initialize){
        const core=paths.slice(start,end);
        const outer=paths.slice(0,start);
        // Activate the existing central geometry first, then expand radially.
        const radius=(p:SVGPathElement)=>{const b=p.getBBox();return Math.hypot(b.x+b.width/2-280,b.y+b.height/2-280)+Math.max(b.width,b.height)/2;};
        boot.fromTo(core.sort((a,b)=>radius(a)-radius(b)),{opacity:0},{opacity:1,duration:.4,stagger:{amount:.35},ease:'power2.out'},0);
        boot.fromTo(outer.sort((a,b)=>radius(a)-radius(b)),{opacity:0},{opacity:1,duration:.45,stagger:{amount:.65},ease:'power2.out'},.25);
        boot.fromTo(paths.slice(end),{opacity:0},{opacity:1,duration:.45,stagger:{amount:.22},ease:'power2.out'},.85);
      }else if(!continuous){
        // During pagination keep the shared perimeter fully visible.
        boot.fromTo(paths.slice(start,end),{opacity:.15},{opacity:1,duration:.48,stagger:{amount:.14},ease:'power2.out'},0);
      }
      const pulse=(n:number,at:number,duration=.85)=>{
        const p=paths[n];if(!p)return;
        const attr=p.getAttribute('fill')&&p.getAttribute('fill')!=='none'?'fill':'stroke';
        const base=p.getAttribute(attr);if(!base||base==='none')return;
        const alpha=attr==='stroke'?'stroke-opacity':'fill-opacity';
        const baseAlpha=p.getAttribute(alpha)||'1';
        loop.to(p,{attr:{[attr]:accent,[alpha]:1},duration:duration*.4,ease:'sine.inOut'},at);
        loop.to(p,{attr:{[attr]:base,[alpha]:baseAlpha},duration:duration*.6,ease:'sine.inOut'},at+duration*.4);
        if(base.toUpperCase()===accent){loop.to(p,{opacity:.45,duration:duration*.35,ease:'sine.inOut'},at);loop.to(p,{opacity:1,duration:duration*.65,ease:'sine.inOut'},at+duration*.35);}
      };
      // Single light packet following an existing contour, never a new route.
      const signal=(n:number,at:number,duration:number)=>{
        const source=paths[n];if(!source)return;
        const length=source.getTotalLength();if(length<1)return;
        const path=document.createElementNS(NS,'path');
        const tail=Math.min(36,length*.45);
        path.setAttribute('d',source.getAttribute('d')||'');
        path.setAttribute('fill','none');path.setAttribute('stroke',accent);
        path.setAttribute('stroke-width',String(Math.max(2.2,Number(source.getAttribute('stroke-width'))||1)));
        path.setAttribute('stroke-linecap','round');path.setAttribute('stroke-dasharray',tail+' '+(length+tail));
        path.setAttribute('stroke-dashoffset',String(tail));path.setAttribute('opacity','0');path.setAttribute('pointer-events','none');
        source.parentNode?.appendChild(path);extra.push(path);
        loop.fromTo(path,{attr:{'stroke-dashoffset':tail}},{attr:{'stroke-dashoffset':-length},duration,ease:'none',immediateRender:false},at);
        loop.to(path,{opacity:.95,duration:.16},at);
        loop.to(path,{opacity:0,duration:.22},at+duration-.22);
      };
      const outerArcs=paths.slice(156,158);
      const innerArcs=paths.slice(index===0?202:194,index===0?204:196);
      rings.to(outerArcs,{svgOrigin:origin,rotation:360,duration:30,ease:'none'},0);
      rings.to(innerArcs,{svgOrigin:origin,rotation:-360,duration:30,ease:'none'},0);
      switch(index){
        case 0:
          [223,224,218,216].forEach((n,j)=>pulse(n,.15+j*.48,1.15));
          [204,206,208,210,212,214].forEach((n,j)=>{signal(n,1.3+j*.38,.7);pulse(n+1,1.8+j*.38,.7);});
          break;
        case 1:
          [218,198,197,196].forEach((n,j)=>signal(n,.1+j*.68,2.1));
          [200,203,206,209,212,215].forEach((n,j)=>{signal(n,1.5+j*.35,.7);pulse(n+1,2+j*.35,.8);});
          pulse(220,.15,1);
          break;
        case 2:
          signal(205,.2,3.8);
          [206,208,212,210].forEach((n,j)=>pulse(n,.25+j*.95,1));
          pulse(214,4.1,1);
          break;
        case 3:
          [200,201,202,203,204,205,206,207].forEach((n,j)=>signal(n,.1+j*.23,.8));
          [208,209,210].forEach((n,j)=>signal(n,1+j*.35,1.5));
          signal(211,2.5,1.1);pulse(212,3.2,.9);pulse(214,3.4,1.2);pulse(222,3.9,.9);
          break;
        case 4:
          [196,197,198].forEach((n,j)=>signal(n,.15+j*.85,2.5));
          [200,204,208].forEach((n,j)=>pulse(n,.9+j*.85,1));
          pulse(219,3.7,1.1);pulse(220,4.1,.85);
          break;
        case 5:
          pulse(220,.05,.75);
          [201,207,213].forEach((n,j)=>{signal(n,.35+j*.85,2);pulse(n+2,1.55+j*.85,.8);pulse(n+4,2.1+j*.85,.85);});
          break;
      }
      loop.to({}, {duration:.01},5.99);
    },host);
    let visible=false,booted=continuous;
    const sync=()=>{const paused=!visible||document.hidden;boot.paused(paused||booted);loop.paused(paused||!booted);rings.paused(paused||!booted);};
    boot.eventCallback('onComplete',()=>{booted=true;sync();});
    const observer='IntersectionObserver' in window?new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.08}):null;
    if(observer)observer.observe(host);else{visible=true;sync();}
    document.addEventListener('visibilitychange',sync);
    return ()=>{observer?.disconnect();document.removeEventListener('visibilitychange',sync);ctx.revert();boot.kill();loop.kill();rings.kill();extra.forEach(e=>e.remove());};
  },[ref,index,continuous?true:ready,continuous]);
}

export function useCurriculumTransition(ref:RefObject<HTMLDivElement|null>,index:number,setIndex:Dispatch<SetStateAction<number>>){
  const busy=useRef(false);
  const transition=useRef<gsap.core.Timeline|null>(null);
  const pendingGhost=useRef<HTMLElement|null>(null);
  const directionRef=useRef(1);
  const discard=(node:HTMLElement|null)=>{
    node?.remove();
    if(pendingGhost.current===node)pendingGhost.current=null;
  };
  useLayoutEffect(()=>{
    const stage=ref.current;
    const ghost=pendingGhost.current;
    if(!stage||reduce()){discard(ghost);busy.current=false;return;}
    if(!busy.current||!ghost)return;
    const item=stage.querySelector<HTMLElement>('.curriculum__item:not(.curriculum__assembly-ghost)');
    if(!item){discard(ghost);busy.current=false;return;}
    const direction=directionRef.current;
    const width=item.offsetWidth,height=item.offsetHeight;
    const offset=Math.min(width*.09,42);
    const depth=Math.min(height*.055,37);
    const hud=stage.querySelector('.curriculum__hud');
    const art=item.querySelector('.module-card__art-layer');
    const tl=gsap.timeline({onComplete:()=>{discard(ghost);busy.current=false;}});
    transition.current=tl;
    // The incoming panel is fully opaque. A diagonal, shallow depth motion
    // docks it over the outgoing panel without a mask, flip or incoming fade.
    gsap.set(item,{zIndex:4,pointerEvents:'none'});
    tl.fromTo(item,{x:direction*offset,y:depth,scale:1,transformOrigin:'50% 50%'},{x:0,y:0,scale:1,duration:.86,ease:'sine.inOut',clearProps:'transform,transformOrigin,zIndex,pointerEvents'},0);
    tl.to(ghost,{x:-direction*offset*.8,y:-depth*.48,scale:1,duration:.68,ease:'sine.inOut'},0);
    tl.to(ghost,{opacity:0,duration:.34,ease:'sine.inOut'},.27);
    // Corners stay attached to their own panel; no competing local transforms.
    if(art)tl.fromTo(art,{opacity:.4,scale:.96},{opacity:1,scale:1,duration:.7,ease:'power2.out',clearProps:'transform,opacity'},.08);
    if(hud)tl.fromTo(hud,{opacity:.78,scale:.97,rotation:-2*direction},{opacity:1,scale:1,rotation:0,duration:.7,ease:'power2.out',clearProps:'transform,opacity'},0);
    return ()=>{tl.kill();discard(ghost);};
  },[index,ref]);
  useEffect(()=>()=>{transition.current?.kill();discard(pendingGhost.current);},[]);
  return (direction:number)=>{
    if(busy.current)return;
    const stage=ref.current;
    if(!stage||reduce()){setIndex(i=>(i+direction+6)%6);return;}
    const item=stage.querySelector<HTMLElement>('.curriculum__item:not(.curriculum__assembly-ghost)');
    if(!item){setIndex(i=>(i+direction+6)%6);return;}
    busy.current=true;
    directionRef.current=direction;
    const bounds=stage.getBoundingClientRect(),box=item.getBoundingClientRect();
    const ghost=item.cloneNode(true) as HTMLElement;
    ghost.classList.add('curriculum__assembly-ghost');
    ghost.setAttribute('aria-hidden','true');
    ghost.setAttribute('inert','');
    ghost.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    ghost.querySelectorAll<HTMLElement>('.module-card__corner').forEach(el=>{el.style.transform='none';el.style.opacity='1';el.style.visibility='hidden';});
    Object.assign(ghost.style,{position:'absolute',left:(box.left-bounds.left)+'px',top:(box.top-bounds.top)+'px',width:box.width+'px',height:box.height+'px',margin:'0',zIndex:'3',pointerEvents:'none',transform:'none',opacity:'1'});
    stage.appendChild(ghost);
    pendingGhost.current=ghost;
    setIndex(i=>(i+direction+6)%6);
  };
}

export function useDossierMotion(ref:RefObject<HTMLElement|null>,shown:boolean,setShown:Dispatch<SetStateAction<boolean>>){
  const busy=useRef(false);
  const timeline=useRef<gsap.core.Timeline|null>(null);
  useLayoutEffect(()=>{
    const card=ref.current;
    if(!card||reduce()){busy.current=false;return;}
    if(!busy.current)return;
    const face=card.querySelector(shown?'.module-card__back':'.module-card__front');
    const corners=card.querySelectorAll('.module-card__corner');
    const tl=gsap.timeline({onComplete:()=>{busy.current=false;}});
    timeline.current=tl;
    if(face)tl.fromTo(face,{opacity:0},{opacity:1,duration:.18},0);
    if(shown){
      tl.fromTo(card.querySelectorAll('.module-card__topics > div'),{opacity:0,y:9},{opacity:1,y:0,duration:.24,stagger:.045,ease:'power2.out'},.04);
    }
    tl.to(corners,{x:0,y:0,duration:.42,ease:'sine.inOut'},0);
    return ()=>{tl.kill();};
  },[shown,ref]);
  useEffect(()=>()=>{timeline.current?.kill();},[]);
  return (next:boolean)=>{
    if(next===shown||busy.current)return;
    const card=ref.current;
    if(!card||reduce()){setShown(next);return;}
    busy.current=true;
    const tl=gsap.timeline({onComplete:()=>setShown(next)});
    timeline.current=tl;
    tl.to(card.querySelectorAll('.module-card__corner'),{x:i=>i===0||i===2?-5:5,y:i=>i<2?-5:5,duration:.32,ease:'sine.inOut'},0);
    tl.to(card.querySelector(shown?'.module-card__back':'.module-card__front'),{opacity:0,duration:.16},0);
  };
}
