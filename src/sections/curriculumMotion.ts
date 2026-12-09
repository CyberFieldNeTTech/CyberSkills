import { useEffect, useLayoutEffect, useRef, type RefObject, type Dispatch, type SetStateAction } from 'react';
import { gsap } from 'gsap';

const reduce=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS='http://www.w3.org/2000/svg';
const origin='280 280';
const accent='#DB7053';

export function useCurriculumHud(ref:RefObject<HTMLDivElement|null>,index:number){
  useLayoutEffect(()=>{
    const host=ref.current,svg=host?.querySelector('svg');
    if(!host||!svg||reduce())return;
    const paths=Array.from(svg.querySelectorAll<SVGPathElement>('path')).filter(p=>!p.closest('defs'));
    const ctx=gsap.context(()=>{
      const boot=gsap.timeline({paused:true});
      const loop=gsap.timeline({paused:true,repeat:-1});
      const extra:SVGElement[]=[];
      const coreStart=index===0?204:196;
      const coreEnd=[225,224,216,224,222,223][index];
      const core=paths.slice(coreStart,coreEnd);
      const outer=paths.slice(0,coreStart);
      // The original artwork is never scaled, distorted or thickened.
      boot.fromTo(outer,{opacity:.12},{opacity:1,duration:.48,stagger:{amount:.55},ease:'power2.out'},0);
      boot.fromTo(core,{opacity:0},{opacity:1,duration:.42,stagger:{amount:.34},ease:'power2.out'},.52);
      const labels=paths.slice(coreEnd).filter(p=>p.hasAttribute('fill')&&!p.hasAttribute('stroke'));
      boot.fromTo(labels,{opacity:0},{opacity:1,duration:.16,stagger:.07,ease:'steps(4)'},.86);
      boot.to({}, {duration:.01},1.49);
      const glow=(n:number,at:number,duration=.75)=>{
        const p=paths[n];if(!p)return;
        loop.to(p,{opacity:.48,duration:duration*.4,ease:'sine.inOut'},at);
        loop.to(p,{opacity:1,duration:duration*.6,ease:'sine.inOut'},at+duration*.4);
      };
      // Signals follow the exact source path, with no change to its geometry.
      const signal=(n:number,at:number,duration:number,reverse=false)=>{
        const source=paths[n];if(!source)return;
        const length=source.getTotalLength();if(length<1)return;
        const dot=document.createElementNS(NS,'circle');
        dot.setAttribute('r','2.3');dot.setAttribute('fill',accent);dot.setAttribute('opacity','0');dot.setAttribute('pointer-events','none');
        source.parentNode?.appendChild(dot);extra.push(dot);
        const state={v:reverse?length:0};
        const render=()=>{const p=source.getPointAtLength(state.v);dot.setAttribute('cx',String(p.x));dot.setAttribute('cy',String(p.y));};
        render();
        loop.fromTo(state,{v:reverse?length:0},{v:reverse?0:length,duration,ease:'none',immediateRender:false,onUpdate:render},at);
        loop.to(dot,{opacity:1,duration:.15},at);
        loop.to(dot,{opacity:0,duration:.18},at+duration-.18);
      };
      // Quiet outer motion, limited to the independent ring arcs.
      const rings=paths.slice(156,158);
      const inner=paths.slice(index===0?202:194,index===0?204:196);
      if(rings.length)loop.to(rings,{svgOrigin:origin,rotation:360,duration:16,ease:'none'},0);
      if(inner.length)loop.to(inner,{svgOrigin:origin,rotation:-360,duration:16,ease:'none'},0);
      switch(index){
        case 0:
          [0,8].forEach(t=>{
            glow(223,t+.1);glow(224,t+.5);glow(218,t+.9);glow(216,t+1.3);
            [204,206,208,210,212,214].forEach((n,j)=>{signal(n,t+1.8+j*.55,.55);glow(n+1,t+2.25+j*.55);});
          });
          break;
        case 1:
          [0,8].forEach(t=>{
            [218,198,197,196].forEach((n,j)=>glow(n,t+.35+j*.55,1));
            [200,203,206,209,212,215].forEach((n,j)=>{signal(n,t+2.6+j*.4,.65);glow(n+1,t+3+j*.4);glow(n+2,t+3.1+j*.4);});
          });
          break;
        case 2:
          [0,8].forEach(t=>{
            signal(205,t+.5,4.4);
            const route=paths[205];
            if(route){
              const points=[[214.044,280],[247.645,220.266],[345.955,280],[313.6,327.289]];
              const lengths=points.map((p,j)=>Math.hypot(points[(j+1)%4][0]-p[0],points[(j+1)%4][1]-p[1]));
              let passed=0;const total=lengths.reduce((sum,v)=>sum+v,0);
              [206,208,212,210].forEach((n,j)=>{glow(n,t+.5+4.4*passed/total,.65);passed+=lengths[j];});
            }
          });
          break;
        case 3:{
          const beam=document.createElementNS(NS,'path');
          beam.setAttribute('d','M280 280L280 173A107 107 0 0 1 312 178Z');
          beam.setAttribute('fill',accent);beam.setAttribute('fill-opacity','.11');beam.setAttribute('stroke','none');beam.setAttribute('opacity','0');beam.setAttribute('pointer-events','none');
          paths[196]?.parentNode?.insertBefore(beam,paths[196]);extra.push(beam);
          [0,8].forEach(t=>{
            loop.fromTo(beam,{rotation:0,opacity:0},{svgOrigin:origin,rotation:360,opacity:1,duration:4,ease:'none',immediateRender:false},t);
            loop.to(beam,{opacity:0,duration:.25},t+4);
            [214,218,216,220].forEach((n,j)=>glow(n,t+.5+j, .65));
            loop.fromTo([paths[211],paths[212]],{opacity:.15},{opacity:1,duration:.55,ease:'power2.out',immediateRender:false},t+4.2);
          });
          break;
        }
        case 4:
          [0,8].forEach(t=>{
            [196,197,198].forEach((n,j)=>glow(n,t+.3+j*.5,1.1));
            [199,203,207].forEach((n,j)=>{signal(n,t+2+j*.45,1,true);glow(n+1,t+2+j*.45);glow(n+2,t+2.7+j*.45);});
            glow(219,t+3.9);glow(220,t+4.2);
          });
          break;
        case 5:
          [0,8].forEach(t=>{
            glow(220,t+.1);
            [201,207,213].forEach((n,j)=>{
              const start=t+.6+j*.95;
              signal(n,start,1.65);glow(n+2,start+1.1,.55);glow(n+4,start+1.65,.85);
            });
          });
          break;
      }
      loop.to({}, {duration:.01},15.99);
      let visible=false,booted=false;
      boot.eventCallback('onComplete',()=>{booted=true;loop.paused(!visible||document.hidden);});
      const sync=()=>{
        const paused=!visible||document.hidden;
        if(!booted)boot.paused(paused);
        else loop.paused(paused);
      };
      const observer='IntersectionObserver' in window?new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.08}):null;
      if(observer)observer.observe(host);else{visible=true;sync();}
      document.addEventListener('visibilitychange',sync);
      return ()=>{observer?.disconnect();document.removeEventListener('visibilitychange',sync);boot.kill();loop.kill();extra.forEach(e=>e.remove());};
    },host);
    return ()=>ctx.revert();
  },[ref,index]);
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
