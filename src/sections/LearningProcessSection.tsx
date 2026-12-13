import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import TechnicalRows from '../components/TechnicalRows';
import TextType from '../components/TextType';
import HeroDecode from '../components/HeroDecode';
import a0 from '../assets/learning/01.svg?raw';
import a1 from '../assets/learning/02.svg?raw';
import a2 from '../assets/learning/03.svg?raw';
import a3 from '../assets/learning/04.svg?raw';
import a4 from '../assets/learning/05.svg?raw';
import a5 from '../assets/learning/06.svg?raw';
import './LearningProcessSection.scss';
const art=[a0,a1,a2,a3,a4,a5];
const codes=['LEARN','PRACTICE','COMMUNITY','ONLINE','CASES','CERT'];
const titles=['Покрокове навчання','Практичні завдання','Закрита спільнота','Онлайн зустрічі','Реальні кейси','Сертифікат'];
const enTitles=['Step-by-step learning','Practical tasks','Private community','Online meetings','Real cases','Certificate'];
const descriptions=[
'Проходь навчальні модулі\nу власному темпі, від бази\nдо практичного опанування\nнавичок із кібербезпеки.',
'Закріплюй отримані знання\nчерез симуляції кібератак,\nлабораторні дослідження\nта практичні завдання.',
'Спілкуйся з однодумцями,\nменторами та кураторами.\nОтримуй фахову підтримку\nй інформацію про вакансії.',
'Щотижня зустрічайся\nз командою у Google Meet,\nобговорюй реальні кейси\nта розбирай складні теми.',
'Працюй над кіберпроєктом:\nвід аналізу реальних атак\nдо створення плану захисту\nта кейсу для портфоліо.',
'Отримуй свій сертифікат\nі персональний рейтинг.\nПідтверджуй власні навички\nта розвивай свою кар’єру.'
];
const enDescriptions=['Complete modules at your own pace, from the basics to practical cybersecurity skills.','Reinforce your knowledge through cyberattack simulations, lab research and practical tasks.','Connect with peers, mentors and tutors. Get professional support and job information.','Meet the team weekly on Google Meet, discuss real cases and explore challenging topics.','Build a cyber project, from analyzing real attacks to creating a defense plan and portfolio case.','Earn your certificate and personal rating. Validate your skills and develop your career.'];
const positions=[[60,200],[378,200],[696,200],[378,586],[696,586],[1014,586]];
const tech=[
[501,40,['LEARNING PROTOCOL','[ CF-NET / EDUCATION ]']],
[1124,40,['METHODS : 006','SYSTEM  : ACTIVE']],
[1369,119,['KNOWLEDGE','TRANSFER','','','ACCESS :','ENABLED','','','SUPPORT :','ACTIVE']],
[1684,119,['TRAINING','ARCHITECTURE','','','MODE :','INTERACTIVE','','','STATUS :','ONLINE']],
[1684,679,['COMPETENCE','VALIDATION','','RESULT :','VERIFIED','','CERT :','ENABLED']],
[1684,374,['EXECUTION','PROTOCOL','','TASKS :','ACTIVE','','','INPUT :','KNOWLEDGE','','OUTPUT :','SKILLS']],
[1369,422,['ENVIRONMENT','','','TYPE :','SIMULATED','','','DATA :','VERIFIED']],
[85,765,['LEARNING','CYCLE','','','PHASE :','CONTINUOUS','','','MODE :','ADAPTIVE']],
[1124,403,['SKILL','DEVELOPMENT','','METHOD :','PRACTICAL','','LEVEL :','PROGRESSIVE']]
] as const;
function Footer(){return <span className="learning__footer" aria-hidden="true"><i/><b/><b/><b/></span>}
function LearningCard({i,ready,active,english,onOpen,onClose,onToggle}:{i:number;ready:boolean;active:boolean;english:boolean;onOpen:()=>void;onClose:()=>void;onToggle:()=>void}){
 const ref=useRef<HTMLSpanElement>(null);
 const [printed,setPrinted]=useState(false);
 const [assembled,setAssembled]=useState(false);
 const motion=useRef<gsap.core.Timeline|null>(null);
 const delay=[.12,.28,.44,.60,.76,.92][i];
 useLayoutEffect(()=>{
  setAssembled(false);
  if(!ready)return;
  if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setAssembled(true);return;}
  const timer=window.setTimeout(()=>setAssembled(true),(delay+1.42)*1000);
  return()=>window.clearTimeout(timer);
 },[ready,delay]);
 const title=(english?enTitles:titles)[i],copy=(english?enDescriptions:descriptions)[i];
 useLayoutEffect(()=>{if(active)setPrinted(true);},[active]);
 useLayoutEffect(()=>{
  const root=ref.current;if(!root||!assembled||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const paths=Array.from(root.querySelectorAll<SVGPathElement>('path'));
  const get=(indices:number[])=>indices.map(n=>paths[n]).filter(Boolean);
  const ctx=gsap.context(()=>{
   const t=gsap.timeline({repeat:-1,repeatDelay:.8,defaults:{ease:'sine.inOut'}});
   motion.current=t;
   const pulse=(indices:number[],at:number,duration=.32)=>{const nodes=get(indices);t.to(nodes,{stroke:'#DB7053',opacity:1,duration},at).to(nodes,{clearProps:'stroke,opacity',duration:.35},at+duration+.25);};
   if(i===0){[15,19,23,27,31].forEach((n,j)=>pulse([n],j*.48));}
   if(i===1){const box=paths[35];if(box)t.to(box,{y:-35,duration:.45}).to(box,{y:23,duration:1.6,ease:'steps(5)'}).to(box,{y:0,duration:.5});[17,20,23,26,29,32].forEach((n,j)=>pulse([n,n+1],j*.32));}
   if(i===2){[[16,17,18,19],[21,22,23,24],[26,27,28,29],[31,32,33,34]].forEach((n,j)=>pulse(n,j*.55));}
   if(i===3){t.to(get([16,17]),{scaleY:1.16,transformOrigin:'50% 50%',duration:.42}).to(get([16,17]),{scaleY:.83,duration:.42}).to(get([16,17]),{scaleY:1,duration:.42});t.to(get([18,19]),{x:-65,duration:1.1},0).to(get([18,19]),{x:33,duration:1.5},1.1).to(get([18,19]),{x:0,duration:.5});}
   if(i===4){[17,19,21,23,25,27,29].forEach((n,j)=>pulse([n],j*.32));t.to(get([31,32]),{y:-45,duration:.5},0).to(get([31,32]),{y:20,duration:1.65,ease:'steps(6)'},.5).to(get([31,32]),{y:0,duration:.4});}
   if(i===5){[19,23,27,32].forEach((n,j)=>{const p=paths[n];if(!p)return;const length=p.getTotalLength();t.fromTo(p,{strokeDasharray:length,strokeDashoffset:length},{strokeDashoffset:0,duration:.5},j*.4);});t.to(get([32,35]),{opacity:1,duration:.4}).to(get([32,35]),{clearProps:'opacity',duration:.4});}
   t.timeScale(.36);
  },root);
  return()=>{motion.current=null;ctx.revert();};
 },[i,assembled]);
 useLayoutEffect(()=>{const t=motion.current;if(!t)return;const tween=gsap.to(t,{timeScale:active?1:.36,duration:.45,ease:'sine.inOut'});return()=>{tween.kill();};},[active,assembled]);
 return <button type="button" className={'learning__card'+(active&&assembled?' is-open':'')+(assembled?' is-assembled':'')} style={{'--x':positions[i][0],'--y':positions[i][1],'--delay':delay+'s'} as CSSProperties} aria-label={title} aria-expanded={active&&assembled} disabled={!assembled} aria-describedby={'learning-desc-'+i} data-cursor-theme="dark" onPointerEnter={e=>{if(e.pointerType==='mouse')onOpen();}} onPointerLeave={e=>{if(e.pointerType==='mouse')onClose();}} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))onOpen();}} onBlur={onClose} onClick={e=>{if(e.detail===0||!matchMedia('(hover: hover) and (pointer: fine)').matches)onToggle();}} onKeyDown={e=>{if(e.key==='Escape')onClose();}}>
  <span className="learning__surface" aria-hidden="true"/>
  <span className="learning__signal"><span className="learning__number">00{i+1}//</span><span className="learning__code">MODULE :<br/>{codes[i]}</span><Footer/></span>
  <span className="learning__art" ref={ref} aria-hidden="true" dangerouslySetInnerHTML={{__html:art[i]}}/>
  <span className="learning__title"><HeroDecode text={title} active={ready} delay={Math.round((delay+.88)*1000)} step={25} scrambleTime={140} interval={40} highlight={false}/></span>
  <span className="learning__panel"><span className="learning__description" id={'learning-desc-'+i}><TextType text={copy} active={printed} typingSpeed={20} initialDelay={350}/></span><Footer/></span>
 </button>;
}
export default function LearningProcessSection({assemblyActive}:{assemblyActive:boolean}){
 const {i18n}=useTranslation();const english=i18n.resolvedLanguage==='en';const [active,setActive]=useState<number|null>(null);
 return <section id="learning" className={'learning'+(assemblyActive?' learning--live':'')} data-cursor-theme="light">
 <h2 className="learning__sector"><span>006//</span><span>{english?'Learning':'Навчання'}</span></h2>
 {tech.map(([x,y,lines],i)=><div className="learning__tech" key={i} style={{'--x':x,'--y':y} as CSSProperties}><TechnicalRows lines={lines} active={assemblyActive} diagnostic profileStatuses scramble={i%2===0} delay={[.15,.42,.55,.95,1.35,1.6,1.9,1.75,1.3][i]}/></div>)}
 <div className="learning__cards">{codes.map((code,i)=><LearningCard key={code} i={i} ready={assemblyActive} active={active===i} english={english} onOpen={()=>setActive(i)} onClose={()=>setActive(v=>v===i?null:v)} onToggle={()=>setActive(v=>v===i?null:i)}/>)}</div>
 </section>;
}
