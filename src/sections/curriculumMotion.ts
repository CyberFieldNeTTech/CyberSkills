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
      const loop=gsap.timeline({repeat:-1,paused:true});
      const rings=paths.slice(156,158);
      const inner=paths.slice(index===0?202:194,index===0?204:196);
      // The calibration scale and technical typography remain stationary.
      const rotate=(ps:SVGPathElement[],angle:number,duration:number)=>{if(ps.length){loop.to(ps,{svgOrigin:origin,rotation:angle*.28,duration:duration/2,ease:'sine.inOut'},0);loop.to(ps,{rotation:0,duration:duration/2,ease:'sine.inOut'},duration/2);}};
      const pulse=(p:SVGPathElement|undefined,at:number,scale=2.15)=>{
        if(!p)return;
        loop.to(p,{transformOrigin:'50% 50%',scale:1+(scale-1)*1.6,duration:.28,ease:'sine.out'},at);
        loop.to(p,{scale:1,duration:.65,ease:'sine.inOut'},at+.28);
      };
      const highlight=(p:SVGPathElement|undefined,at:number)=>{
        if(!p)return;
        const w=Number(p.getAttribute('stroke-width')||1);
        loop.to(p,{strokeWidth:w+3.1,duration:.35,ease:'sine.out'},at);
        loop.to(p,{strokeWidth:w,duration:.7,ease:'sine.inOut'},at+.35);
      };
      const extra:SVGElement[]=[];
      const travel=(d:string,at:number,duration:number)=>{
        const route=document.createElementNS(NS,'path');
        route.setAttribute('d',d);route.setAttribute('fill','none');route.setAttribute('stroke','none');svg.appendChild(route);
        const dot=document.createElementNS(NS,'circle');dot.setAttribute('r','5.2');dot.setAttribute('fill',accent);dot.setAttribute('opacity','0');svg.appendChild(dot);extra.push(route,dot);
        const length=route.getTotalLength(),state={v:0};
        loop.set(dot,{opacity:0},at);
        loop.to(dot,{opacity:1,duration:.15},at);
        loop.fromTo(state,{v:0},{v:length,duration,ease:'none',immediateRender:false,onUpdate:()=>{const p=route.getPointAtLength(state.v);dot.setAttribute('cx',String(p.x));dot.setAttribute('cy',String(p.y));}},at);
        loop.to(dot,{opacity:0,duration:.2},at+duration-.2);
      };
      // Short bright segments travel on the original stroked paths, not on invented geometry.
      const trace=(p:SVGPathElement|undefined,at:number,duration:number)=>{
        if(!p||!p.hasAttribute('stroke'))return;
        const d=p.getAttribute('d');if(!d)return;
        const line=document.createElementNS(NS,'path');
        line.setAttribute('d',d);line.setAttribute('fill','none');line.setAttribute('stroke',accent);line.setAttribute('stroke-width','3.6');line.setAttribute('stroke-linecap','round');line.setAttribute('opacity','0');
        svg.appendChild(line);extra.push(line);
        const length=line.getTotalLength();if(length<1)return;
        const segment=Math.min(35,length*.45);
        loop.set(line,{strokeDasharray:segment+' '+(length+segment),strokeDashoffset:segment,opacity:1},at);
        loop.to(line,{strokeDashoffset:-length,duration,ease:'none'},at);
        loop.set(line,{opacity:0},at+duration);
      };
      switch(index){
        case 0:
          rotate(rings,360,12);rotate(inner,-360,12);
          [0,4,8].forEach(t=>{pulse(paths[223],t+.2,1.35);highlight(paths[224],t+.55);trace(paths[224],t+.2,.65);trace(paths[225],t+1.25,.65);trace(paths[230],t+2,.65);travel('M280 280L280 145L184.085 184.085',t+.7,1.2);pulse(paths[227],t+1.9);pulse(paths[232],t+2.2);});
          break;
        case 1:
          rotate(rings,-360,12);rotate(inner,360,12);
          [0,6].forEach(t=>{
            [202,205,208,211,214,217].forEach((n,j)=>{const p=paths[n];if(!p)return;loop.to(p,{svgOrigin:origin,scale:1.22,duration:.6,ease:'sine.inOut'},t+j*.16);loop.to(p,{scale:1,duration:.8,ease:'sine.inOut'},t+1.4+j*.12);highlight(p,t+j*.22+.5);trace(p,t+j*.19+.35,.65);});
            [221,222,223].forEach((n,j)=>pulse(paths[n],t+2.4+j*.28));pulse(paths[220],t+3.4,1.8);
          });
          break;
        case 2:
          rotate(rings,360,12);rotate(inner,-360,12);
          [0,4,8].forEach(t=>{
            travel('M214.044 280L247.645 220.266L345.955 280L313.6 327.289L214.044 280',t,3.2);
            [206,208,212,210].forEach((n,j)=>pulse(paths[n],t+j*.8,1.65));
            [201,202,203,204].forEach((n,j)=>{highlight(paths[n],t+j*.8);trace(paths[n],t+j*.8,.75);});
          });
          break;
        case 3:{
          rotate(rings,360,12);rotate(inner,-360,12);
          const beam=document.createElementNS(NS,'path');beam.setAttribute('d','M280 280L280 73A207 207 0 0 1 338 81Z');beam.setAttribute('fill',accent);beam.setAttribute('fill-opacity','.13');beam.setAttribute('stroke',accent);beam.setAttribute('stroke-width','0.65');beam.setAttribute('stroke-opacity','.85');svg.appendChild(beam);extra.push(beam);
          loop.to(beam,{svgOrigin:origin,rotation:720,duration:12,ease:'none'},0);
          [0,6].forEach(t=>{[214,218,216,220].forEach((n,j)=>{const p=paths[n];if(!p)return;const b=p.getBBox();const angle=(Math.atan2(b.x+b.width/2-280,280-b.y-b.height/2)*180/Math.PI+360)%360;pulse(p,t+angle/60,1.45);});pulse(paths[222],t+.1,1.3);trace(paths[211],t+.15,1.1);trace(paths[212],t+1.2,.55);});
          break;
        }
        case 4:
          [0,6].forEach(t=>{
            [rings,inner,paths.slice(200,211)].forEach((ps,j)=>{loop.to(ps,{svgOrigin:origin,scale:1.06+j*.075,duration:1.05,ease:'sine.inOut'},t+j*.18);loop.to(ps,{scale:1,duration:1.15,ease:'sine.inOut'},t+2.15+j*.12);});
            [200,204,208].forEach((n,j)=>{highlight(paths[n],t+1+j*.35);trace(paths[n],t+1+j*.35,.7);});
            [[280,207.822],[342.508,316.089],[217.492,316.089]].forEach(([x,y],j)=>travel('M'+x+' '+y+'L280 280',t+2+j*.25,1.2));
            pulse(paths[220],t+3.6,1.8);highlight(paths[219],t+3.6);
          });
          break;
        case 5:
          rotate(rings,360,12);rotate(inner,-360,12);
          [0,6].forEach(t=>{
            [224,280,336].forEach((y,j)=>{travel('M185.423 280L245 280L245 '+y+'H362.134',t+j*.4,1.75);highlight(paths[203+j*6],t+1+j*.4);trace(paths[203+j*6],t+.85+j*.4,.65);pulse(paths[205+j*6],t+1.65+j*.4);});
            pulse(paths[220],t+.1,1.6);highlight(paths[222],t+3.2);
            loop.to(rings,{svgOrigin:origin,scale:1.045,duration:.6,ease:'sine.inOut'},t+3.5);
            loop.to(rings,{scale:1,duration:.85,ease:'sine.inOut'},t+4.1);
          });
          break;
      }
      loop.to({}, {duration:.01},11.99);
      let visible=false;
      const sync=()=>loop.paused(!visible||document.hidden);
      const observer='IntersectionObserver' in window?new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync();},{threshold:.08}):null;
      if(observer)observer.observe(host);else{visible=true;sync();}
      document.addEventListener('visibilitychange',sync);
      return ()=>{observer?.disconnect();document.removeEventListener('visibilitychange',sync);loop.kill();extra.forEach(e=>e.remove());};
    },host);
    return ()=>ctx.revert();
  },[ref,index]);
}

export function useCurriculumTransition(ref:RefObject<HTMLDivElement|null>,index:number,setIndex:Dispatch<SetStateAction<number>>){
  const busy=useRef(false);
  const ghosts=useRef<HTMLElement[]>([]);
  const clearGhosts=()=>{ghosts.current.forEach(n=>n.remove());ghosts.current=[];};
  useLayoutEffect(()=>{
    const stage=ref.current;
    if(!stage||reduce()){clearGhosts();busy.current=false;return;}
    if(!busy.current)return;
    const art=stage.querySelector('.curriculum__hud'),card=stage.querySelector('.curriculum__item');
    const tl=gsap.timeline({onComplete:()=>{clearGhosts();busy.current=false;}});
    if(art)tl.fromTo(art,{scale:.96,opacity:0,rotation:-3},{scale:1,opacity:1,rotation:0,duration:.46,ease:'power2.out'},0);
    if(card)tl.fromTo(card,{opacity:0},{opacity:1,duration:.38,ease:'sine.inOut'},0);
    tl.to(ghosts.current,{opacity:0,duration:.46,ease:'sine.inOut'},0);
    return ()=>{tl.kill();clearGhosts();};
  },[index,ref]);
  useEffect(()=>()=>{clearGhosts();},[]);
  return (direction:number)=>{
    if(busy.current)return;
    const stage=ref.current;
    if(!stage||reduce()){setIndex(i=>(i+direction+6)%6);return;}
    busy.current=true;
    const bounds=stage.getBoundingClientRect();
    const nodes=stage.querySelectorAll<HTMLElement>('.curriculum__illustration,.curriculum__item');
    nodes.forEach((node,i)=>{
      const clone=node.cloneNode(true) as HTMLElement,b=node.getBoundingClientRect();
      clone.classList.add('curriculum__transition-ghost');
      clone.setAttribute('aria-hidden','true');clone.setAttribute('inert','');
      // Keep SVG clip references unique while outgoing and incoming illustrations overlap.
      const ids=new Map<string,string>();
      clone.querySelectorAll('[id]').forEach((el,j)=>{const id=el.id;const next='curriculum-ghost-'+i+'-'+j;ids.set(id,next);el.id=next;});
      clone.querySelectorAll('*').forEach(el=>{Array.from(el.attributes).forEach(attr=>{let value=attr.value;ids.forEach((next,id)=>{value=value.split('url(#'+id+')').join('url(#'+next+')');if(value==='#'+id)value='#'+next;});if(value!==attr.value)el.setAttribute(attr.name,value);});});
      Object.assign(clone.style,{position:'absolute',left:(b.left-bounds.left)+'px',top:(b.top-bounds.top)+'px',width:b.width+'px',height:b.height+'px',margin:'0',zIndex:'3',pointerEvents:'none'});
      stage.appendChild(clone);ghosts.current.push(clone);
    });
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
    tl.to(corners,{x:0,y:0,duration:.25,ease:'power2.out'},.06);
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
    tl.to(card.querySelectorAll('.module-card__corner'),{x:i=>i===0||i===2?-5:5,y:i=>i<2?-5:5,duration:.15,ease:'power2.out'},0);
    tl.to(card.querySelector(shown?'.module-card__back':'.module-card__front'),{opacity:0,duration:.16},0);
  };
}
