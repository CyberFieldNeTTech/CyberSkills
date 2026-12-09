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
      // Keep the source artwork stationary and at its original stroke width.
      const glow=(n:number,at:number,duration=2)=>{
        const p=paths[n];if(!p)return;
        const attr=p.getAttribute('stroke')&&p.getAttribute('stroke')!=='none'?'stroke':'fill';
        const base=p.getAttribute(attr);if(!base||base==='none')return;
        if(base.toUpperCase()===accent){
          loop.to(p,{opacity:.78,duration:duration*.5,ease:'sine.inOut'},at);
          loop.to(p,{opacity:1,duration:duration*.5,ease:'sine.inOut'},at+duration*.5);
        }else{
          loop.to(p,{[attr]:accent,duration:duration*.5,ease:'sine.inOut'},at);
          loop.to(p,{[attr]:base,duration:duration*.5,ease:'sine.inOut'},at+duration*.5);
        }
      };
      // A soft tapered signal sampled directly from the original path.
      // No extra dots, invented routes, resizing or changes to source strokes.
      const signal=(n:number,at:number,duration:number,reverse=false)=>{
        const source=paths[n];if(!source)return;
        const length=source.getTotalLength();if(length<1)return;
        const tail=Math.min(34,length*.32);
        const stroke=Math.max(.85,Number(source.getAttribute('stroke-width'))||1);
        const pieces=Array.from({length:10},()=>{
          const p=document.createElementNS(NS,'path');
          p.setAttribute('fill','none');p.setAttribute('stroke',accent);p.setAttribute('stroke-width',String(stroke));
          p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.setAttribute('opacity','0');p.setAttribute('pointer-events','none');
          source.parentNode?.appendChild(p);extra.push(p);return p;
        });
        const state={distance:0};
        const draw=()=>{
          const fade=Math.min(1,state.distance/(tail*.7),Math.max(0,(length+tail-state.distance)/(tail*.7)));
          pieces.forEach((p,j)=>{
            const end=state.distance-j*tail/pieces.length,start=end-tail/pieces.length-.25;
            if(end<=0||start>=length){p.setAttribute('opacity','0');return;}
            const a=Math.max(0,start),b=Math.min(length,end),steps=Math.max(2,Math.ceil((b-a)/.45));
            let d='';
            for(let k=0;k<=steps;k++){
              const v=a+(b-a)*k/steps,q=source.getPointAtLength(reverse?length-v:v);
              d+=(k?'L':'M')+q.x+' '+q.y;
            }
            p.setAttribute('d',d);p.setAttribute('opacity',String(.85*fade*Math.pow(1-j/pieces.length,1.35)));
          });
        };
        loop.fromTo(state,{distance:0},{distance:length+tail,duration,ease:'none',immediateRender:false,onUpdate:draw},at);
      };
      // Slow independent ring motion; keep calibration marks and all core geometry fixed.
      const rings=paths.slice(156,158);
      const inner=paths.slice(index===0?202:194,index===0?204:196);
      if(rings.length)loop.to(rings,{svgOrigin:origin,rotation:360,duration:40,ease:'none'},0);
      if(inner.length)loop.to(inner,{svgOrigin:origin,rotation:-360,duration:40,ease:'none'},0);
      // Three short active phases, separated by generous idle intervals.
      [1,14.3,27.6].forEach(t=>{
        switch(index){
          case 0:
            [223,224,218,216].forEach((n,j)=>glow(n,t+j*.65,2.4));
            break;
          case 1:
            [218,198,197,196].forEach((n,j)=>signal(n,t+j*.75,3.8));
            break;
          case 2:
            signal(205,t,6.8);
            break;
          case 3:
            // Reveal the scan and target with a low-contrast, smoothly faded beam.
            {
              const beam=document.createElementNS(NS,'path');
              beam.setAttribute('d','M280 280L280 173A107 107 0 0 1 312 178Z');
              beam.setAttribute('fill',accent);beam.setAttribute('fill-opacity','.075');beam.setAttribute('stroke','none');beam.setAttribute('opacity','0');beam.setAttribute('pointer-events','none');
              paths[196]?.parentNode?.insertBefore(beam,paths[196]);extra.push(beam);
              loop.fromTo(beam,{rotation:0},{svgOrigin:origin,rotation:360,duration:6,ease:'none',immediateRender:false},t);
              loop.to(beam,{opacity:1,duration:1.2,ease:'sine.inOut'},t);
              loop.to(beam,{opacity:0,duration:1.2,ease:'sine.inOut'},t+4.8);
              glow(214,t+1.1,2.2);signal(211,t+2,2.2);glow(212,t+3.8,2);
            }
            break;
          case 4:
            [196,197,198].forEach((n,j)=>signal(n,t+j*.85,3.6));
            glow(219,t+4.5,2.2);
            break;
          case 5:
            [201,207,213].forEach((n,j)=>{
              const start=t+j*1.05;
              signal(n,start,3.4);glow(n+2,start+2.3,1.8);glow(n+4,start+3.1,2);
            });
            break;
        }
      });
      loop.to({}, {duration:.01},39.99);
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
