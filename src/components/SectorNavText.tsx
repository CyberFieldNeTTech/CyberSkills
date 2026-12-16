import {useEffect,useState} from 'react';
import TextType from './TextType';
import {ButtonScrambleText} from './ButtonScramble';

export default function SectorNavText({label,text,active,delay=0,back=false}:{label:string;text:string;active:boolean;delay?:number;back?:boolean}){
  const [done,setDone]=useState(false);
  const start=delay+(back?180:0);
  const duration=Array.from(label).length*16+35;
  useEffect(()=>{
    setDone(false);
    if(!active)return;
    if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setDone(true);return;}
    const timer=window.setTimeout(()=>setDone(true),start+duration);
    return ()=>window.clearTimeout(timer);
  },[active,label,start,duration]);
  return <span className={'sector-nav-text'+(done?' sector-nav-text--done':'')}>
    <span className="sector-nav-text__idle"><ButtonScrambleText label={label} text={text}/></span>
    {!done&&<span className="sector-nav-text__intro" aria-hidden="true"><TextType text={label} active={active} initialDelay={start} typingSpeed={16}/></span>}
  </span>;
}
