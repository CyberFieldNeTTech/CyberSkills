import { useCallback,useEffect,useLayoutEffect,useRef,useState,type FormEvent,type KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import { legalHref, sectorHref } from '../sectorRoutes';
import TextType from '../components/TextType';
import TechnicalRows from '../components/TechnicalRows';

import { ButtonScrambleText,useButtonScramble } from '../components/ButtonScramble';
import ConnectionModal from '../components/ConnectionModal';
import bookIcon from '../assets/connection/booking-icon.svg';
import mobileBookIcon from '../assets/connection/booking-icon-mobile.svg';
import menuIcon from '../assets/connection/menu-icon.svg';
import rule from '../assets/connection/field-rule.svg';
import mobileRule from '../assets/connection/field-rule-mobile.svg';
import titleLarge from '../assets/connection/title-large.svg';
import titleSmall from '../assets/connection/title-small.svg';
import mobileTitleLarge from '../assets/connection/title-large-mobile.svg';
import mobileTitleSmall from '../assets/connection/title-small-mobile.svg';
import './ContactSection.scss';

type TurnstileApi = {render:(node:HTMLElement,options:Record<string,unknown>)=>string;execute:(id:string)=>void;remove:(id:string)=>void};
let turnstileLoad:Promise<TurnstileApi>|undefined;
function loadTurnstile():Promise<TurnstileApi>{
  const get=()=> (window as unknown as {turnstile?:TurnstileApi}).turnstile;
  if(get())return Promise.resolve(get()!);
  if(!turnstileLoad)turnstileLoad=new Promise<TurnstileApi>((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async=true;
    const timer=window.setTimeout(()=>{script.remove();reject(new Error('Verification timeout'));},15000);
    script.onload=()=>{clearTimeout(timer);const api=get();if(api)resolve(api);else reject(new Error('Verification unavailable'));};
    script.onerror=()=>{clearTimeout(timer);script.remove();reject(new Error('Verification unavailable'));};
    document.head.appendChild(script);
  }).catch(error=>{turnstileLoad=undefined;throw error;});
  return turnstileLoad;
}
async function verifyVisitor(node:HTMLElement):Promise<string>{
  const api=await loadTurnstile();
  return new Promise<string>((resolve,reject)=>{
    let id:string|undefined;
    const finish=(token?:string)=>{clearTimeout(timer);if(id!==undefined)api.remove(id);if(token)resolve(token);else reject(new Error('Verification failed'));};
    const timer=window.setTimeout(()=>finish(),30000);
    try{
      id=api.render(node,{sitekey:'0x4AAAAAAGzKrIFBlpA-_n5r',execution:'execute',callback:(token:string)=>finish(token),'error-callback':()=>finish(),'expired-callback':()=>finish(),'timeout-callback':()=>finish()});
      api.execute(id);
    }catch{finish();}
  });
}

const diagnostics=['CONNECTION PROTOCOL // 011','SECURE CHANNEL: ACTIVE'];
const transmission=['TRANSMISSION MODE: STANDBY','AWAITING USER INPUT_'];
const compactLayout = '(width < 1101px)';

function ContactRule() {
  return <picture className="contact__rule">
    <source media={compactLayout} srcSet={mobileRule}/>
    <img src={rule} alt=""/>
  </picture>;
}

export default function ContactSection({assemblyActive,onOpenMenu,onPrevious,menuOpen,canOpenModal,onOpenLegal,initialPlan=''}:{initialPlan?:string;assemblyActive:boolean;onOpenMenu:()=>void;onPrevious:()=>void;menuOpen:boolean;canOpenModal:boolean;onOpenLegal:(kind:'privacy'|'offer')=>void}){
  const {i18n}=useTranslation();
  const en=i18n.resolvedLanguage==='en';
  const stage=useRef<HTMLDivElement>(null);
  const [planOpen,setPlanOpen]=useState(false);
  const [activePlan,setActivePlan]=useState(0);
  const planRef=useRef<HTMLDivElement>(null);
  const planButton=useRef<HTMLButtonElement>(null);
  const options=['Minimum','Medium','Expert'];
  const [ready,setReady]=useState(false);
  const [modal,setModal]=useState(false);
  const [notice,setNotice]=useState(false);
  const [sending,setSending]=useState(false);
  const busy=useRef(false);
  const challenge=useRef<HTMLDivElement>(null);
  const preview=new URLSearchParams(location.search).get('preview')==='connection';
  const autoOpened=useRef(false);
  const [plan,setPlan]=useState(initialPlan);
  const close=useCallback(()=>setModal(false),[]);
  const previous=en?'PREVIOUS SECTOR':'ПОПЕРЕДНІЙ SECTOR';
  const menu=en?'MENU':'МЕНЮ';
  const booking=en?'BOOK YOUR SPOT':'ЗАБРОНЮВАТИ МІСЦЕ';
  const backMotion=useButtonScramble(previous);
  const menuMotion=useButtonScramble(menu);
  const bookMotion=useButtonScramble(booking);
  useLayoutEffect(()=>{
    if(!assemblyActive||!stage.current)return;
    const node=stage.current;
    setReady(false);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setReady(true);return;}
    const tl=gsap.timeline({onComplete:()=>setReady(true)});
    const ctx=gsap.context(()=>{
      // The transition opens onto an already composed signature.
      tl.fromTo('.contact__logo-small,.contact__logo-large',{autoAlpha:0},{autoAlpha:1,duration:.42,ease:'power2.out'},0);
      tl.fromTo('.contact__sector,.contact__previous',{autoAlpha:0},{autoAlpha:1,duration:.35},.12);
      tl.fromTo('.contact__slogan,.contact__socials span,.contact__legal span',{autoAlpha:0},{autoAlpha:1,duration:.42,stagger:.035},.30);
      tl.fromTo('.contact__rule',{scaleX:0},{scaleX:1,duration:.48,stagger:.06,ease:'power2.inOut'},.65);
      tl.fromTo('.contact__field-control',{autoAlpha:0},{autoAlpha:1,duration:.30,stagger:.06},.88);
      tl.fromTo('.contact__book',{autoAlpha:0},{autoAlpha:1,duration:.42,ease:'power2.out'},1.45);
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
  const submit=async(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    if(preview){setModal(true);return;}
    if(busy.current||!challenge.current)return;
    const form=e.currentTarget;
    const data=Object.fromEntries(new FormData(form));
    busy.current=true;setSending(true);setNotice(false);setPlanOpen(false);
    try{
      const token=await verifyVisitor(challenge.current);
      const response=await fetch('https://cyberfieldnet-mail.cyberfieldnettech.workers.dev/',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({...data,token}),signal:AbortSignal.timeout(20000)
      });
      const result=await response.json();
      if(!response.ok||result.success!==true)throw new Error('Submission failed');
      form.reset();setPlan('');setModal(true);
    }catch{setNotice(true);}
    finally{busy.current=false;setSending(false);}
  };
  const labels=en?['Your name','Phone number','Social profile','Selected plan']:['Твоє ім’я','Номер телефону','Профіль у соцмережі','Обраний тариф'];
  return <section id="contact" data-cursor-theme="dark" className={'contact'+(assemblyActive?' contact--live':'')}>
    <div ref={stage} className="contact__stage">
      <div className="contact__sector"><span>011//</span><span>{en?'Connection point':'Точка зв’язку'}</span></div>
      <a className="contact__previous contact__previous--desktop" href={sectorHref('support')} aria-label={previous}
        onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();backMotion.stop();onPrevious();}}
        onPointerEnter={e=>{if(e.pointerType==='mouse')backMotion.play();}} onPointerLeave={backMotion.stop}
        onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))backMotion.play();}} onBlur={backMotion.stop}>
        <img src={menuIcon} alt=""/><ButtonScrambleText label={previous} text={backMotion.text}/>
      </a>
      <button type="button" className="contact__previous contact__previous--mobile" aria-expanded={menuOpen} aria-label={menu}
        onClick={()=>{menuMotion.stop();onOpenMenu();}} onPointerEnter={e=>{if(e.pointerType==='mouse')menuMotion.play();}}
        onPointerLeave={menuMotion.stop} onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))menuMotion.play();}} onBlur={menuMotion.stop}>
        <ButtonScrambleText label={menu} text={menuMotion.text}/><img src={menuIcon} alt=""/>
      </button>
      <div className="contact__tech contact__tech--left"><TechnicalRows lines={diagnostics} active={assemblyActive} delay={.12} diagnostic profileStatuses/></div>
      <div className="contact__tech contact__tech--right"><TechnicalRows lines={transmission} active={assemblyActive} delay={.28} diagnostic/></div>
      <h1 className="contact__heading"><TextType text={en?'Shape your future.':'Ініціюй своє майбутнє.'} active={assemblyActive} initialDelay={300} typingSpeed={23}/></h1>
      <p className="contact__subtitle"><TextType text={en?'Your next version begins here.':'Твоя наступна версія починається тут.'} active={assemblyActive} initialDelay={420} typingSpeed={18}/></p>
      <form className="contact__form" onSubmit={submit} aria-busy={sending}>
        <div ref={challenge}/>
        <input name="website" tabIndex={-1} autoComplete="off" hidden/>
        <div className="contact__fields">
          {labels.slice(0,3).map((label,i)=><label className="contact__field" key={i}>
            <input className="contact__field-control" name={['name','phone','social'][i]} type={i===1?'tel':'text'} autoComplete={['name','tel','off'][i]} aria-label={label} placeholder={label} required={i<2} maxLength={[100,30,300][i]} disabled={!ready||sending} onChange={()=>setNotice(false)}/>
            {i<2&&<span className="contact__mobile-required" aria-hidden="true">{label}*</span>}
            <ContactRule/>
          </label>)}
          <div className={'contact__field contact__plan'+(planOpen?' is-open':'')} ref={planRef}>
            <button ref={planButton} type="button" className={'contact__field-control contact__plan-trigger'+(!plan?' is-placeholder':'')} aria-label={labels[3]+(plan?': '+plan:'')} aria-haspopup="listbox" aria-expanded={planOpen} aria-controls="contact-plan-options" aria-activedescendant={planOpen?'contact-plan-'+activePlan:undefined} role="combobox" disabled={!ready||sending} onKeyDown={planKeys} onClick={()=>{setActivePlan(Math.max(0,options.indexOf(plan)));setPlanOpen(v=>!v);}}>
              <span>{plan||labels[3]}</span><span className="contact__plan-indicator" aria-hidden="true"/>
            </button>
            <ContactRule/>
            <input type="hidden" name="plan" value={plan}/>
            {planOpen&&<div className="contact__plan-options" id="contact-plan-options" role="listbox" aria-label={labels[3]}>
              {options.map((name,i)=><div id={'contact-plan-'+i} key={name} role="option" aria-selected={plan===name} className={'contact__plan-option'+(activePlan===i?' is-active':'')} onPointerEnter={()=>setActivePlan(i)} onPointerDown={e=>e.preventDefault()} onClick={()=>pickPlan(name)}><span className="contact__plan-index">00{i+1}//</span><span>{name}</span></div>)}
            </div>}
          </div>
        </div>
        <button className="contact__book" type="submit" disabled={!ready||sending} aria-label={booking} onPointerEnter={e=>{if(e.pointerType==='mouse')bookMotion.play();}} onPointerLeave={bookMotion.stop} onFocus={bookMotion.play} onBlur={bookMotion.stop}>
          <picture><source media={compactLayout} srcSet={mobileBookIcon}/><img src={bookIcon} alt=""/></picture><span className="contact__book-text"><ButtonScrambleText label={booking} text={bookMotion.text}/></span>
        </button>
        {(notice||sending)&&<p className="contact__notice" role="status">{sending?(en?'Sending your application…':'Надсилання заявки…'):(en?'We couldn’t confirm your submission. Please try again.':'Не вдалося підтвердити надсилання. Спробуй ще раз.')}</p>}
      </form>
      <picture className="contact__logo-small"><source media={compactLayout} srcSet={mobileTitleSmall}/><img src={titleSmall} alt="The Grand"/></picture>
      <picture className="contact__logo-large"><source media={compactLayout} srcSet={mobileTitleLarge}/><img src={titleLarge} alt="Cyber Skills"/></picture>
      <div className="contact__slogan">{en?<><p><strong>Security</strong> waits. <strong>Hackers</strong> don’t.</p><p>Choose: <strong>watch</strong> <span className="contact__slogan-action">or act.</span></p></>:<><p><strong>Кібербезпека</strong> чекає. <strong>Хакери</strong> - ні.</p><p>Обери: <strong>спостерігати</strong> <span className="contact__slogan-action">чи діяти.</span></p></>}</div>
      <div className="contact__socials"><span><a href="https://www.instagram.com/cyberfield_net?igsh=OWxncTMzeHoxeHFz" target="_blank" rel="noopener noreferrer">Instagram</a></span><span><a href="https://www.linkedin.com/company/cyberfield-net/" target="_blank" rel="noopener noreferrer">LinkedIn</a></span><span><a href="https://t.me/cyberpole" target="_blank" rel="noopener noreferrer">Telegram</a></span><span><a href="https://www.facebook.com/profile.php?id=61552758282863" target="_blank" rel="noopener noreferrer">Facebook</a></span></div>
      <div className="contact__legal"><span>© 2026 CyberField NeT. {en?'All rights reserved.':'Всі права захищено.'}</span><span><a className="contact__privacy-link" href={legalHref('privacy')} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();onOpenLegal('privacy');}}>{en?'Privacy policy':'Політика конфіденційності.'}</a></span><span><a className="contact__privacy-link" href={legalHref('offer')} aria-label={en?'Public offer agreement':undefined} onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();onOpenLegal('offer');}}>{en?'Offer':'Оферта.'}</a></span></div>
    </div>
    
    <ConnectionModal open={modal&&canOpenModal} verified={true} onClose={close} english={en} preview={preview}/>
  </section>;
}
