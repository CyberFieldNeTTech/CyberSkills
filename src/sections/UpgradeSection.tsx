import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import TechnicalRows from '../components/TechnicalRows';
import HeroDecode from '../components/HeroDecode';
import TextType from '../components/TextType';
import background from '../assets/upgrade/background.svg';
import art0 from '../assets/upgrade/01.svg';
import art1 from '../assets/upgrade/02.svg';
import art2 from '../assets/upgrade/03.svg';
import art3 from '../assets/upgrade/04.svg';
import art4 from '../assets/upgrade/05.svg';
import art5 from '../assets/upgrade/06.svg';
import art6 from '../assets/upgrade/07.svg';
import art7 from '../assets/upgrade/08.svg';
import './UpgradeSection.scss';

const arts=[art0,art1,art2,art3,art4,art5,art6,art7];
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
const bands=[{start:0,end:632,cardTop:212},{start:632,end:1072,cardTop:20},{start:1072,end:1552,cardTop:20}];
const tech=[
 [483,40,['SYSTEM','UPGRADE','','','[ CF-NET /','EVOLUTION ]']],
 [1045,40,['UPGRADE','MODULES :','008','','SYSTEM :','ACTIVE']],
 [1526,40,['STAGE :     RESULT','MODE :      ADVANCED','STATUS :    ONLINE']],
 [723,180,['KNOWLEDGE','EXPANSION','','','','CORE :','ENHANCED']],
 [164,650,['SKILL','EVOLUTION','','PROCESS :','ACTIVE']],
 [723,765,['COMPETENCE','DEVELOPMENT','','LEVEL :','NEXT']],
] as const;
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(v:number)=>{const t=clamp(v);return t*t*(3-2*t);};
type Frame={z:number;y:number;scale:number;alpha:number};
function UpgradeCard({i,active,english}:{i:number;active:boolean;english:boolean}){
 const c=cards[i],title=english?c.en:c.title,copy=english?c.enCopy:c.copy;
 return <article className={'upgrade__card tone-'+c.tone+(active?' is-active':'')} style={{'--card-x':c.x,'--card-y':bands[c.row].cardTop} as CSSProperties} data-cursor-theme={c.tone==='dark'?'dark':'light'}>
  <span className="upgrade__code">UPG {String(i+1).padStart(3,'0')}</span>
  <img className="upgrade__art" src={arts[i]} width={240} height={180} alt="" draggable={false}/>
  <h3><HeroDecode text={title} active={active} delay={100} step={28} interval={40} scrambleTime={160} highlight={false} noiseColor={c.tone==='dark'?'#AFC3CC':'#607986'}/></h3>
  <div className="upgrade__copy"><TextType text={copy} active={active} initialDelay={350} typingSpeed={16}/></div>
 </article>
}
export default function UpgradeSection({assemblyActive}:{assemblyActive:boolean}){
 const {i18n}=useTranslation(),english=i18n.resolvedLanguage==='en';
 const section=useRef<HTMLElement>(null),viewport=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null),surface=useRef<HTMLCanvasElement>(null);
 const [mask,setMask]=useState(0);
 useLayoutEffect(()=>{
  const root=section.current,view=viewport.current,design=stage.current,canvas=surface.current;
  if(!root||!view||!design||!canvas)return;
  const rows=Array.from(design.querySelectorAll<HTMLElement>('.upgrade__row'));
  const mobile=matchMedia('(max-width:1000px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let stopped=false,raf=0,previous=0,current=0,target=0,bits=0,engine:ReturnType<typeof import('../portal-3d/upgrade-engine.js').mountUpgradeFlow>|undefined;
  let frames:Frame[]=[];
  const measure=()=>{const scale=Math.min(view.clientWidth/1920,view.clientHeight/1002);design.style.setProperty('--stage-scale',String(scale));};
  const read=()=>{const start=root.getBoundingClientRect().top+scrollY,travel=Math.max(1,root.offsetHeight-view.offsetHeight);target=clamp((scrollY-start)/travel)*2;};
  const paint=()=>{
   if(mobile.matches||reduce.matches){rows.forEach(row=>{row.style.removeProperty('transform');row.style.removeProperty('opacity');row.style.removeProperty('z-index');row.style.removeProperty('visibility');row.inert=false;});if(assemblyActive&&bits!==255){bits=255;setMask(bits);}return;}
   frames=bands.map((band,i)=>{
    const d=i-current;
    const distance=Math.max(-.78,d);
    const scale=1/(1+(distance>=0?1.13:.78)*distance);
    const y=-distance*120;
    const alpha=assemblyActive?(d<0?1-smooth((-d-.16)/.59):1-.30*smooth(d/2)):0;
    const h=band.end-band.start;
    const cardCenter=band.cardTop+200;
    const centerY=y+(cardCenter-h/2);
    const row=rows[i];
    row.style.transform='translate3d('+(960-960*scale)+'px,'+(501-(h/2+centerY)*scale)+'px,0) scale('+scale+')';
    row.style.opacity=String(alpha);
    row.style.zIndex=String(10-i);
    row.style.visibility=alpha>.002?'visible':'hidden';
    row.inert=alpha<.5||Math.abs(d)>.6;
    if(assemblyActive&&d<.48&&d>-.7)cards.forEach((card,j)=>{if(card.row===i)bits|=1<<j;});
    return {z:1400*(1-1/scale),y:centerY,scale,alpha};
   });
   if(bits!==previous){previous=bits;setMask(bits);}
   engine?.draw(frames);
  };
  const tick=()=>{raf=0;current+=(target-current)*.15;if(Math.abs(target-current)<.0008)current=target;paint();if(current!==target)schedule();};
  const schedule=()=>{if(!raf&&!stopped)raf=requestAnimationFrame(tick);};
  const resize=()=>{measure();read();current=target;paint();};
  const scroll=()=>{read();schedule();};
  measure();read();current=target;paint();
  if(!mobile.matches&&!reduce.matches&&assemblyActive){
   void import('../portal-3d/upgrade-engine.js').then(m=>{
    if(stopped)return;
    try{engine=m.mountUpgradeFlow(canvas,background,()=>{if(!stopped){design.classList.add('has-webgl');engine?.draw(frames);}});engine.draw(frames);}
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
     {bands.map((band,i)=><div className="upgrade__row" key={i} style={{'--band-start':band.start,'--band-height':band.end-band.start} as CSSProperties}>
      <div className="upgrade__band" aria-hidden="true"/>
      {cards.map((c,j)=>c.row===i?<UpgradeCard key={j} i={j} english={english} active={!!(mask&(1<<j))}/>:null)}
     </div>)}
    </div>
    <h2 className="upgrade__sector"><span>007//</span><span>{english?'Your upgrade':'Твій апгрейд'}</span></h2>
    {tech.map(([x,y,lines],i)=><div key={i} className="upgrade__tech" style={{left:x,top:y}}><TechnicalRows lines={lines} active={assemblyActive} diagnostic profileStatuses scramble={i%2===0} delay={[.15,.42,.65,.95,1.3,1.65][i]}/></div>)}
   </div>
  </div>
 </section>;
}
