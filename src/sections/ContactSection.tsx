import { useCallback,useEffect,useLayoutEffect,useRef,useState,type CSSProperties,type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';
import TextType from '../components/TextType';
import TechnicalRows from '../components/TechnicalRows';
import { PixelArt,assemblePixels } from '../components/PixelAssembly';
import { ButtonScrambleText,useButtonScramble } from '../components/ButtonScramble';
import ConnectionModal from '../components/ConnectionModal';
import menuIcon from '../assets/connection/menu-icon.svg';
import bookIcon from '../assets/connection/booking-icon.svg';
import rule from '../assets/connection/field-rule.svg';
import titleLarge from '../assets/connection/title-large.svg';
import titleSmall from '../assets/connection/title-small.svg';
import './ContactSection.scss';

const diagnostics=['CONNECTION PROTOCOL // 011','SECURE CHANNEL: ACTIVE'];
const transmission=['TRANSMISSION MODE: STANDBY','AWAITING USER INPUT_'];
export default function ContactSection({assemblyActive,onNavigate,canOpenModal}:{assemblyActive:boolean;onNavigate:(id:string)=>void;canOpenModal:boolean}){
  const {i18n}=useTranslation();
  const en=i18n.resolvedLanguage==='en';
  const root=useRef<HTMLElement>(null);
  const stage=useRef<HTMLDivElement>(null);
  const [scale,setScale]=useState(1);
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
    const node=root.current!;
    const resize=()=>setScale(Math.min(node.clientWidth/1920,node.clientHeight/1002));
    resize();const observer=new ResizeObserver(resize);observer.observe(node);
    return()=>observer.disconnect();
  },[]);
  useLayoutEffect(()=>{
    if(!assemblyActive||!stage.current)return;
    const node=stage.current;
    setReady(false);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setReady(true);return;}
    const tl=gsap.timeline({onComplete:()=>setReady(true)});
    const ctx=gsap.context(()=>{
      tl.fromTo('.contact__sector,.contact__previous',{autoAlpha:0,y:-5},{autoAlpha:1,y:0,duration:.32,stagger:.13,ease:'power2.out'},0);
      tl.fromTo('.contact__field',{autoAlpha:0,y:6},{autoAlpha:1,y:0,duration:.3,stagger:.11,ease:'power2.out'},.78);
      tl.fromTo('.contact__rule',{scaleX:0},{scaleX:1,duration:.45,stagger:.11,ease:'power3.out'},.72);
      tl.fromTo('.contact__book img',{autoAlpha:0,scale:.75,rotation:-90},{autoAlpha:1,scale:1,rotation:0,duration:.4,ease:'power3.out',clearProps:'transform'},1.38);
      tl.fromTo('.contact__book-text',{clipPath:'inset(0 100% 0 0)',autoAlpha:0},{clipPath:'inset(0 0% 0 0)',autoAlpha:1,duration:.48,ease:'power2.out'},1.52);
      assemblePixels(tl,node.querySelector<SVGSVGElement>('.contact__logo-small')!,59,8,1.3,.52);
      assemblePixels(tl,node.querySelector<SVGSVGElement>('.contact__logo-large')!,75,8,1.68,.78);
      tl.fromTo('.contact__slogan,.contact__socials span,.contact__legal span',{autoAlpha:0,y:5},{autoAlpha:1,y:0,duration:.32,stagger:.055,ease:'power2.out'},2.12);
    },node);
    return()=>{tl.kill();ctx.revert();};
  },[assemblyActive]);
  useEffect(()=>{
    if(!preview||!ready||!canOpenModal||autoOpened.current)return;
    const timer=window.setTimeout(()=>{autoOpened.current=true;setModal(true);},450);
    return()=>window.clearTimeout(timer);
  },[preview,ready,canOpenModal]);
  const submit=(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();
    if(preview){setModal(true);return;}
    setNotice(true);
  };
  const labels=en?['Your name','Phone number','Social media profile','Selected plan']:['Твоє ім’я','Номер телефону','Профіль у соцмережі','Обраний тариф'];
  return <section ref={root} id="contact" data-cursor-theme="dark" className={'contact'+(assemblyActive?' contact--live':'')} style={{'--contact-scale':scale} as CSSProperties}>
    <div ref={stage} className="contact__stage">
      <div className="contact__sector"><span>011//</span><span>{en?'Connection point':'Точка зв’язку'}</span></div>
      <a className="contact__previous" href="#support" onClick={e=>{e.preventDefault();onNavigate('support');}} aria-label={previous} onPointerEnter={e=>{if(e.pointerType==='mouse')backMotion.play();}} onPointerLeave={backMotion.stop} onFocus={backMotion.play} onBlur={backMotion.stop}><img src={menuIcon} alt=""/><ButtonScrambleText label={previous} text={backMotion.text}/></a>
      <div className="contact__tech contact__tech--left"><TechnicalRows lines={diagnostics} active={assemblyActive} diagnostic profileStatuses/></div>
      <div className="contact__tech contact__tech--right"><TechnicalRows lines={transmission} active={assemblyActive} delay={.2} diagnostic/></div>
      <h1 className="contact__heading"><TextType text={en?'Initiate your future.':'Ініціюй своє майбутнє.'} active={assemblyActive} initialDelay={260} typingSpeed={23}/></h1>
      <p className="contact__subtitle"><TextType text={en?'Your next version starts here.':'Твоя наступна версія починається тут.'} active={assemblyActive} initialDelay={720} typingSpeed={18}/></p>
      <form className="contact__form" onSubmit={submit}>
        <div className="contact__fields">
          {labels.slice(0,3).map((label,i)=><label className="contact__field" key={i}>
            <input className="contact__field-control" name={['name','phone','social'][i]} type={i===1?'tel':'text'} autoComplete={['name','tel','off'][i]} aria-label={label} placeholder={label} disabled={!ready} onChange={()=>setNotice(false)}/>
            <img className="contact__rule" src={rule} alt=""/>
          </label>)}
          <label className="contact__field">
            <select className={'contact__field-control'+(!plan?' is-placeholder':'')} value={plan} onChange={e=>{setPlan(e.target.value);setNotice(false);}} name="plan" aria-label={labels[3]} disabled={!ready}>
              <option value="">{labels[3]}</option>
              {['Minimum','Medium','Expert'].map(name=><option key={name}>{name}</option>)}
            </select>
            <img className="contact__rule" src={rule} alt=""/>
          </label>
        </div>
        <button className="contact__book" type="submit" disabled={!ready} aria-label={booking} onPointerEnter={e=>{if(e.pointerType==='mouse')bookMotion.play();}} onPointerLeave={bookMotion.stop} onFocus={bookMotion.play} onBlur={bookMotion.stop}>
          <img src={bookIcon} alt=""/><span className="contact__book-text"><ButtonScrambleText label={booking} text={bookMotion.text}/></span>
        </button>
        {notice&&<p className="contact__notice" role="status">{en?'The form is not connected yet. No data has been sent.':'Форма ще не підключена. Дані не надіслано.'}</p>}
      </form>
      <PixelArt src={titleSmall} width={446} height={56} className="contact__logo-small" label="The Grand"/>
      <PixelArt src={titleLarge} width={1920} height={222} className="contact__logo-large" label="Cyber Skills"/>
      <div className="contact__slogan">{en?<><p><strong>Cybersecurity</strong> waits. <strong>Hackers</strong> do not.</p><p>Choose: <strong>observe</strong> or act.</p></>:<><p><strong>Кібербезпека</strong> чекає. <strong>Хакери</strong> - ні.</p><p>Обери: <strong>спостерігати</strong> <span className="contact__slogan-action">чи діяти.</span></p></>}</div>
      <div className="contact__socials"><span>Instagram</span><span>Linkedin</span><span>Telegram</span><span>Facebook</span></div>
      <div className="contact__legal"><span>© 2026 CyberField NeT. {en?'All rights reserved.':'Всі права захищено.'}</span><span>{en?'Privacy policy.':'Політика конфіденційності.'}</span><span>{en?'Terms of offer.':'Оферта.'}</span></div>
    </div>
    <ConnectionModal open={modal&&preview} verified={preview} onClose={close} english={en} preview={preview}/>
  </section>;
}
