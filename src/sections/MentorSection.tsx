import { useLayoutEffect,useRef,useState,type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import TechnicalRows from '../components/TechnicalRows';
import HeroDecode from '../components/HeroDecode';
import TextType from '../components/TextType';
import './MentorSection.scss';

const portrait=import.meta.env.BASE_URL+'images/MentorFoto.webp';
const tech=[
 [538,50,['MENTOR   PROFILE','[ CF-NET / EXPERT ]']],
 [964,50,['EXPERT ID :','001','','PROFILE   :','ACTIVE']],
 [1322,50,['MENTORSHIP  PROTOCOL','SUPPORT :   ENABLED','CHANNEL :   DIRECT']],
 [84,209,['IDENTITY','VERIFICATION','','AUTH :','VERIFIED']],
 [84,529,['EXPERTISE','','CYBERSECURITY','BUSINESS','EDUCATION']],
 [84,786,['EXPERT PROFILE','','','[ CF-NET / 001 ]','','','','ROLE :','MENTOR']],
 [1686,152,['ACCESS :','AUTHORIZED','','','','MODE :','SECURE','','','','STATUS :','ACTIVE']],
 [1686,468,['KNOWLEDGE','TRANSFER','','','','PROTOCOL :','ACTIVE','','','','METHOD :','GUIDED']]
] as const;
const uk=[
 'Привіт! Я Ольга, і якщо ти тут, то ми вже маємо дещо спільне — інтерес до кібербезпеки.',
 'Я поєдную кібербезпеку, бізнес та викладання. На курсі допоможу тобі розпізнавати загрози, аналізувати атаки та розуміти, як працює цифровий захист.',
 'Не обов’язково бути технічним генієм, щоб почати. Достатньо цікавості, бажання розібратися та готовності пробувати нове.'
];
const en=[
 'Hi! I’m Olha, and if you’re here, we already have something in common — an interest in cybersecurity.',
 'I combine cybersecurity, business and teaching. Throughout the course, I’ll help you identify threats, analyze attacks and understand how digital protection works.',
 'You don’t have to be a technical genius to get started. All you need is curiosity, a desire to understand and a willingness to try something new.'
];
export default function MentorSection({assemblyActive}:{assemblyActive:boolean}){
 const {i18n}=useTranslation(),english=i18n.resolvedLanguage==='en';
 const root=useRef<HTMLElement>(null),profile=useRef<HTMLDivElement>(null);
 const [nameActive,setNameActive]=useState(false),[closingActive,setClosingActive]=useState(false);
 const [loaded,setLoaded]=useState(false);
 const [typingStage,setTypingStage]=useState(0);
 const paragraphsText=english?en:uk;
 const typingSpeed=12;
 const secondStart=3.12;
 const thirdStart=secondStart+paragraphsText[1].length*typingSpeed/1000+.12;
 const closingStart=thirdStart+paragraphsText[2].length*typingSpeed/1000+.20;
 useLayoutEffect(()=>{
  const node=root.current,frame=profile.current;
  if(!node||!frame)return;
  setNameActive(false);setClosingActive(false);setTypingStage(0);
  if(!assemblyActive||!loaded)return;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const narrow=matchMedia('(max-width:1000px)').matches;
  const phone=matchMedia('(max-width:700px)').matches;
  if(reduced){setNameActive(true);setTypingStage(2);setClosingActive(true);return;}
  const scope=gsap.context(()=>{
   const tl=gsap.timeline();
   const tiles=gsap.utils.toArray<HTMLElement>('.mentor__tile');
   const markers=gsap.utils.toArray<HTMLElement>('.mentor__corner');
   const paragraphs=gsap.utils.toArray<HTMLElement>('.mentor__paragraph');
   const image=frame.querySelector('.mentor__image');
   const shift=narrow?0:245*(frame.offsetWidth/378);
   tl.set(frame,{visibility:'visible',x:shift,y:phone?-(frame.offsetHeight*.018):narrow?0:-(frame.offsetHeight*.035),scale:phone?1.08:narrow?1:1.13},0)
     .set(tiles,{opacity:0,clipPath:'inset(0 100% 0 0)'},0)
     .set(markers,{opacity:0,scale:.75},0)
     .set(image,{opacity:0},0)
     .to(markers,{opacity:1,scale:1,duration:.48,stagger:.07,ease:'power2.out'},.05)
     .to(tiles,{opacity:1,clipPath:'inset(0 0% 0 0)',duration:.38,stagger:{each:.035,from:'center'},ease:'power2.out'},.22)
     .set(image,{opacity:1},1.12)
     .set(tiles,{visibility:'hidden'},1.13)
     .to(frame,{x:0,y:0,scale:1,duration:.95,ease:'power3.inOut'},1.18)
     .to('.mentor__portrait-hud',{opacity:1,duration:.45},1.77)
     .fromTo('.mentor__portrait-line',{scaleX:0},{scaleX:1,duration:.65,ease:'power2.inOut'},1.75)
     .call(()=>setNameActive(true),[],1.86)
     .to('.mentor__roles',{opacity:1,y:0,duration:.55,ease:'power2.out'},2.10)
     .fromTo('.mentor__rule',{scaleX:0},{scaleX:1,duration:.55,ease:'power2.inOut'},2.32)
     .to(paragraphs[0],{opacity:1,y:0,clipPath:'inset(0 0 0 0)',duration:.50,ease:'power3.out'},2.58)
     .call(()=>setTypingStage(1),[],secondStart)
     .call(()=>setTypingStage(2),[],thirdStart)
     .call(()=>setClosingActive(true),[],closingStart);
  },node);
  return()=>scope.revert();
 },[assemblyActive,loaded,secondStart,thirdStart,closingStart]);
 return <section id="mentor" ref={root} className={'mentor'+(assemblyActive&&loaded?' mentor--live':'')} data-cursor-theme="light">
  <h2 className="mentor__sector"><span>008//</span><span>{english?'Mentor':'Ментор'}</span></h2>
  {tech.map(([x,y,lines],i)=><div className="mentor__tech" key={i} style={{'--x':x,'--y':y} as CSSProperties}><TechnicalRows lines={lines} active={assemblyActive} diagnostic profileStatuses scramble={i%2===0} delay={[.15,.42,.65,.95,1.3,1.65,1.85,2.1][i]}/></div>)}
  <div className="mentor__composition">
   <div ref={profile} className="mentor__portrait">
    <img className="mentor__image" src={portrait} alt={english?'Olha Hunko, cybersecurity mentor':'Ольга Гунько, ментор з кібербезпеки'} onLoad={()=>setLoaded(true)} ref={img=>{if(img?.complete&&img.naturalWidth)setLoaded(true);}}/>
    <div className="mentor__tiles" aria-hidden="true">{Array.from({length:20},(_,i)=><span className="mentor__tile" key={i} style={{left:(i%4)*25+'%',top:Math.floor(i/4)*20+'%','--mentor-tile-x':((i%4)/3*100)+'%','--mentor-tile-y':(Math.floor(i/4)/4*100)+'%',backgroundImage:'url("'+portrait+'")'} as CSSProperties}/>)}</div>
    {['tl','tr','bl','br'].map(c=><i key={c} className={'mentor__corner mentor__corner--'+c} aria-hidden="true"/>)}
    <div className="mentor__portrait-hud mentor__portrait-top"><span>PROFILE : 001</span><b>///</b></div>
    <div className="mentor__portrait-hud mentor__portrait-bottom"><span>CF-NET / VERIFIED EXPERT</span><span>008//</span></div>
    <div className="mentor__portrait-line" aria-hidden="true"/>
   </div>
   <div className="mentor__bio">
    <h3 className="mentor__name"><HeroDecode text={english?'Olha Hunko':'Ольга Гунько'} active={nameActive} delay={0} step={42} interval={45} scrambleTime={150} highlight={false}/></h3>
    <div className="mentor__roles">CEO, COO<br/>Cybersecurity Specialist &amp; Educator</div>
    <div className="mentor__rule" aria-hidden="true"/>
    <div className="mentor__description">{paragraphsText.map((p,i)=><p key={i} className={i===0?'mentor__paragraph':'mentor__typed-paragraph'}>{i===0?p:<TextType text={p} active={typingStage>=i} initialDelay={0} typingSpeed={typingSpeed}/>}</p>)}<p className="mentor__closing"><TextType text={english?'And we’ll figure out the rest together.':'А з усім іншим розберемося разом.'} active={closingActive} initialDelay={0} typingSpeed={20}/></p></div>
   </div>
  </div>
 </section>;
}
