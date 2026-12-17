import { useMemo, useState, useLayoutEffect, useRef } from 'react';
import privacy from '../../legal/privacy.html?raw';
import offer from '../../legal/offer.html?raw';
import './LegalOverlay.scss';
export type LegalKind='privacy'|'offer';
export default function LegalOverlay({kind,english,inert,onClose,onHome}:{kind:LegalKind;english:boolean;inert:boolean;onClose:()=>void;onHome:()=>void}){
 const [lang,setLang]=useState(english?'en':'uk');
 const root=useRef<HTMLDivElement>(null);
 const html=useMemo(()=>{
  const doc=new DOMParser().parseFromString(kind==='privacy'?privacy:offer,'text/html');
  doc.querySelectorAll('script,#legal-motion').forEach(n=>n.remove());
  doc.querySelectorAll<HTMLElement>('[data-uk][data-en]').forEach(n=>n.textContent=n.dataset[lang]??'');
  doc.querySelectorAll<HTMLElement>('.uk,.en').forEach(n=>n.hidden=!n.classList.contains(lang));
  return doc.body.innerHTML;
 },[kind,lang]);
 useLayoutEffect(()=>{root.current?.scrollTo(0,0);},[kind]);
 return <div ref={root} id={'legal-'+kind} tabIndex={-1} className="legal-overlay" data-cursor-theme="dark" lang={lang} inert={inert} onClick={e=>{
  const a=(e.target as Element).closest('a');if(!a)return;
  const href=a.getAttribute('href');
  if(href==='?lang=uk'||href==='?lang=en'){e.preventDefault();setLang(href.endsWith('en')?'en':'uk');}
  else if(href==='../#contact'){e.preventDefault();onClose();}
  else if(href==='../#home'){e.preventDefault();onHome();}
 }} dangerouslySetInnerHTML={{__html:html}}/>;
}
