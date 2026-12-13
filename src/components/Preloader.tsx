import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import './Preloader.scss';

const TITLE = 'CyberField NeT';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
type Props = { ready: boolean; onReveal: () => void; onComplete: () => void };
const groups = [
  ['tl', 'SYSTEM : CF-NET', '', 'MODE : INITIALIZATION', 'NODE : 001'],
  ['tr', 'NETWORK PROTOCOL', '', 'CONNECTION : SECURE', 'STATUS     : ONLINE'],
  ['bl', 'CORE SYSTEM', '', 'ENVIRONMENT : READY', '[ INITIALIZED ]'],
  ['br', 'ACCESS CONTROL', '', 'SESSION : ACTIVE', '[ VERIFIED ]'],
];
export default function Preloader({ ready, onReveal, onComplete }: Props) {
  const { t } = useTranslation();
  const readyRef = useRef(ready);
  const [progress, setProgress] = useState(0);
  const [decoded, setDecoded] = useState(TITLE);
  const [status, setStatus] = useState('ESTABLISHING CONNECTION');
  const [exiting, setExiting] = useState(false);
  const [size, setSize] = useState(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => { const resize = () => setSize({w:window.innerWidth,h:window.innerHeight}); window.addEventListener('resize',resize); return () => window.removeEventListener('resize',resize); }, []);
  useEffect(() => { readyRef.current = ready; }, [ready]);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    const min = reduced ? 0 : 2100;
    let fontsReady = !document.fonts;
    let cancelled = false;
    if (document.fonts) void Promise.allSettled([
      document.fonts.load('400 76px "Departure Mono"'),
      document.fonts.load('500 16px "Fira Code"'), document.fonts.ready,
    ]).then(() => { if (!cancelled) fontsReady = true; });
    let tick = 0, verify = 0, reveal = 0, finish = 0;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const step = () => {
      const elapsed = performance.now() - start;
      const done = (readyRef.current && (fontsReady || elapsed >= 2500) && elapsed >= min) || elapsed >= 5500;
      setProgress(done ? 100 : Math.min(95, Math.floor(95 * Math.max(0,elapsed-350) / Math.max(min-350,1))));
      const n = Math.floor(TITLE.length * Math.max(0,Math.min(1,(elapsed-350)/850)));
      setDecoded(reduced || done ? TITLE : Array.from(TITLE,(c,i)=>c===' '||i<n?c:CHARS[Math.floor(Math.random()*CHARS.length)]).join(''));
      if (done) {
        verify = window.setTimeout(() => {
          setStatus('VERIFYING ACCESS');
          reveal = window.setTimeout(() => {
            setStatus('ACCESS GRANTED');
            finish = window.setTimeout(() => {
              onReveal();
              setExiting(true);
              tick = window.setTimeout(onComplete,reduced?0:1100);
            },reduced?0:420);
          },reduced?0:420);
        },reduced?0:100);
      } else tick = window.setTimeout(step,reduced?100:40);
    };
    step();
    return () => { cancelled=true; [tick,verify,reveal,finish].forEach(id=>window.clearTimeout(id)); document.body.style.overflow=previous; };
  },[onReveal,onComplete]);
  const {w,h}=size;
  const cols=Math.ceil(w/80),rows=Math.ceil(h/80);
  const cells=Array.from({length:cols*rows},(_,i)=>({x:i%cols*80,y:Math.floor(i/cols)*80,delay:((i%cols+.5)/cols*.72+(Math.floor(i/cols)+.5)/rows*.28)*.60,accent:(i%cols+2*Math.floor(i/cols))%7===0}));
  return <div className={'preloader'+(exiting?' preloader--exit':'')} data-cursor-theme="dark" role="status" aria-label={t('loading')}>
    <svg className="preloader__grid" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {Array.from({length:Math.floor(w/80)},(_,i)=><line key={'v'+i} x1={(i+1)*80} x2={(i+1)*80} y1="0" y2={h} pathLength="1" style={{animationDelay:Math.abs((i+1)*80-w/2)/w*.6+'s'}}/>)}
      {Array.from({length:Math.floor(h/80)},(_,i)=><line key={'h'+i} x1="0" x2={w} y1={(i+1)*80} y2={(i+1)*80} pathLength="1" style={{animationDelay:Math.abs((i+1)*80-h/2)/h*.6+'s'}}/>)}
    </svg>
    <div className="preloader__inner" aria-hidden="true">
      {groups.map(([position,...rows])=><div key={position} className={'preloader__tech is-'+position}>{rows.join('\n')}</div>)}
      <div className="preloader__frame">{['tl','tr','bl','br'].map(p=><span key={p} className={'preloader__corner is-'+p}/>)}</div>
      <div className="preloader__title"><span className="preloader__measure">{TITLE}</span><span className="preloader__decoded">{decoded}</span></div>
      <div className="preloader__subtitle">NETWORK INITIALIZATION</div>
      <div className="preloader__status">{status}</div>
      <div className="preloader__line"><div className="preloader__fill" style={{width:progress+'%'}}/></div>
      <div className="preloader__secure">[ SECURE ENVIRONMENT ]</div>
    </div>
    {exiting&&<svg className="preloader__scatter" viewBox={`0 0 ${w} ${h}`} aria-hidden="true">{cells.map(({x,y,delay,accent},i)=><g key={i}><rect x={x} y={y} width="80" height="80" style={{animationDelay:delay+'s'}}/><path d={'M'+(x+.5)+' '+(y+.5)+' h24'} stroke={accent?'#DB7053':'#AFC3CC'} style={{animationDelay:delay+'s'}}/></g>)}</svg>}
  </div>;
}
