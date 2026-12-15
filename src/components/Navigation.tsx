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
  ['nav.awareness', 'cyber-awareness'],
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
  const names:Record<string,string>={home:english?'Home':'Головна','about-course':english?'About the course':'Про курс','course-benefits':english?'Benefits':'Переваги',learning:english?'Learning':'Навчання',upgrade:english?'Your upgrade':'Твій апгрейд',mentor:english?'Your mentor':'Твій ментор',pricing:english?'Access levels':'Рівні доступу',support:english?'Support Center':'Центр підтримки','cyber-awareness':english?'Cyber awareness':'Кіберобізнаність'};
  const closeText = useButtonScramble(t('close'));
  const [triggers, setTriggers] = useState<number[]>(() => items.map(() => 0));
  const animateItem = (index: number) => setTriggers(values => values.map((value, i) => i === index ? value + 1 : value));
  useEffect(() => { if (!open) setTriggers(items.map(() => 0)); }, [open]);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (!open) { if (node.open) node.close(); return; }
    if (!node.open) node.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButton.current?.focus({ preventScroll: true });
    return () => { document.body.style.overflow = previous; if (node.open) node.close(); };
  }, [open]);

  const navigate = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    onClose();
    requestAnimationFrame(()=>onNavigate(id));
  };

  return (
    <dialog ref={dialog} id="hero-menu" className="navigation" aria-label={t('navigation')} onCancel={event => { event.preventDefault(); onClose(); }}>
      <button ref={closeButton} className="navigation__close" type="button" aria-label={t('close')} onPointerEnter={e => { if (e.pointerType === 'mouse') closeText.play(); }} onPointerLeave={closeText.stop} onFocus={e => { if (e.currentTarget.matches(':focus-visible')) closeText.play(); }} onBlur={closeText.stop} onClick={() => { closeText.stop(); onClose(); }}><ButtonScrambleText label={t('close')} text={closeText.text} /> <MenuPlus /></button>
      <CustomCursor enabled={open} dark />
      <nav className="navigation__list" aria-label={t('sections')}>
        {items.map(([label, id], i) => (
          <a className="navigation__item" href={'#' + id} key={id} aria-label={names[id]??t(label)} onPointerEnter={event => { if (event.pointerType === 'mouse') animateItem(i); }} onFocus={event => { if (event.currentTarget.matches(':focus-visible')) animateItem(i); }} onClick={event => navigate(event, id)} style={{ '--item-index': i } as React.CSSProperties}>
            <span className="navigation__index" aria-hidden="true">{String(i + 1).padStart(3, '0')}//</span>
            <ScrambleLabel label={names[id]??t(label)} open={open} index={i} trigger={triggers[i]} />
            <svg className="navigation__arrow" xmlns="http://www.w3.org/2000/svg" width="24" height="21" viewBox="0 0 34 30" fill="none" aria-hidden="true" focusable="false">
              <path d="M2.2 15H31.8 M19 2.2L31.8 15L19 27.8" stroke="#DB7053" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </a>
        ))}
      </nav>
    </dialog>
  );
}
