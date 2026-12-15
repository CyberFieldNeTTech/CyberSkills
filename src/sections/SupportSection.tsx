import { useLayoutEffect,useRef,useState,type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import TechnicalRows from '../components/TechnicalRows';
import TextType from '../components/TextType';
import num01 from '../assets/support/01.svg';
import num02 from '../assets/support/02.svg';
import num03 from '../assets/support/03.svg';
import num04 from '../assets/support/04.svg';
import num05 from '../assets/support/05.svg';
import num06 from '../assets/support/06.svg';
import left from '../assets/support/left.svg';
import right from '../assets/support/right.svg';
import tl from '../assets/support/tl.svg';
import tr from '../assets/support/tr.svg';
import bl from '../assets/support/bl.svg';
import br from '../assets/support/br.svg';
import rule1 from '../assets/support/rule1.svg';
import rule2 from '../assets/support/rule2.svg';
import rule3 from '../assets/support/rule3.svg';
import rule4 from '../assets/support/rule4.svg';
import rule5 from '../assets/support/rule5.svg';
import rule6 from '../assets/support/rule6.svg';
import './SupportSection.scss';

const numbers=[num01,num02,num03,num04,num05,num06];
const entries=[
 {bg:'#AFC3CC',ink:'#172B36',label:'#607986',rule:rule1,q:'Чи потрібен досвід у кібербезпеці?',a:'Ні, курс підходить навіть тим, хто починає з нуля. Ти поступово опануєш базові знання, навчишся працювати з кіберінструментами та застосовувати їх на практиці.',enQ:'Do I need cybersecurity experience?',enA:'No, the course is suitable even for complete beginners. You will gradually master the basics, learn to work with cybersecurity tools and apply them in practice.'},
 {bg:'#172B36',ink:'#E3E9EA',label:'#607986',rule:rule2,q:'Чи можна поєднувати навчання з роботою?',a:'Так, ти можеш проходити уроки у зручний для тебе час. Гнучкий формат навчання дозволяє поєднувати курс із роботою, навчанням та особистими справами.',enQ:'Can I combine studying with work?',enA:'Yes, you can take lessons whenever it suits you. The flexible format lets you combine the course with work, studies and personal commitments.'},
 {bg:'#DB7053',ink:'#172B36',label:'#172B36',rule:rule3,q:'Яке обладнання потрібне для навчання?',a:'Для навчання тобі знадобиться комп’ютер або ноутбук зі стабільним доступом до інтернету. З необхідними програмами та інструментами познайомишся під час курсу.',enQ:'What equipment do I need to study?',enA:'You will need a computer or laptop with a stable internet connection. You will get to know the required software and tools during the course.'},
 {bg:'#8DA3AE',ink:'#172B36',label:'#172B36',rule:rule6,q:'Що робити, якщо я пропущу онлайн-зустріч?',a:'Не хвилюйся, ти зможеш переглянути запис зустрічі у зручний час та самостійно опрацювати матеріал.',enQ:'What if I miss an online session?',enA:'You can watch the session recording at a convenient time and work through the material on your own.'},
 {bg:'#D7E1E5',ink:'#172B36',label:'#607986',rule:rule4,q:'Чи потрібне знання англійської мови?',a:'Вільне володіння англійською не обов’язкове. З основними технічними термінами та професійною лексикою ти познайомишся під час навчання.',enQ:'Do I need to know English?',enA:'Fluency in English is not required. You will become familiar with essential technical terms and professional vocabulary during the course.'},
 {bg:'#607986',ink:'#D7E1E5',label:'#D7E1E5',rule:rule5,q:'Як записатися на курс та оплатити навчання?',a:'Обери тариф, який тобі підходить, та залиш заявку. Ми зв’яжемося з тобою, розповімо про наступні кроки й допоможемо з оплатою.',enQ:'How do I enrol and pay for the course?',enA:'Choose the plan that suits you and submit an application. We will contact you, explain the next steps and help you with payment.'}
] as const;
const tech=[
 [480,40,['QUERY INDEX','01–06 ACTIVE']],
 [887,40,['SUPPORT    INTERFACE','[ CF-NET / QUERY SYSTEM ]']],
 [1361,40,['STATUS :','READY','','','MODE :','INTERACTIVE']],
 [164,850,['INPUT :','SELECTED','','','','CHANNEL :','OPEN']],
 [1365,850,['RESPONSE :','AVAILABLE','','','','SESSION :','ACTIVE']]
] as const;

export default function SupportSection({assemblyActive}:{assemblyActive:boolean}){
 const {i18n}=useTranslation(),english=i18n.resolvedLanguage==='en';
 const root=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null),surface=useRef<HTMLDivElement>(null),segments=useRef<HTMLDivElement>(null),copy=useRef<HTMLDivElement>(null);
 const timeline=useRef<gsap.core.Timeline|null>(null),shownRef=useRef(0);
 const [selected,setSelected]=useState(0),[shown,setShown]=useState(0),[ready,setReady]=useState(false),[busy,setBusy]=useState(false);
 const [scale,setScale]=useState(1);
 const [typing,setTyping]=useState(false);
 const item=entries[shown];
 const question=english?item.enQ:item.q,answer=english?item.enA:item.a;
 useLayoutEffect(()=>{
   const resize=()=>{const r=root.current;if(r)setScale(Math.min(r.clientWidth/1920,r.clientHeight/1002));};
   resize();window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize);
 },[]);
 useLayoutEffect(()=>{
   if(!assemblyActive||!stage.current)return;
   setReady(false);setTyping(false);
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setReady(true);setTyping(true);return;}
   const ctx=gsap.context(()=>{
     const tl=gsap.timeline({onComplete:()=>setReady(true)});
     tl.fromTo('.support__rail--left',{clipPath:'inset(0 0 0 100%)'},{clipPath:'inset(0 0 0 0%)',duration:.65,ease:'power2.inOut'},0)
       .fromTo('.support__rail--right',{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)',duration:.65,ease:'power2.inOut'},0);
     for(let i=0;i<3;i++)tl.fromTo('.support__number--'+i+', .support__number--'+(i+3),{opacity:0,y:8},{opacity:1,y:0,duration:.32,ease:'power2.out'},.30+i*.15);
     tl.fromTo('.support__signal',{opacity:0,scaleX:0},{opacity:1,scaleX:1,duration:.25,ease:'power2.out'},.85)
       .fromTo('.support__corner',{opacity:0,y:(i:number)=>i<2?190:-190},{opacity:1,y:0,duration:.55,ease:'power3.inOut'},1.10)
       .fromTo('.support__panel',{clipPath:'inset(50% 0 50% 0)'},{clipPath:'inset(0% 0 0% 0)',duration:.55,ease:'power3.inOut'},1.10)
       .fromTo('.support__label,.support__rule',{opacity:0},{opacity:1,duration:.20,ease:'power2.out'},1.65)
       .call(()=>{setTyping(true);setReady(true);},[],1.85);
   },stage);
   return()=>ctx.revert();
 },[assemblyActive]);
 useLayoutEffect(()=>()=>{timeline.current?.kill();},[]);
 const choose=(i:number)=>{
   if(!ready||i===selected)return;
   const content=copy.current,bg=surface.current,layer=segments.current;
   if(!content||!bg||!layer)return;
   const strips=Array.from(layer.querySelectorAll<HTMLElement>('.support__segment'));
   timeline.current?.kill();
   setSelected(i);
   // Normalize to the last committed response before starting a new reconstruction.
   const previous=entries[shownRef.current];
   gsap.set(bg,{backgroundColor:previous.bg,opacity:1});
   gsap.set(layer,{opacity:0});
   gsap.set(strips,{xPercent:0,scaleY:1,backgroundColor:previous.bg});
   gsap.set(content,{opacity:1});
   gsap.set(bg.parentElement,{clipPath:'inset(0% 0 0% 0)'});
   gsap.set(stage.current?.querySelectorAll('.support__corner')??[],{y:0,opacity:1});
   if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
     shownRef.current=i;setShown(i);setBusy(false);setTyping(true);
     gsap.set(bg,{backgroundColor:entries[i].bg});return;
   }
   setBusy(true);
   const panel=bg.parentElement;
   const corners=stage.current?.querySelectorAll<HTMLElement>('.support__corner');
   if(!panel||!corners)return;
   gsap.set(panel,{clipPath:'inset(0% 0 0% 0)'});
   gsap.set(corners,{y:0,opacity:1});
   setTyping(false);
   const tl=gsap.timeline({onComplete:()=>setBusy(false)});
   timeline.current=tl;
   tl.to(content,{opacity:0,duration:.13,ease:'power2.inOut'},.16)
     .to(panel,{clipPath:'inset(49.7% 0 49.7% 0)',duration:.24,ease:'power3.inOut'},.27)
     .to(corners,{y:(index:number)=>index<2?190:-190,opacity:.65,duration:.24,ease:'power3.inOut'},.27)
     .set(bg,{backgroundColor:entries[i].bg},.51)
     .call(()=>{shownRef.current=i;setShown(i);},[],.51)
     .to(panel,{clipPath:'inset(0% 0 0% 0)',duration:.29,ease:'power3.inOut'},.54)
     .to(corners,{y:0,opacity:1,duration:.29,ease:'power3.inOut'},.54)
     .to(content,{opacity:1,duration:.12,ease:'power2.out'},.83)
     .call(()=>setTyping(true),[],.95);
 };
 const signal=selected;
 return <section ref={root} id="support" className={'support'+(assemblyActive?' support--live':'')+(busy?' support--busy':'')} data-cursor-theme="light">
 <h2 className="support__sector"><span>010//</span><span>{english?'Support Center':'Центр підтримки'}</span></h2>
 {tech.map(([x,y,lines],i)=><div className="support__tech" key={i} style={{'--x':x,'--y':y} as CSSProperties}>{busy&&(i===2||i===4)?<span className="support__processing">{i===2?'STATUS :\nPROCESSING\n\n\nMODE :\nINTERACTIVE':'RESPONSE :\nLOADING\n\n\n\nSESSION :\nACTIVE'}</span>:<TechnicalRows lines={lines} active={assemblyActive} diagnostic profileStatuses delay={i*.17}/>}</div>)}
 <div ref={stage} className="support__stage" style={{'--support-scale':scale} as CSSProperties}>
 <div className="support__rail support__rail--left"><img src={left} width="180" height="468" alt=""/><span className="support__neutral-tick"/></div>
 <div className="support__rail support__rail--right"><img src={right} width="180" height="468" alt=""/></div>
 <div className={'support__signal '+(signal<3?'support__signal--left':'support__signal--right')} style={{'--row':signal%3} as CSSProperties} aria-hidden="true"><i key={selected}/></div>
 {busy&&<div key={selected} className={'support__transmission '+(selected<3?'support__transmission--left':'support__transmission--right')} style={{'--row':selected%3} as CSSProperties} aria-hidden="true"><span/><i/></div>}
 <div className="support__selectors" aria-label={english?'Select question':'Обрати запитання'}>
 {numbers.map((src,i)=><button key={i} type="button" className={'support__number support__number--'+i+(selected===i?' is-selected':'')} aria-pressed={selected===i} aria-controls="support-response" aria-label={String(i+1).padStart(2,'0')+' — '+(english?entries[i].enQ:entries[i].q)} disabled={!ready} onClick={()=>choose(i)}>
 <img className="support__number-art" src={src} width="81" height="81" alt=""/>
 <span className="support__number-color" style={{'--number-art':'url("'+src+'")'} as CSSProperties} aria-hidden="true"/>
 </button>)}
 </div>
 <div className="support__panel-frame">
 <img className="support__corner support__corner--tl" src={tl} width="40" height="40" alt=""/>
 <img className="support__corner support__corner--tr" src={tr} width="40" height="40" alt=""/>
 <img className="support__corner support__corner--bl" src={bl} width="40" height="40" alt=""/>
 <img className="support__corner support__corner--br" src={br} width="40" height="40" alt=""/>
 <article className="support__panel" id="support-response" aria-live="polite" aria-busy={busy} style={{color:item.ink}}>
 <div ref={surface} className="support__surface" aria-hidden="true"/>
 <div ref={segments} className="support__segments" aria-hidden="true">{Array.from({length:8},(_,i)=><span className="support__segment" key={i}/>)}</div>
 <div ref={copy} className="support__copy">
 <span className="support__label" style={{color:item.label}}>QUERY 00{shown+1} // RESPONSE</span>
 <h3 className="support__question"><TextType key={shown+'-q-'+english} text={question} active={typing} typingSpeed={17} initialDelay={0}/></h3>
 <img className="support__rule" src={item.rule} width="752" height="1" alt=""/>
 <p className="support__answer"><TextType key={shown+'-a-'+english} text={answer} active={typing} typingSpeed={12} initialDelay={Array.from(question).length*17+90}/></p>
 </div>
 </article>
 </div>
 </div>
 </section>;
}
