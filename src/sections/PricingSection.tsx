import { useLayoutEffect,useRef,useState,type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import CourseHudLogo from '../components/CourseHudLogo';
import TechnicalRows from '../components/TechnicalRows';
import { useButtonScramble,ButtonScrambleText } from '../components/ButtonScramble';
import leftTop from '../assets/pricing/left-top.svg';
import leftMiddle from '../assets/pricing/left-middle.svg';
import rightTop from '../assets/pricing/right-top.svg';
import rightMiddle from '../assets/pricing/right-middle.svg';
import plusDark from '../assets/pricing/plus-dark.svg';
import minusDark from '../assets/pricing/minus-dark.svg';
import plusLight from '../assets/pricing/plus-light.svg';
import minusLight from '../assets/pricing/minus-light.svg';
import buttonDark from '../assets/pricing/button-dark.svg';
import buttonAccent from '../assets/pricing/button-accent.svg';
import ruleDark from '../assets/pricing/rule-dark.svg';
import ruleLight from '../assets/pricing/rule-light.svg';
import mobileRuleDark from '../assets/pricing/mobile-rule-dark.svg';
import mobileRuleLight from '../assets/pricing/mobile-rule-light.svg';
import mobileMinusDark from '../assets/pricing/mobile-minus-dark.svg';
import mobileMinusLight from '../assets/pricing/mobile-minus-light.svg';
import './PricingSection.scss';

const plans=[{name:'Minimum',price:250,count:4},{name:'Medium',price:350,count:6},{name:'Expert',price:600,count:8}] as const;
const tech=[
 [643,40,['ACCESS      SYSTEM','[ CF-NET  / PLANS ]','','MODE :      SELECT']],
 [1307,40,['PLAN      SELECTION','INPUT :   REQUIRED']],
 [171,228,['PLAN :','SELECT','','MODULE :','ACCESS']],
 [164,868,['ACCESS :','ENABLED','','SESSION :','OPEN']],
 [1761,226,['PRODUCT ID  :','GCS','','VERSION     :','01','','STATUS      :','ONLINE']],
 [1763,416,['ACCESS','LEVELS','','','','CONFIGURATION :','READY']]
] as const;
function AccessButton({english,name,accent,selected,ready,onSelect}:{english:boolean;name:string;accent:boolean;selected:boolean;ready:boolean;onSelect:()=>void}){
 const label=english?'GET ACCESS':'ОТРИМАТИ ДОСТУП';
 const motion=useButtonScramble(label);
 return <button type="button" className="pricing__button" disabled={!ready} aria-pressed={selected} aria-label={label+' — '+name} onClick={onSelect} onPointerEnter={e=>{if(e.pointerType==='mouse')motion.play();}} onPointerLeave={motion.stop} onFocus={motion.play} onBlur={motion.stop}>
 <img src={accent?buttonAccent:buttonDark} alt="" width="48" height="48"/><span className="pricing__button-label"><ButtonScrambleText label={label} text={motion.text}/></span></button>;
}
export default function PricingSection({assemblyActive,onBook}:{assemblyActive:boolean;onBook:(plan:string)=>void}){
 const {i18n}=useTranslation(),english=i18n.resolvedLanguage==='en';
 const root=useRef<HTMLElement>(null),outline=useRef<HTMLDivElement>(null),cards=useRef<(HTMLElement|null)[]>([]);
 const [ready,setReady]=useState(false),[hover,setHover]=useState<number|null>(null),[focus,setFocus]=useState<number|null>(null),[selected,setSelected]=useState<number|null>(null);
 const active=hover??focus??selected;
 useLayoutEffect(()=>{
  const node=root.current;if(!node)return;
  setReady(false);
  if(!assemblyActive)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduced){setReady(true);return;}
  const scope=gsap.context(()=>{
   const panels=gsap.utils.toArray<HTMLElement>('.pricing__panel');
   const tl=gsap.timeline({onComplete:()=>setReady(true)});
   tl.set(panels,{rotationY:-88,transformOrigin:'50% 50%',opacity:0},0)
     .to('.pricing__logo-slot',{opacity:1,duration:.5,ease:'power2.out'},0)
     .to('.pricing__wire',{opacity:1,duration:.55,stagger:.07},.18)
     .to(panels,{opacity:1,duration:.18,stagger:.10},.27)
     .to(panels,{rotationY:0,duration:1.55,stagger:.10,ease:'power3.inOut'},.27)
     .to('.pricing__panel-content',{opacity:1,duration:.38,stagger:.08,ease:'power2.out'},1.40);
  },node);
  return()=>scope.revert();
 },[assemblyActive]);
 useLayoutEffect(()=>{
  const node=root.current,frame=outline.current;if(!node||!frame)return;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const move=(instant=false)=>{
   const card=active===null?null:cards.current[active];
   if(!ready||!card){gsap.to(frame,{opacity:0,duration:reduced?0:.18,overwrite:true});return;}
   const b=card.getBoundingClientRect(),r=node.getBoundingClientRect();
   gsap.to(frame,{x:b.left-r.left-4,y:b.top-r.top-4,width:b.width+8,height:b.height+8,opacity:1,duration:reduced||instant?0:.42,ease:'power3.out',overwrite:true});
  };
  move();
  const resize=()=>move(true);window.addEventListener('resize',resize);
  return()=>{window.removeEventListener('resize',resize);gsap.killTweensOf(frame);};
 },[active,ready]);
 const features=(i:number)=>english?['Lectures & course materials','Hands-on assignments','Course certificate',i===0?'Materials access: 6 months':'Materials access: 1 year','Assignment review','Course support','Private club','Job placement']:['Лекції та матеріали','Практичні завдання','Сертифікат',i===0?'Доступ до матеріалів 6 місяців':'Доступ до матеріалів 1 рік','Перевірка завдань','Підтримка','Закритий клуб','Працевлаштування'];
 return <section id="pricing" ref={root} className={'pricing'+(assemblyActive?' pricing--live':'')+(active!==null&&ready?' pricing--tracking':'')} data-cursor-theme="light">
 <h2 className="pricing__sector"><span>009//</span><span>{english?'Access levels':'Рівні доступу'}</span></h2>
 {tech.map(([x,y,lines],i)=><div className="pricing__tech" key={i} style={{'--x':x,'--y':y} as CSSProperties}>{i===1&&active!==null&&ready?<span className="pricing__telemetry" aria-hidden="true">PLAN : 00{active+1}<br/>SELECTED : {plans[active].name.toUpperCase()}<br/>ACCESS : AVAILABLE</span>:<TechnicalRows lines={lines} active={assemblyActive} diagnostic profileStatuses delay={i*.18}/>}</div>)}
 <div className="pricing__wire pricing__wire--lt"><img src={leftTop} alt="" width="489" height="62"/></div>
 <div className="pricing__wire pricing__wire--lm"><img src={leftMiddle} alt="" width="489" height="115"/></div>
 <div className="pricing__wire pricing__wire--rt"><img src={rightTop} alt="" width="286" height="62"/></div>
 <div className="pricing__wire pricing__wire--rm"><img src={rightMiddle} alt="" width="286" height="50"/></div>
 <div className="pricing__logo-slot">{assemblyActive&&<CourseHudLogo/>}</div>
 <div className="pricing__cards" onPointerLeave={()=>setHover(null)}>
 {plans.map((p,i)=><div className="pricing__slot" key={p.name} onPointerEnter={e=>{if(ready&&e.pointerType==='mouse')setHover(i);}} onFocusCapture={()=>setFocus(i)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(null);}}>
 <article ref={el=>{cards.current[i]=el;}} className={'pricing__panel pricing__panel--'+i}>
 <div className="pricing__panel-content">
 <h3>{p.name}</h3><span className="pricing__plan-id">PLAN 00{i+1}</span>
 <picture><source media="(max-width: 700px)" srcSet={i===1?mobileRuleLight:mobileRuleDark}/><img className="pricing__rule" src={i===1?ruleLight:ruleDark} alt="" width="316" height="1"/></picture>
 <ul className="pricing__features">{features(i).map((label,j)=>{const included=j<p.count;return <li key={j} className={included?'':'is-excluded'}><span className="pricing__feature-icon"><picture>{!included&&<source media="(max-width: 700px)" srcSet={i===1?mobileMinusLight:mobileMinusDark}/>}<img src={i===1?(included?plusLight:minusLight):(included?plusDark:minusDark)} alt={included?(english?'Included:':'Включено:'):(english?'Not included:':'Не включено:')} width="12" height={included?12:2}/></picture></span><span>{label}</span></li>;})}</ul>
 <span className="pricing__cost-label">{english?'Price':'Вартість'}</span><strong className="pricing__price">${p.price}</strong>
 <AccessButton english={english} name={p.name} accent={i===1} selected={selected===i} ready={ready} onSelect={()=>{setSelected(i);onBook(p.name);}}/>
 </div></article></div>)}
 </div>
 <div className="pricing__outline" ref={outline} aria-hidden="true"><i/><i/><i/><i/></div>
 <span className="pricing__sr" role="status">{selected!==null?(english?'Selected plan: ':'Обраний тариф: ')+plans[selected].name+'. '+(english?'Opening the booking form.':'Відкриваємо форму заявки.'):''}</span>
 {selected!==null&&<div className="pricing__confirmation" role="status">{english?'Selected plan: ':'Обрано: '}{plans[selected].name} · {english?'Opening the booking form':'Відкриваємо форму заявки'}</div>}
 </section>;
}
