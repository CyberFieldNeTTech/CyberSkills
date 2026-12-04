import { useEffect, useRef } from 'react';
import { MenuPlus } from './PlusIcons';
import './Navigation.scss';

const items = [
  ['Про курс', 'about-course'],
  ['Для кого', 'audience'],
  ['Програма', 'curriculum'],
  ['Як навчаємо', 'learning-format'],
  ['Твій апгрейд', 'outcomes'],
  ['Експерт', 'instructor'],
  ['Тарифи', 'pricing'],
  ['FAQ', 'faq'],
] as const;

type Props = { open: boolean; onClose: () => void };

export default function Navigation({ open, onClose }: Props) {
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
    const target = document.getElementById(id);
    if (!target) return;
    onClose();
    requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
    });
  };

  return (
    <dialog ref={dialog} id="hero-menu" className="navigation" aria-label="Головне меню" onCancel={event => { event.preventDefault(); onClose(); }}>
      <button ref={closeButton} className="navigation__close" type="button" onClick={onClose}>Закрити <MenuPlus open={open}/></button>
      <nav className="navigation__list" aria-label="Розділи курсу">
        {items.map(([label, id], i) => (
          <a className="navigation__item" href={'#' + id} key={id} onClick={event => navigate(event, id)} style={{ '--item-index': i } as React.CSSProperties}>
            <span className="navigation__index" aria-hidden="true">{String(i + 1).padStart(3, '0')}//</span>
            <span className="navigation__label">{label}</span>
            <svg className="navigation__arrow" xmlns="http://www.w3.org/2000/svg" width="34" height="30" viewBox="0 0 34 30" fill="none" aria-hidden="true" focusable="false">
              <path d="M0 14.7279V16.7279H32V14.7279V12.7279H0V14.7279ZM33.4142 16.1421C34.1953 15.3611 34.1953 14.0947 33.4142 13.3137L20.6863 0.58577C19.9052 -0.195279 18.6389 -0.195279 17.8579 0.58577C17.0768 1.36682 17.0768 2.63315 17.8579 3.4142L29.1716 14.7279L17.8579 26.0416C17.0768 26.8227 17.0768 28.089 17.8579 28.87C18.6389 29.6511 19.9052 29.6511 20.6863 28.87L33.4142 16.1421Z" fill="#DB7053"/>
            </svg>
          </a>
        ))}
      </nav>
    </dialog>
  );
}
