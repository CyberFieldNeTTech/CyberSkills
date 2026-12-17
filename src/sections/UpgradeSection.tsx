import { Fragment, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { gsap } from 'gsap';
import { useTranslation } from 'react-i18next';
import TechnicalRows from '../components/TechnicalRows';
import HeroDecode from '../components/HeroDecode';
import TextType from '../components/TextType';
import background from '../assets/upgrade/background.svg';
import art0 from '../assets/upgrade/01.svg?raw';
import art1 from '../assets/upgrade/02.svg?raw';
import art2 from '../assets/upgrade/03.svg?raw';
import art3 from '../assets/upgrade/04.svg?raw';
import art4 from '../assets/upgrade/05.svg?raw';
import art5 from '../assets/upgrade/06.svg?raw';
import art6 from '../assets/upgrade/07.svg?raw';
import art7 from '../assets/upgrade/08.svg?raw';
import useUpgradeMobileSequence, { type UpgradeMobilePhase } from './useUpgradeMobileSequence';
import './UpgradeSection.scss';

const arts=[art0,art1,art2,art3,art4,art5,art6,art7].map((svg,i)=>svg.replace(/\bid="([^"]+)"/g,(_,id)=>'id="upg-'+i+'-'+id+'"').replace(/url\(#([^)]*)\)/g,(_,id)=>'url(#upg-'+i+'-'+id+')').replace(/(?:xlink:)?href="#([^"]+)"/g,match=>match.replace('#','#upg-'+i+'-')));
const cards=[
 {x:260,row:0,tone:'dark',title:'Опануєш',en:'Master',copy:'Основи кібербезпеки, мереж\nта сучасні методи захисту\nцифрових систем і ресурсів.',enCopy:'Cybersecurity and network fundamentals, and modern methods of protecting digital systems and resources.'},
 {x:980,row:0,tone:'light',title:'Отримаєш',en:'Gain',copy:'Практичний досвід роботи\nз кіберзагрозами, атаками\nта реальними сценаріями.',enCopy:'Practical experience with cyber threats, attacks and real-world scenarios.'},
 {x:1340,row:0,tone:'blue',title:'Навчишся',en:'Learn',copy:'Виявляти вразливості\nта розробляти стратегії\nкіберзахисту для бізнесу.',enCopy:'Identify vulnerabilities and develop cyber defense strategies for businesses.'},
 {x:620,row:1,tone:'dark',title:'Зможеш',en:'Validate',copy:'Підтвердити свої навички\nсертифікатом та доповнити\nпортфоліо реальним кейсом.',enCopy:'Validate your skills with a certificate and add a real case to your portfolio.'},
 {x:1340,row:1,tone:'accent',title:'Матимеш',en:'Access',copy:'Доступ до спільноти\nекспертів, нових вакансій\nта кар’єрної підтримки.',enCopy:'Access an expert community, new job opportunities and career support.'},
 {x:260,row:2,tone:'blue',title:'Систематизуєш',en:'Systematize',copy:'Знання та практичні навички\nдля побудови комплексного\nзахисту цифрових ресурсів.',enCopy:'Organize knowledge and practical skills to build comprehensive protection for digital resources.'},
 {x:980,row:2,tone:'dark',title:'Вмітимеш',en:'Respond',copy:'Виявляти кіберінциденти,\nреагувати на кіберзагрози\nта працювати в команді.',enCopy:'Identify cyber incidents, respond to threats and work as a team.'},
 {x:1340,row:2,tone:'light',title:'Потрапиш',en:'Connect',copy:'У професійне середовище\nдля обміну досвідом, нових\nзнайомств та розвитку.',enCopy:'Join a professional environment for sharing experience, networking and growth.'},
] as const;

const tech=[
 [483,40,['SYSTEM UPGRADE','[ CF-NET / EVOLUTION ]']],
 [1045,40,['UPGRADE MODULES : 008','SYSTEM : ACTIVE']],
 [1450,40,['STAGE : RESULT','STATUS : ONLINE']],
 [92,290,['KNOWLEDGE','EXPANSION','','CORE :','ENHANCED']],
 [92,690,['SKILL','EVOLUTION','','PROCESS :','ACTIVE']],
 [1730,290,['COMPETENCE','DEVELOPMENT','','LEVEL :','NEXT']],
 [1730,690,['CAREER','TRAJECTORY','','VECTOR :','FORWARD']],
 [800,947,['[ UPGRADE SEQUENCE / 001—008 ]']],
] as const;
const mobileTech=[
 ['left',['SYSTEM','UPGRADE','','','[ CF-NET /','EVOLUTION ]']],
 ['right',['STAGE :     RESULT','MODE :      ADVANCED','STATUS :    ONLINE']],
 ['bottom',['COMPETENCE','DEVELOPMENT','','LEVEL :','NEXT']],
] as const;

const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};

function UpgradeCard({i,active,english,mobilePhase,mobileCue}:{i:number;active:boolean;english:boolean;mobilePhase?:UpgradeMobilePhase;mobileCue?:boolean}){
 const c=cards[i],title=english?c.en:c.title,copy=english?c.enCopy:c.copy;
 const artRef=useRef<HTMLSpanElement>(null);
 const mobile=mobilePhase!==undefined,instant=mobilePhase==='instant';
 useLayoutEffect(()=>{
  const root=artRef.current,svg=root?.querySelector('svg');
  if(!root||!svg||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const paths=Array.from(svg.querySelectorAll('path'));
  const NS='http://www.w3.org/2000/svg';
  const overlay=document.createElementNS(NS,'g');
  overlay.setAttribute('pointer-events','none');svg.appendChild(overlay);
  const observe=mobile&&typeof IntersectionObserver!=='undefined';
  const cycle=gsap.timeline({repeat:-1,repeatDelay:.65,delay:i*.13,paused:observe});
  const color=i===4?'#EFF4F3':'#DB7053';
  // A moving segment follows the original path geometry. The source remains intact.
  const travel=(index:number,at:number,duration:number,from=0,to=1)=>{
   const p=paths[index];if(!p)return;
   const length=p.getTotalLength();if(length<1)return;
   const dot=document.createElementNS(NS,'rect');dot.setAttribute('width','4');dot.setAttribute('height','4');dot.setAttribute('fill',color);dot.setAttribute('opacity','0');overlay.appendChild(dot);
   if(mobile){
    const cue={progress:0};
    cycle.fromTo(cue,{progress:0},{progress:1,duration,ease:'none',immediateRender:false,onUpdate:()=>{
     const t=cue.progress,q=p.getPointAtLength(length*(from+(to-from)*t));
     dot.setAttribute('x',String(q.x-2));dot.setAttribute('y',String(q.y-2));
     dot.setAttribute('opacity',String(.48*smooth(Math.min(t/.18,(1-t)/.22))));
    }},at);
    return;
   }
   const v={p:from};
   const update=()=>{const q=p.getPointAtLength(length*v.p);dot.setAttribute('x',String(q.x-2));dot.setAttribute('y',String(q.y-2));};
   cycle.set(dot,{attr:{opacity:.60}},at).fromTo(v,{p:from},{p:to,duration,ease:'none',onUpdate:update,immediateRender:false},at).set(dot,{attr:{opacity:0}},at+duration);
  };
  const trace=(index:number,at:number,duration:number)=>{
   const p=paths[index];if(!p)return;
   const length=p.getTotalLength();if(length<1)return;
   const line=document.createElementNS(NS,'path');line.setAttribute('d',p.getAttribute('d')||'');line.setAttribute('fill','none');line.setAttribute('stroke',color);line.setAttribute('stroke-width','1.2');line.setAttribute('stroke-dasharray',length+' '+length);line.setAttribute('stroke-dashoffset',String(length));line.setAttribute('opacity','0');overlay.appendChild(line);
   if(mobile){
    const cue={progress:0};
    cycle.fromTo(cue,{progress:0},{progress:1,duration:duration+.23,ease:'none',immediateRender:false,onUpdate:()=>{
     const t=cue.progress;
     line.setAttribute('stroke-dashoffset',String(length*(1-smooth(t))));
     line.setAttribute('opacity',String(.43*smooth(Math.min(t/.22,(1-t)/.3))));
    }},at);
    return;
   }
   cycle.set(line,{attr:{opacity:.55, 'stroke-dashoffset':length}},at).to(line,{attr:{'stroke-dashoffset':0},duration,ease:'none'},at).to(line,{attr:{opacity:0},duration:.3},at+duration+.15);
  };
  switch(i){
   case 0:travel(10,0,1.9);trace(10,0,1.9);break;
   case 1:[1,2,3,5,6,7].forEach((n,j)=>{travel(n,j*.12,.85,0,.5);travel(n,.95+j*.12,.85,1,.5);});trace(4,1.95,.65);break;
   case 2:travel(71,0,2.3);trace(71,0,2.3);break;
   case 3:[2,3,4,5,6].forEach((n,j)=>trace(n,j*.28,.48));break;
   case 4:travel(6,0,1.9);[1,2,3,4,5,7].forEach((n,j)=>trace(n,.12+j*.29,.44));break;
   case 5:[5,8,11,14].forEach((n,j)=>travel(n,j*.38,1.15));break;
   case 6:travel(3,0,1.55);[1,2,4,5].forEach((n,j)=>travel(n,.45+j*.24,1.2));break;
   case 7:[1,2,3,4].forEach((n,j)=>travel(n,j*.1,.85));[5,7,9].forEach((n,j)=>travel(n,1.18+j*.09,1.05));break;
  }
  cycle.timeScale(.25);
  const observer=observe?new IntersectionObserver(([entry])=>{if(entry.isIntersecting)cycle.resume();else cycle.pause();}):undefined;
  observer?.observe(root);
  return()=>{observer?.disconnect();cycle.kill();overlay.remove();};
 },[i,mobile]);
 return <article className={'upgrade__card tone-'+c.tone+(active?' is-active':'')} data-cursor-theme={c.tone==='dark'?'dark':'light'} data-mobile-phase={mobilePhase} data-mobile-cue={mobileCue||undefined}>
  <span className="upgrade__code">UPG {String(i+1).padStart(3,'0')}</span>
  <span ref={artRef} className="upgrade__art" aria-hidden="true" dangerouslySetInnerHTML={{__html:arts[i]}}/>
  <h3>{instant?title:<HeroDecode text={title} active={active} delay={mobile?570:720} step={mobile?17:28} interval={mobile?24:40} scrambleTime={mobile?100:160} highlight={false} noiseColor={c.tone==='dark'?'#AFC3CC':'#607986'}/>}</h3>
  <div className="upgrade__copy"><TextType text={copy} active={active&&!instant} initialVisible={instant?Array.from(copy).length:0} initialDelay={mobile?790:1120} typingSpeed={mobile?9:16}/></div>
 </article>
}
export default function UpgradeSection({assemblyActive}:{assemblyActive:boolean}){
 const {i18n}=useTranslation(),english=i18n.resolvedLanguage==='en';
 const section=useRef<HTMLElement>(null),viewport=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),surface=useRef<HTMLCanvasElement>(null);
 const [mask,setMask]=useState(0);
 const mobileSequence=useUpgradeMobileSequence(section,assemblyActive);
 useLayoutEffect(()=>{
  const root=section.current,view=viewport.current,design=stage.current,canvas=surface.current;
  if(!root||!view||!design||!canvas)return;
  const nodes=Array.from(design.querySelectorAll<HTMLElement>('.upgrade__card'));
  const mobile=matchMedia('(max-width:1000px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=false,raf=0,current=0,target=0,bits=0,previous=0;
  let engine:ReturnType<typeof import('../portal-3d/upgrade-engine.js').mountUpgradeFlow>|undefined;
  const measure=()=>{design.style.setProperty('--stage-scale',String(Math.min(view.clientWidth/1920,view.clientHeight/1002)));};
  const read=()=>{const start=root.getBoundingClientRect().top+scrollY;target=clamp((scrollY-start)/Math.max(1,root.offsetHeight-view.offsetHeight))*8.6;};
  // Four spatial stations, two inward-facing panels at each station.
  // Camera travels down the centre; panel yaw is a genuine perspective transform.
  const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
  const stationSpacing=870;
  const world=cards.map((_,i)=>({x:(i%2===0?-1:1)*(465+(i%3)*22),y:[95,-85,-65,105,110,-75,-60,90][i],z:-Math.floor(i/2)*stationSpacing}));
  const paint=()=>{
   if(mobile.matches||reduce.matches){
    nodes.forEach(node=>{
     // Release only the desktop projection, not the mobile scroll angle.
     node.style.opacity='';node.style.visibility='';node.style.zIndex='';node.style.transform='';
     node.inert=false;
    });
    if(assemblyActive&&bits!==255){bits=255;setMask(bits);}return;
   }
   const journey=Math.min(current,7.15)/7.15;
   const p=clamp((current-7.15)/1.45);
   const finale=p*p*p*(10+p*(-15+6*p));
   const travel=journey*3*stationSpacing;
   const cam={x:Math.sin(journey*Math.PI*3)*38,y:Math.sin(journey*Math.PI*2)*22,z:1120-travel};
   design.style.setProperty('--finale',String(smooth((finale-.75)/.25)));
   const frames=world.map((w,i)=>{
    const distance=cam.z-w.z;
    const k=1400/Math.max(300,distance);
    const focus=smooth((1600-distance)/430)*smooth((distance-420)/280);
    const angle=(i%2===0?1:-1)*36*(1-focus);
    const scale=Math.min(1.38,k);
    const px=960+(w.x-cam.x)*k,py=501-(w.y-cam.y)*k;
    const edge=Math.min(px-160*scale,1920-px-160*scale,py-200*scale,1002-py-200*scale);
    const flightOpacity=smooth((distance-430)/170)*smooth((edge+2)/38);
    const fx=960+(cards[i].x+160-960)*.63,fy=105+(cards[i].row*440+200)*.63;
    // The corridor unfolds into the original asymmetric overview at its end.
    const returnWeight=flightOpacity<=.001?1:0;
    const reveal=smooth((finale-.10)/.90);
    const blend=finale;
    const sx=lerp(px,fx+(i%2===0?-1:1)*180,returnWeight);
    const sy=lerp(py,fy,returnWeight);
    const s=lerp(lerp(scale,.63,returnWeight),.63,blend);
    const x=lerp(sx,fx,blend),y=lerp(sy,fy,blend);
    // Keep the approved flight coordinates until the finale begins.
    const opacity=lerp(flightOpacity,1,reveal);
    const visible=assemblyActive&&opacity>.001;
    return {x:(x-960)/s,y:(501-y)/s,z:1400*(1-1/s),size:1,scale:s,opacity:visible?opacity:0,visible,yaw:angle*(1-finale),focus};
   });
   const projected=engine?.draw(frames,finale)??frames.map(f=>({x:960+f.x*f.scale,y:501-f.y*f.scale,scale:f.scale}));
   frames.forEach((f,i)=>{
    const node=nodes[i],p=projected[i];
    node.style.opacity=String(f.opacity);
    node.style.visibility=f.visible?'visible':'hidden';
    node.style.zIndex=String(10000+Math.round(f.z));
    node.style.transform='translate3d('+(p.x-160)+'px,'+(p.y-200)+'px,0) scale('+p.scale+') perspective(1100px) rotateY('+f.yaw+'deg)';
    node.inert=!f.visible||f.opacity<.85;
    if(f.visible&&f.opacity>.7&&(f.focus>.7||finale>.35))bits|=1<<i;
   });
   if(bits!==previous){previous=bits;setMask(bits);}
  };
  const schedule=()=>{if(!raf&&!stopped)raf=requestAnimationFrame(tick);};
  const tick=()=>{raf=0;current+=(target-current)*.13;if(Math.abs(target-current)<.0008)current=target;paint();if(current!==target)schedule();};
  const resize=()=>{measure();read();current=target;paint();};
  const scroll=()=>{read();schedule();};
  measure();read();current=target;paint();
  if(!mobile.matches&&!reduce.matches&&assemblyActive){
   void import('../portal-3d/upgrade-engine.js').then(m=>{
    if(stopped)return;
    try{engine=m.mountUpgradeFlow(canvas,background,()=>{if(!stopped){design.classList.add('has-webgl');paint();}});paint();}
    catch{design.classList.remove('has-webgl');}
   }).catch(()=>design.classList.remove('has-webgl'));
  }
  window.addEventListener('scroll',scroll,{passive:true});window.addEventListener('resize',resize);
  mobile.addEventListener('change',resize);reduce.addEventListener('change',resize);
  return()=>{stopped=true;cancelAnimationFrame(raf);window.removeEventListener('scroll',scroll);window.removeEventListener('resize',resize);mobile.removeEventListener('change',resize);reduce.removeEventListener('change',resize);engine?.dispose();design.classList.remove('has-webgl');};
 },[assemblyActive]);
 return <section id="upgrade" ref={section} className={'upgrade'+(assemblyActive?' upgrade--live':'')} data-cursor-theme="light">
  <div ref={viewport} className="upgrade__viewport">
   <div ref={stage} className="upgrade__stage" style={{'--upgrade-background':'url("'+background+'")'} as CSSProperties}>
    <canvas className="upgrade__canvas" ref={surface} aria-hidden="true"/>
    <div className="upgrade__edge upgrade__edge--left" aria-hidden="true"/><div className="upgrade__edge upgrade__edge--right" aria-hidden="true"/>
    <div className="upgrade__rows">
     <div className="upgrade__fallback-graph" aria-hidden="true"/>
     {cards.map((_,j)=>{
      const phase=mobileSequence.enabled?(mobileSequence.phases[j]??'waiting'):undefined;
      const cue=mobileSequence.enabled&&!!(mobileSequence.cues&(1<<j));
      return <Fragment key={j}>
       {j>0&&<div className="upgrade__connector" data-signal={cue||undefined} aria-hidden="true"><span className="upgrade__pulse"/></div>}
       <UpgradeCard i={j} english={english} mobilePhase={phase} mobileCue={cue} active={phase?assemblyActive&&phase!=='waiting':!!(mask&(1<<j))}/>
      </Fragment>;
     })}
    </div>
   </div>
    <h2 className="upgrade__sector"><span>007//</span><span>{english?'Your upgrade':'Твій апгрейд'}</span></h2>
    {mobileTech.map(([position,lines],i)=><div key={position} className={'upgrade__mobile-tech upgrade__mobile-tech--'+position} data-finale={position==='bottom'&&mobileSequence.enabled&&mobileSequence.finale?true:undefined}>
     <TechnicalRows lines={lines} active={assemblyActive} diagnostic profileStatuses delay={[.15,.42,1.3][i]}/>
    </div>)}
    {tech.map(([x,y,lines],i)=><div key={i} className="upgrade__tech" style={{'--hud-x':x,'--hud-y':y} as CSSProperties} data-side={i===3||i===4?'left':i===5||i===6?'right':'none'}>{lines[0].includes('UPGRADE SEQUENCE')&&<span className="scroll-down-hint scroll-down-hint--upgrade"><TextType text="Scroll Down" active={assemblyActive} initialDelay={1300} typingSpeed={25}/></span>}<TechnicalRows lines={lines} active={assemblyActive} diagnostic profileStatuses scramble={i%2===0} delay={[.15,.42,.65,.95,1.3,1.65,1.85,2.1][i]}/></div>)}
  </div>
 </section>;
}
