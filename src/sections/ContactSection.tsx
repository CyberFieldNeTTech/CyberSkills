import { useCallback,useEffect,useLayoutEffect,useRef,useState,type FormEvent,type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import TextType from '../components/TextType';
import TechnicalRows from '../components/TechnicalRows';

import { ButtonScrambleText,useButtonScramble } from '../components/ButtonScramble';
import ConnectionModal from '../components/ConnectionModal';
import menuIcon from '../assets/connection/menu-icon.svg';
import bookIcon from '../assets/connection/booking-icon.svg';
import rule from '../assets/connection/field-rule.svg';
import titleLarge from '../assets/connection/title-large.svg?raw';
import titleSmall from '../assets/connection/title-small.svg?raw';
import './ContactSection.scss';

const diagnostics=['CONNECTION PROTOCOL // 011','SECURE CHANNEL: ACTIVE'];
const transmission=['TRANSMISSION MODE: STANDBY','AWAITING USER INPUT_'];
export default function ContactSection({assemblyActive,onNavigate,canOpenModal}:{assemblyActive:boolean;onNavigate:(id:string)=>void;canOpenModal:boolean}){
  const {i18n}=useTranslation();
  const en=i18n.resolvedLanguage==='en';
  const root=useRef<HTMLElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const [planOpen,setPlanOpen]=useState(false);
  const [activePlan,setActivePlan]=useState(0);
  const planRef=useRef<HTMLDivElement>(null);
  const planButton=useRef<HTMLButtonElement>(null);
  const options=['Minimum','Medium','Expert'];
  const [ready,setReady]=useState(false);
  const [modal,setModal]=useState(false);
  const [notice,setNotice]=useState(false);
  const preview=new URLSearchParams(location.search).get('preview')==='connection';
  const autoOpened=useRef(false);
  const [plan,setPlan]=useState('');
  const close=useCallback(()=>setModal(false),[]);
  const previous=en?'PREVIOUS SECTOR':'ПОПЕРЕДНІЙ SECTOR';
  const booking=en?'BOOK YOUR PLACE':'ЗАБРОНЮВАТИ МІСЦЕ';
  const backMotion=useButtonScramble(previous);
  const bookMotion=useButtonScramble(booking);
  useLayoutEffect(()=>{
    if(!assemblyActive||!stage.current)return;
    const node=stage.current;
    setReady(false);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setReady(true);return;}
    const tl=gsap.timeline({onComplete:()=>setReady(true)});
    const ctx=gsap.context(()=>{
      // One transmission travels through the actual responsive layout.
      const line=node.querySelector<HTMLElement>('.contact__transmission')!;
      const position=(selector:string,edge:'top'|'bottom'='top')=>{
        const rect=node.querySelector(selector)!.getBoundingClientRect();
        return rect[edge]-node.getBoundingClientRect().top;
      };
      tl.set(line,{y:0,autoAlpha:0,scaleX:0},0)
        .to(line,{autoAlpha:1,scaleX:1,duration:.32,ease:'power2.out'},0)
        .to(line,{y:()=>position('.contact__fields','bottom'),duration:.86,ease:'power2.inOut'},.32)
        .to(line,{y:()=>position('.contact__book','bottom'),duration:.44,ease:'power1.inOut'},1.18)
        .to(line,{y:()=>position('.contact__logo-large','bottom'),duration:.92,ease:'power2.inOut'},1.62)
        .to(line,{autoAlpha:0,duration:.32},2.54);
      tl.fromTo('.contact__sector,.contact__previous',{autoAlpha:0},{autoAlpha:1,duration:.3},.08);
      tl.fromTo('.contact__rule',{scaleX:0},{scaleX:1,duration:.32,stagger:.07,ease:'power2.out'},.85);
      tl.fromTo('.contact__field-control',{autoAlpha:0},{autoAlpha:1,duration:.24,stagger:.07},1.04);
      tl.fromTo('.contact__book',{autoAlpha:0},{autoAlpha:1,duration:.38},1.52);
      tl.fromTo('.contact__logo-small,.contact__logo-large',{autoAlpha:0},{autoAlpha:1,duration:.65,ease:'power2.out'},1.95);
      tl.fromTo('.contact__slogan,.contact__socials span,.contact__legal span',{autoAlpha:0},{autoAlpha:1,duration:.32,stagger:.035},2.48);
    },node);
    return()=>{tl.kill();ctx.revert();};
  },[assemblyActive]);
  useEffect(()=>{
    if(!preview||!ready||!canOpenModal||autoOpened.current)return;
    const timer=window.setTimeout(()=>{autoOpened.current=true;setModal(true);},450);
    return()=>window.clearTimeout(timer);
  },[preview,ready,canOpenModal]);
  useEffect(()=>{
    if(!planOpen)return;
    const outside=(e:PointerEvent)=>{if(!planRef.current?.contains(e.target as Node))setPlanOpen(false);};
    document.addEventListener('pointerdown',outside);
    return()=>document.removeEventListener('pointerdown',outside);
  },[planOpen]);
  const pickPlan=(value:string)=>{setPlan(value);setPlanOpen(false);setNotice(false);planButton.current?.focus();};
  const planKeys=(e:KeyboardEvent<HTMLButtonElement>)=>{
    if(e.key==='Escape'){setPlanOpen(false);return;}
    if(e.key==='Tab'){setPlanOpen(false);return;}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(!planOpen){setActivePlan(Math.max(0,options.indexOf(plan)));setPlanOpen(true);}
      else setActivePlan(i=>(i+(e.key==='ArrowDown'?1:2))%3);
    }else if(e.key==='Home'||e.key==='End'){
      if(planOpen){e.preventDefault();setActivePlan(e.key==='Home'?0:2);}
    }else if(planOpen&&(e.key==='Enter'||e.key===' ')){e.preventDefault();pickPlan(options[activePlan]);}
  };
  const submit=(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    if(preview){setModal(true);return;}
    setNotice(true);
  };
  const labels=en?['Your name','Phone number','Social media profile','Selected plan']:['Твоє ім’я','Номер телефону','Профіль у соцмережі','Обраний тариф'];
  return <section ref={root} id="contact" data-cursor-theme="dark" className={'contact'+(assemblyActive?' contact--live':'')}>
    <div ref={stage} className="contact__stage">
      <div className="contact__transmission" aria-hidden="true"><i/></div>
      <div className="contact__sector"><span>011//</span><span>{en?'Connection point':'Точка зв’язку'}</span></div>
      <a className="contact__previous" href="#support" onClick={e=>{e.preventDefault();onNavigate('support');}} aria-label={previous} onPointerEnter={e=>{if(e.pointerType==='mouse')backMotion.play();}} onPointerLeave={backMotion.stop} onFocus={backMotion.play} onBlur={backMotion.stop}><img src={menuIcon} alt=""/><ButtonScrambleText label={previous} text={backMotion.text}/></a>
      <div className="contact__tech contact__tech--left"><TechnicalRows lines={diagnostics} active={assemblyActive} delay={.12} diagnostic profileStatuses/></div>
      <div className="contact__tech contact__tech--right"><TechnicalRows lines={transmission} active={assemblyActive} delay={.28} diagnostic/></div>
      <h1 className="contact__heading"><TextType text={en?'Initiate your future.':'Ініціюй своє майбутнє.'} active={assemblyActive} initialDelay={350} typingSpeed={23}/></h1>
      <p className="contact__subtitle"><TextType text={en?'Your next version starts here.':'Твоя наступна версія починається тут.'} active={assemblyActive} initialDelay={500} typingSpeed={18}/></p>
      <form className="contact__form" onSubmit={submit}>
        <div className="contact__fields">
          {labels.slice(0,3).map((label,i)=><label className="contact__field" key={i}>
            <input className="contact__field-control" name={['name','phone','social'][i]} type={i===1?'tel':'text'} autoComplete={['name','tel','off'][i]} aria-label={label} placeholder={label} disabled={!ready} onChange={()=>setNotice(false)}/>
            <img className="contact__rule" src={rule} alt=""/>
          </label>)}
          <div className={'contact__field contact__plan'+(planOpen?' is-open':'')} ref={planRef}>
            <button ref={planButton} type="button" className={'contact__field-control contact__plan-trigger'+(!plan?' is-placeholder':'')} aria-label={labels[3]+(plan?': '+plan:'')} aria-haspopup="listbox" aria-expanded={planOpen} aria-controls="contact-plan-options" aria-activedescendant={planOpen?'contact-plan-'+activePlan:undefined} role="combobox" disabled={!ready} onKeyDown={planKeys} onClick={()=>{setActivePlan(Math.max(0,options.indexOf(plan)));setPlanOpen(v=>!v);}}>
              <span>{plan||labels[3]}</span><span className="contact__plan-indicator" aria-hidden="true"/>
            </button>
            <img className="contact__rule" src={rule} alt=""/>
            <input type="hidden" name="plan" value={plan}/>
            {planOpen&&<div className="contact__plan-options" id="contact-plan-options" role="listbox" aria-label={labels[3]}>
              {options.map((name,i)=><div id={'contact-plan-'+i} key={name} role="option" aria-selected={plan===name} className={'contact__plan-option'+(activePlan===i?' is-active':'')} onPointerEnter={()=>setActivePlan(i)} onPointerDown={e=>e.preventDefault()} onClick={()=>pickPlan(name)}><span className="contact__plan-index">00{i+1}//</span><span>{name}</span><span className="contact__plan-mark">{plan===name?'✓':'+'}</span></div>)}
            </div>}
          </div>
        </div>
        <button className="contact__book" type="submit" disabled={!ready} aria-label={booking} onPointerEnter={e=>{if(e.pointerType==='mouse')bookMotion.play();}} onPointerLeave={bookMotion.stop} onFocus={bookMotion.play} onBlur={bookMotion.stop}>
          <img src={bookIcon} alt=""/><span className="contact__book-text"><ButtonScrambleText label={booking} text={bookMotion.text}/></span>
        </button>
        {notice&&<p className="contact__notice" role="status">{en?'The form is not connected yet. No data has been sent.':'Форма ще не підключена. Дані не надіслано.'}</p>}
      </form>
      <div className="contact__logo-small" role="img" aria-label="The Grand" dangerouslySetInnerHTML={{__html:titleSmall}}/>
      <div className="contact__logo-large" role="img" aria-label="Cyber Skills" dangerouslySetInnerHTML={{__html:titleLarge}}/>
      <div className="contact__slogan">{en?<><p><strong>Cybersecurity</strong> waits. <strong>Hackers</strong> do not.</p><p>Choose: <strong>observe</strong> or act.</p></>:<><p><strong>Кібербезпека</strong> чекає. <strong>Хакери</strong> - ні.</p><p>Обери: <strong>спостерігати</strong> <span className="contact__slogan-action">чи діяти.</span></p></>}</div>
      <div className="contact__socials"><span>Instagram</span><span>Linkedin</span><span>Telegram</span><span>Facebook</span></div>
      <div className="contact__legal"><span>© 2026 CyberField NeT. {en?'All rights reserved.':'Всі права захищено.'}</span><span>{en?'Privacy policy.':'Політика конфіденційності.'}</span><span>{en?'Terms of offer.':'Оферта.'}</span></div>
    </div>
    <ConnectionModal open={modal&&preview} verified={preview} onClose={close} english={en} preview={preview}/>
  </section>;
}
