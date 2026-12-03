import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import './PlusIcons.scss';

type MenuPlusProps = { open?: boolean };

export function MenuPlus({ open = false }: MenuPlusProps) {
  const plus = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tween = gsap.to(plus.current, {
      rotation: open ? 45 : 0,
      transformOrigin: '50% 50%',
      duration: reduced ? 0 : 0.3,
      ease: 'power2.inOut',
    });
    return () => { tween.kill(); };
  }, [open]);
  return (
    <svg className="menu-plus" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" focusable="false">
      <path ref={plus} d="M9 7V0H7V7H0V9H7V16H9V9H16V7H9Z" fill="#DB7053"/>
    </svg>
  );
}

export function ButtonPlus() {
  return (
    <svg className="button-plus" width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true" focusable="false">
      <rect className="button-plus__frame" x="0.5" y="0.5" width="47" height="47" stroke="#172B36"/>
      <path className="button-plus__mark" d="M25.1999 22.8V14.4H22.7999V22.8H14.3999V25.2H22.7999V33.6H25.1999V25.2H33.5999V22.8H25.1999Z" fill="#DB7053"/>
    </svg>
  );
}
