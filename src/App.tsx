import SectorTransition, { type SectorTarget } from './components/SectorTransition';
import { useTranslation } from 'react-i18next';
import { useState, useCallback, useLayoutEffect, useEffect, useRef } from 'react';
import HeroSection from './sections/HeroSection';
import WhyThisCourseSection from './sections/WhyThisCourseSection';
import CourseBenefitsSection from './sections/CourseBenefitsSection';
import AudienceSection from './sections/AudienceSection';
import CourseProgramSection from './sections/CourseProgramSection';
import { normalizeLegacySectorUrl, readLegal, readSector, sectorHistoryUrl, sectorHref } from './sectorRoutes';
import { syncPageMetadata } from './i18n';
import { defaultSiteLanguage } from './sectorPages';
import LearningProcessSection from './sections/LearningProcessSection';
import UpgradeSection from './sections/UpgradeSection';
import MentorSection from './sections/MentorSection';
import PricingSection from './sections/PricingSection';
import SupportSection from './sections/SupportSection';
import ContactSection from './sections/ContactSection';
import CyberAwarenessSection from './sections/CyberAwarenessSection';
import LegalOverlay, { type LegalKind } from './components/LegalOverlay';
import Preloader from './components/Preloader';
import CustomCursor from './components/CustomCursor';
import Navigation from './components/Navigation';
import SectorNavText from './components/SectorNavText';
import { MenuPlus } from './components/PlusIcons';
import { useButtonScramble, ButtonScrambleText } from './components/ButtonScramble';

const sectors = [
  {id:'home',uk:'Головна',en:'Home',transitionUk:'THE GATEWAY',transitionEn:'THE GATEWAY'},
  {id:'about-course',uk:'Про курс',en:'About the course',transitionUk:'KNOWLEDGE INTERFACE',transitionEn:'KNOWLEDGE INTERFACE'},
  {id:'course-benefits',uk:'Переваги',en:'Benefits',transitionUk:'DATA MATRIX',transitionEn:'DATA MATRIX'},
  {id:'audience',uk:'Для кого',en:'Who it is for',transitionUk:'PROFILE IDENTIFICATION',transitionEn:'PROFILE IDENTIFICATION'},
  {id:'curriculum',uk:'Програма курсу',en:'Course program',transitionUk:'SKILL ARCHITECTURE',transitionEn:'SKILL ARCHITECTURE'},
  {id:'learning',uk:'Навчання',en:'Learning',transitionUk:'LEARNING PROTOCOL',transitionEn:'LEARNING PROTOCOL'},
  {id:'upgrade',uk:'Твій апгрейд',en:'Your upgrade',transitionUk:'SYSTEM UPGRADE',transitionEn:'SYSTEM UPGRADE'},
  {id:'mentor',uk:'Твій ментор',en:'Your mentor',transitionUk:'MENTOR PROFILE',transitionEn:'MENTOR PROFILE'},
  {id:'pricing',uk:'Рівні доступу',en:'Access levels',transitionUk:'ACCESS PROTOCOL',transitionEn:'ACCESS PROTOCOL'},
  {id:'support',uk:'Центр підтримки',en:'Support Center',transitionUk:'SUPPORT INTERFACE',transitionEn:'SUPPORT INTERFACE'},
  {id:'contact',uk:'Точка зв’язку',en:'Connection point',transitionUk:'CONNECTION PROTOCOL',transitionEn:'CONNECTION PROTOCOL'},
  {id:'cyber-awareness',uk:'Кіберобізнаність',en:'Cyber awareness',transitionUk:'Кіберобізнаність',transitionEn:'Cyber awareness'},
] as const;

function SectorLink({id,back=false,onNavigate,english,active,delay,shortName}:{id:string;back?:boolean;onNavigate:(id:string)=>void;english:boolean;active:boolean;delay:number;shortName?:string}){
  const index=sectors.findIndex(s=>s.id===id);
  const target=sectors[index];
  const name=(id==='mentor'?(english?'Mentor':'Ментор'):id==='curriculum'?(english?'Program':'Програма'):(english?target.en:target.uk)).toUpperCase();
  const number=String(index+1).padStart(3,'0');
  const formatLabel=(text:string)=>back?text+' //'+number:number+'// '+text;
  const label=formatLabel(shortName??name);
  const motion=useButtonScramble(label);
  return <a className={"sector-shell__link "+(back?"is-prev":"is-next")} href={sectorHref(id)} aria-label={formatLabel(name)}
    onPointerEnter={e=>{if(e.pointerType==='mouse')motion.play();}} onPointerLeave={motion.stop}
    onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))motion.play();}} onBlur={motion.stop}
    onClick={e=>{if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();motion.stop();onNavigate(id);}}>
    {back&&<MenuPlus/>}<SectorNavText label={label} text={motion.text} active={active} delay={delay} back={back}/>{!back&&<MenuPlus/>}
  </a>;
}

export default function App(){
  const {i18n,t}=useTranslation();
  const english=i18n.resolvedLanguage==='en';
  const [active,setActive]=useState(readSector);
  const [legal,setLegal]=useState<LegalKind|null>(()=>readLegal());
  const legalRef=useRef<LegalKind|null>(legal);
  const legalDestination=useRef<LegalKind|null>(null);
  const [bookingPlan,setBookingPlan]=useState('');
  const activeRef=useRef(active);
  const [assemblyReady,setAssemblyReady]=useState(true);
  const [transfer,setTransfer]=useState<SectorTarget|null>(null);
  const lock=useRef(false);
  const pendingHistory=useRef(false);
  const [menuOpen,setMenuOpen]=useState(false);
  const [loading,setLoading]=useState(true);
  const [videoReady,setVideoReady]=useState(active!=='home');
  const [videoActive,setVideoActive]=useState(false);
  const ready=useCallback(()=>setVideoReady(true),[]);
  const startVideo=useCallback(()=>setVideoActive(true),[]);
  const complete=useCallback(()=>setLoading(false),[]);
  const navigate=useCallback((id:string,historyAlready=false,plan='')=>{
    const index=sectors.findIndex(s=>s.id===id);
    if(index<0||id===activeRef.current||lock.current)return;
    const target=sectors[index];
    setBookingPlan(id==='contact'?plan:'');
    setMenuOpen(false);
    if(!historyAlready)history.pushState(null,'',sectorHistoryUrl(id));
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      setAssemblyReady(true);activeRef.current=target.id;setActive(target.id);return;
    }
    lock.current=true;
    setTransfer({from:activeRef.current,id:target.id,number:String(index+1).padStart(3,'0'),title:english?target.transitionEn:target.transitionUk});
  },[english]);
  const navigateLegal=useCallback((kind:LegalKind|null,historyAlready=false)=>{
    if(lock.current||kind===legalRef.current)return;
    if(!historyAlready)history.pushState(null,'',sectorHistoryUrl(kind?'legal-'+kind:'contact'));
    legalDestination.current=kind;
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){legalRef.current=kind;setLegal(kind);return;}
    lock.current=true;
    setTransfer({id:kind?'legal-'+kind:'contact',from:legalRef.current?'legal-'+legalRef.current:'contact',number:kind?(kind==='privacy'?'001':'002'):'011',title:kind?(kind==='privacy'?'PRIVACY POLICY':'PUBLIC OFFER'):'CONNECTION PROTOCOL'});
  },[]);
  const onHistory=useCallback(()=>{
    if(lock.current){pendingHistory.current=true;return;}
    normalizeLegacySectorUrl();
    const target=readSector();
    if(target==='contact'&&activeRef.current==='contact'){
      navigateLegal(readLegal(),true);
      return;
    }
    if(target!=='contact'&&legalRef.current){
      legalRef.current=null;legalDestination.current=null;setLegal(null);
    }
    navigate(target,true);
  },[navigate,navigateLegal]);
  useEffect(()=>{
    window.addEventListener('popstate',onHistory);
    window.addEventListener('hashchange',onHistory);
    return()=>{window.removeEventListener('popstate',onHistory);window.removeEventListener('hashchange',onHistory);};
  },[onHistory]);
  useEffect(()=>{
    if(active==='contact'&&!transfer)navigateLegal(readLegal(),true);
  },[active,transfer,navigateLegal]);
  const land=useCallback((id:string)=>{
    if(id.startsWith('legal-')||(id==='contact'&&legalRef.current)){legalRef.current=legalDestination.current;setLegal(legalDestination.current);return;}
    const target=sectors.find(s=>s.id===id);
    if(!target)return;
    setAssemblyReady(false);
    activeRef.current=target.id;setActive(target.id);
  },[]);
  const startAssembly=useCallback(()=>setAssemblyReady(true),[]);
  useLayoutEffect(()=>{
    window.scrollTo({top:0,behavior:'instant'});
  },[active]);
  useLayoutEffect(()=>{ syncPageMetadata(i18n.resolvedLanguage ?? defaultSiteLanguage); },[active,legal,i18n.resolvedLanguage]);
  const finishTransfer=useCallback((id:string)=>{
    lock.current=false;setTransfer(null);
    requestAnimationFrame(()=>{
      if(pendingHistory.current){pendingHistory.current=false;onHistory();return;}
      const target=document.getElementById(id);
      if(target){target.tabIndex=-1;target.focus({preventScroll:true});}
    });
  },[onHistory]);
  // Capture native section links too, without mounting any hidden sectors.
  const index=sectors.findIndex(s=>s.id===active);
  const closeMenu=useCallback(()=>setMenuOpen(false),[]);
  const menuText=useButtonScramble(t('menu'));
  const longSector=active==='curriculum'||active==='upgrade'||active==='cyber-awareness';
  return <>
    {loading&&<Preloader ready={videoReady} onReveal={startVideo} onComplete={complete}/>}
    <CustomCursor/>
    {transfer&&<SectorTransition target={transfer} onLand={land} onAssembly={startAssembly} onComplete={finishTransfer}/>}
    <main className={'sector-shell'+(longSector?' sector-shell--journey':'')+(active==='curriculum'?' sector-shell--curriculum':'')+(active==='learning'?' sector-shell--learning':'')+(active==='upgrade'?' sector-shell--upgrade':'')+(active==='mentor'?' sector-shell--mentor':'')+(active==='pricing'?' sector-shell--pricing':'')+(active==='support'?' sector-shell--support':'')} inert={loading||!!transfer||!!legal}>
      {active==='home'&&<div className="intro-overlap"><HeroSection active={videoActive||!loading} brandActive={!loading} onVideoReady={ready} onNavigate={navigate}/></div>}
      {active==='about-course'&&<div className="intro-overlap"><WhyThisCourseSection onNavigate={navigate} techActive={!loading&&assemblyReady} assemblyActive={!loading&&assemblyReady}/></div>}
      {active==='course-benefits'&&<CourseBenefitsSection techActive={!loading&&assemblyReady} assemblyActive={!loading&&assemblyReady}/>}
      {active==='audience'&&<AudienceSection techActive={!loading&&assemblyReady} assemblyActive={!loading&&assemblyReady}/>}
      {active==='curriculum'&&<CourseProgramSection assemblyActive={!loading&&assemblyReady} onBook={()=>navigate('contact')}/>}
      {active==='learning'&&<LearningProcessSection assemblyActive={!loading&&assemblyReady}/>}
      {active==='upgrade'&&<UpgradeSection assemblyActive={!loading&&assemblyReady}/>}
      {active==='mentor'&&<MentorSection assemblyActive={!loading&&assemblyReady}/>}
      {active==='pricing'&&<PricingSection onBook={plan=>navigate('contact',false,plan)} assemblyActive={!loading&&assemblyReady}/>}
      {active==='support'&&<SupportSection assemblyActive={!loading&&assemblyReady}/>}
      {active==='contact'&&<ContactSection initialPlan={bookingPlan} assemblyActive={!loading&&assemblyReady} canOpenModal={!loading&&!transfer&&!legal} onOpenLegal={navigateLegal} onPrevious={()=>navigate('support')} onOpenMenu={()=>setMenuOpen(true)} menuOpen={menuOpen}/>}
      {active==='cyber-awareness'&&<CyberAwarenessSection/>}
      {active!=='home'&&active!=='contact'&&<button className={"sector-shell__menu"+((active==='about-course'||active==='course-benefits'||active==='audience')?' sector-shell__menu--about':'')} type="button" aria-label={t('menu')} aria-expanded={menuOpen}
        onPointerEnter={e=>{if(e.pointerType==='mouse')menuText.play();}} onPointerLeave={menuText.stop}
        onFocus={e=>{if(e.currentTarget.matches(':focus-visible'))menuText.play();}} onBlur={menuText.stop}
        onClick={()=>{menuText.stop();setMenuOpen(true);}}><ButtonScrambleText label={t('menu')} text={menuText.text}/><MenuPlus/></button>}
      {index>=2&&active!=='contact'&&<nav key={active} className={"sector-shell__controls"+(active==='course-benefits'||active==='audience'?' sector-shell__controls--benefits':'')} aria-label={english?'Sector navigation':'Навігація секторами'}>
        {index+1<11&&<SectorLink id={sectors[index+1].id} onNavigate={navigate} english={english} shortName={english&&active==='course-benefits'?'AUDIENCE':undefined} active={!loading&&assemblyReady} delay={active==='mentor'?2200:active==='learning'?1500:active==='curriculum'||active==='upgrade'?850:1200}/>}
        <SectorLink id={sectors[index-1].id} back onNavigate={navigate} english={english} shortName={english?(active==='course-benefits'?'THE COURSE':active==='curriculum'?'AUDIENCE':undefined):undefined} active={!loading&&assemblyReady} delay={active==='mentor'?2200:active==='learning'?1500:active==='curriculum'||active==='upgrade'?850:1200}/>
      </nav>}
    </main>
    {legal&&<LegalOverlay kind={legal} english={english} inert={!!transfer} onClose={()=>navigateLegal(null)} onHome={()=>{legalRef.current=null;setLegal(null);navigate('home');}}/>}
    {active!=='home'&&<Navigation open={menuOpen} onClose={closeMenu} onNavigate={navigate}/>}
  </>;
}
