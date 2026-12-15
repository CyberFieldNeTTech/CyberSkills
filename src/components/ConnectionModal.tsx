import { useLayoutEffect,useRef,useState } from 'react';
import { gsap } from 'gsap';
import CustomCursor from './CustomCursor';
import TextType from './TextType';
import { PixelArt,assemblePixels } from './PixelAssembly';
import { ButtonScrambleText,useButtonScramble } from './ButtonScramble';
import closeIcon from '../assets/connection/close-button-icon.svg';
import closeCross from '../assets/connection/close-cross.svg';
import cornerTL from '../assets/connection/corner-tl.svg';
import cornerTR from '../assets/connection/corner-tr.svg';
import cornerBL from '../assets/connection/corner-bl.svg';
import cornerBR from '../assets/connection/corner-br.svg';
import outer from '../assets/connection/scanner-outer.svg';
import inner from '../assets/connection/scanner-inner.svg';
import arcs from '../assets/connection/scanner-arcs.svg';
import corners from '../assets/connection/scanner-corners.svg';
import check from '../assets/connection/scanner-check.svg';
import './ConnectionModal.scss';

type Props={open:boolean;verified:boolean;onClose:()=>void;english:boolean;preview?:boolean};
export default function ConnectionModal({open,verified,onClose,english:en,preview=false}:Props){
  const dialog=useRef<HTMLDialogElement>(null);
  const closeButton=useRef<HTMLButtonElement>(null);
  const [phase,setPhase]=useState<'verify'|'transmit'|'success'>('verify');
  const label=en?'CLOSE':'ЗАКРИТИ';
  const motion=useButtonScramble(label);
  useLayoutEffect(()=>{
    const node=dialog.current!;
    if(!open)return;
    const focus=document.activeElement as HTMLElement|null;
    if(!node.open)node.showModal();
    const previous=document.body.style.overflow;
    document.body.style.overflow='hidden';
    closeButton.current?.focus({preventScroll:true});
    return()=>{if(node.open)node.close();document.body.style.overflow=previous;focus?.focus({preventScroll:true});};
  },[open]);
  useLayoutEffect(()=>{
    if(!open)return;
    const node=dialog.current!;
    setPhase('verify');
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){setPhase(verified?'success':'verify');return;}
    const ctx=gsap.context(()=>{
      const tl=gsap.timeline();
      tl.fromTo('.connection-modal__frame',{clipPath:'inset(49% 49% 49% 49%)',autoAlpha:0},{clipPath:'inset(0% 0% 0% 0%)',autoAlpha:1,duration:.42,ease:'power2.out'},0);
      // The four original frame corners converge independently, then lock in place.
      gsap.utils.toArray<HTMLElement>('.connection-modal__corner').forEach((el,i)=>{
        tl.fromTo(el,{x:i%2?14:-14,y:i<2?-14:14,autoAlpha:0},{x:0,y:0,autoAlpha:1,duration:.4,ease:'power3.out'},.12+i*.045);
      });
      tl.fromTo('.connection-modal__header,.connection-modal__x',{autoAlpha:0},{autoAlpha:1,duration:.22},.3);
      tl.fromTo('.connection-modal__ring--outer',{scale:.65,autoAlpha:0,rotation:-65},{scale:1,autoAlpha:1,rotation:0,duration:.45,ease:'power3.out'},.35);
      tl.fromTo('.connection-modal__ring--inner',{scale:.8,autoAlpha:0,rotation:45},{scale:1,autoAlpha:1,rotation:0,duration:.45,ease:'power3.out'},.45);
      tl.fromTo('.connection-modal__ring--arcs,.connection-modal__ring--corners',{autoAlpha:0},{autoAlpha:1,duration:.25},.6);
      tl.to('.connection-modal__ring--arcs',{rotation:360,duration:1.04,ease:'power1.inOut'},.65);
      tl.to('.connection-modal__ring--inner',{rotation:-360,duration:1.04,ease:'power1.inOut'},.65);
      tl.fromTo('.connection-modal__scan',{y:0,autoAlpha:0},{y:72,autoAlpha:1,duration:.72,ease:'power1.inOut'},.65);
      tl.to('.connection-modal__scan',{autoAlpha:0,duration:.18},1.37);
      tl.fromTo('.connection-modal__status',{autoAlpha:0},{autoAlpha:1,duration:.25},.55);
      if(verified){
        tl.call(()=>setPhase('transmit'),[],1.05);
        assemblePixels(tl,node.querySelector<SVGSVGElement>('.connection-modal__check')!,7,5,1.66,.35,true);
        tl.call(()=>setPhase('success'),[],1.7);
        tl.fromTo('.connection-modal__close',{autoAlpha:0,y:6},{autoAlpha:1,y:0,duration:.35,ease:'power2.out'},2.35);
      }
    },node);
    return()=>ctx.revert();
  },[open,verified]);
  const success=verified&&phase==='success';
  return <dialog ref={dialog} className="connection-modal" aria-label={en?'Connection verification':'Перевірка зв’язку'} onCancel={e=>{e.preventDefault();onClose();}} onClick={e=>{if(e.target===dialog.current)onClose();}}>
    <div className="connection-modal__surface">
      {preview&&<span className="connection-modal__preview">{en?'ANIMATION PREVIEW · NO DATA SENT':'ПЕРЕГЛЯД АНІМАЦІЇ · ДАНІ НЕ НАДІСЛАНО'}</span>}
      <div className="connection-modal__frame"/>
      {[cornerTL,cornerTR,cornerBL,cornerBR].map((src,i)=><img key={i} className={'connection-modal__corner connection-modal__corner--'+['tl','tr','bl','br'][i]} src={src} alt=""/>)}
      <div className="connection-modal__panel">
        <p className="connection-modal__header"><TextType text="CONNECTION VERIFICATION // 011" active={open} initialDelay={260} typingSpeed={16}/></p>
        <button ref={closeButton} type="button" className="connection-modal__x" aria-label={label} onClick={onClose}><img src={closeCross} alt=""/></button>
        <div className="connection-modal__scanner" aria-hidden="true">
          {[[outer,'outer'],[inner,'inner'],[arcs,'arcs'],[corners,'corners']].map(([src,name])=><div key={name} className={'connection-modal__ring connection-modal__ring--'+name}><img src={src} alt=""/></div>)}
          <div className="connection-modal__scan"/>
          <PixelArt className={'connection-modal__check'+(!success?' is-inactive':'')} src={check} width={38.8889} height={27.7778}/>
        </div>
        <p className="connection-modal__status" role="status"><TextType key={phase} text={success?'CONNECTION ESTABLISHED_':phase==='transmit'?'TRANSMISSION CHECK_':'CONNECTION VERIFICATION_'} active={open} initialDelay={0} typingSpeed={14}/></p>
        <h2 className="connection-modal__title">{success&&<TextType text={en?'Connection established':'Зв’язок встановлено'} active={success} initialDelay={100} typingSpeed={20}/>}</h2>
        <p className="connection-modal__message">{success&&<TextType text={en?'We will be in touch shortly.':'Незабаром ми зв’яжемося з тобою.'} active={success} initialDelay={500} typingSpeed={15}/>}</p>
        <button className="connection-modal__close" type="button" tabIndex={success?0:-1} disabled={!success} aria-label={label} onClick={onClose} onPointerEnter={e=>{if(e.pointerType==='mouse')motion.play();}} onPointerLeave={motion.stop} onFocus={motion.play} onBlur={motion.stop}><img src={closeIcon} alt=""/><ButtonScrambleText label={label} text={motion.text}/></button>
      </div>
    </div>
    <CustomCursor enabled={open} dark/>
  </dialog>;
}
