import { sectorHref } from '../sectorRoutes';
import { useEffect, useRef, useState } from 'react';
import { MenuPlus } from './PlusIcons';
import CustomCursor from './CustomCursor';
import './Navigation.scss';
import { useTranslation } from 'react-i18next';
import { useButtonScramble, ButtonScrambleText } from './ButtonScramble';

const items = [
  ['nav.home', 'home'],
  ['nav.about', 'about-course'],
  ['nav.benefits', 'course-benefits'],
  ['nav.audience', 'audience'],
  ['nav.curriculum', 'curriculum'],
  ['nav.learning','learning'],
  ['nav.upgrade','upgrade'],
  ['nav.mentor','mentor'],
  ['nav.pricing','pricing'],
  ['nav.support','support'],
  ['nav.contact', 'contact'],
  ['awareness.label', 'cyber-awareness'],
] as const;

const SCRAMBLE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function ScrambleLabel({ label, open, index, trigger }: {
  label: string; open: boolean; index: number; trigger: number;
}) {
  const [text, setText] = useState(label);
  useEffect(() => {
    if (!open || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setText(label);
      return;
    }
    let timer = 0;
    const run = () => {
      const start = performance.now();
      const tick = () => {
        const progress = Math.min(1, (performance.now() - start) / 300);
        const count = Math.floor(label.length * progress);
        setText(progress === 1 ? label : Array.from(label, (char, i) =>
          char === ' ' || i < count ? char :
            SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)]
        ).join(''));
        if (progress === 1) window.clearInterval(timer);
      };
      tick();
      timer = window.setInterval(tick, 30);
    };
    const delay = window.setTimeout(run, trigger === 0 ? index * 60 : 0);
    return () => { window.clearTimeout(delay); window.clearInterval(timer); };
  }, [label, open, index, trigger]);
  return <span className="navigation__label" aria-hidden="true">{text}</span>;
}

type Props = { open: boolean; onClose: () => void; onNavigate: (id:string)=>void };

export default function Navigation({ open, onClose, onNavigate }: Props) {
  const { t, i18n } = useTranslation();
  const english=i18n.resolvedLanguage==='en';
  const names:Record<string,string>={home:english?'Home':'Головна','about-course':english?'About the course':'Про курс','course-benefits':english?'Benefits':'Переваги',learning:english?'Learning':'Навчання',upgrade:english?'Your upgrade':'Твій апгрейд',mentor:english?'Mentor':'Ментор',pricing:english?'Access levels':'Рівні доступу',support:english?'Support Center':'Центр підтримки',contact:english?'Connection point':'Точка зв’язку'};
  const closeText = useButtonScramble(t('close'));
  const [triggers, setTriggers] = useState<number[]>(() => items.map(() => 0));
  const animateItem = (index: number) => setTriggers(values => values.map((value, i) => i === index ? value + 1 : value));
  useEffect(() => { if (!open) setTriggers(items.map(() => 0)); }, [open]);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const canvas=useRef<HTMLCanvasElement>(null);
  const [revealed,setRevealed]=useState(false);
  const progress=useRef(0);
  const pendingTarget=useRef<string|null>(null);
  const navigateRef=useRef(onNavigate);
  navigateRef.current=onNavigate;
  useEffect(() => {
    const node = dialog.current;
    const surface=canvas.current;
    if(!node||!surface)return;
    if(!open&&!node.open)return;
    if(!open&&pendingTarget.current){
      const target=pendingTarget.current;pendingTarget.current=null;
      setRevealed(false);progress.current=0;
      node.close();
      const frame=requestAnimationFrame(()=>navigateRef.current(target));
      return()=>cancelAnimationFrame(frame);
    }
    if(open&&!node.open)node.showModal();
    const ctx=surface.getContext('2d');
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame=0,w=0,h=0;
    const resize=()=>{w=window.innerWidth;h=window.innerHeight;const d=Math.min(window.devicePixelRatio||1,2);surface.width=Math.round(w*d);surface.height=Math.round(h*d);ctx?.setTransform(d,0,0,d,0,0);};
    resize();
    const old=document.body.style.overflow;
    document.body.style.overflow='hidden';
    const from=progress.current,to=open?1:0,duration=reduced?0:open?650:540;
    if(!open)setRevealed(false);
    const start=performance.now();
    const draw=(now:number)=>{
      const p=duration?Math.min(1,(now-start)/duration):1;
      progress.current=from+(to-from)*p;
      if(ctx){
        ctx.clearRect(0,0,w,h);
        const cols=Math.ceil(w/80),rows=Math.ceil(h/80);
        for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
          const pos=((x+.5)/cols)*.72+((y+.5)/rows)*.28;
          const q=Math.max(0,Math.min(1,(progress.current-pos*.42)/.58));
          const alpha=q*q*(3-2*q);
          if(!alpha)continue;
          ctx.globalAlpha=alpha;ctx.fillStyle='#172B36';ctx.fillRect(x*80,y*80,80,80);
          ctx.globalAlpha=alpha*.12;ctx.strokeStyle='#AFC3CC';ctx.strokeRect(x*80+.5,y*80+.5,80,80);
          ctx.globalAlpha=Math.sin(Math.PI*q)*.75;ctx.strokeStyle='#AFC3CC';ctx.beginPath();ctx.moveTo(x*80+.5,y*80+.5);ctx.lineTo(x*80+24,y*80+.5);ctx.stroke();
        }
        ctx.globalAlpha=1;
      }
      if(p<1)frame=requestAnimationFrame(draw);
      else if(open){setRevealed(true);closeButton.current?.focus({preventScroll:true});}
      else {node.close();document.body.style.overflow=old;}
    };
    frame=requestAnimationFrame(draw);
    window.addEventListener('resize',resize);
    return()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);document.body.style.overflow=old;};
  }, [open]);

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    pendingTarget.current=id;
    onClose();
  };

  return (
    <dialog ref={dialog} id="hero-menu" className={"navigation"+(revealed?" is-revealed":"")} aria-label={t('navigation')} onCancel={event => { event.preventDefault(); onClose(); }}>
      <canvas ref={canvas} className="navigation__pixels" aria-hidden="true"/>
      <button ref={closeButton} className="navigation__close" type="button" aria-label={t('close')} onPointerEnter={e => { if (e.pointerType === 'mouse') closeText.play(); }} onPointerLeave={closeText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) closeText.play(); }} onBlur={closeText.stop} onClick={() => { closeText.stop(); onClose(); }}><ButtonScrambleText label={t('close')} text={closeText.text} /> <MenuPlus /></button>
      <CustomCursor enabled={open} dark />
      <nav className="navigation__list" aria-label={t('sections')}>
        {items.map(([label, id], i) => (
          <a className="navigation__item" href={sectorHref(id)} key={id} aria-label={names[id]??t(label)} onPointerEnter={event => { if (event.pointerType === 'mouse') animateItem(i); }} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) animateItem(i); }} onClick={event => navigate(event, id)} style={{ '--item-index': i } as React.CSSProperties}>
            <span className="navigation__index" aria-hidden="true">{String(i + 1).padStart(3, '0')}//</span>
            <ScrambleLabel label={names[id]??t(label)} open={revealed} index={i} trigger={triggers[i]} />
            <svg className="navigation__arrow" xmlns="http://www.w3.org/2000/svg" width="24" height="21" viewBox="0 0 34 30" fill="none" aria-hidden="true" focusable="false">
              <path d="M2.2 15H31.8 M19 2.2L31.8 15L19 27.8" stroke="#DB7053" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        ))}
      </nav>
    </dialog>
  );
}
