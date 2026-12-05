import { useEffect, useRef } from 'react';
import './CustomCursor.scss';

const interactive = 'a[href], button, [role="button"], [role="link"], [data-cursor="interactive"], select, summary';
const native = 'input, textarea, [contenteditable]:not([contenteditable="false"]), [data-cursor="native"]';

export default function CustomCursor({ enabled = true, dark = false }: { enabled?: boolean; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const surface = node.closest('dialog') || document.documentElement;
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let x = 0, y = 0;
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      node.dataset.visible = 'false';
      surface.classList.remove('custom-cursor-active');
    };
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') { hide(); return; }
      const target = event.target instanceof Element ? event.target : null;
      if (!target || target.closest(native) || (surface instanceof HTMLDialogElement ? !surface.open || !surface.contains(target) : !!document.querySelector('dialog[open]'))) {
        hide(); return;
      }
      const section = target.closest('[data-cursor-theme], section');
      const theme = section?.getAttribute('data-cursor-theme');
      node.dataset.dark = String(theme ? theme === 'dark' : dark);
      const control = target.closest(interactive);
      node.dataset.hover = String(!!control && !control.matches(':disabled'));
      x = event.clientX; y = event.clientY;
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        node.style.setProperty('--cursor-x', x + 'px');
        node.style.setProperty('--cursor-y', y + 'px');
        node.dataset.visible = 'true';
        surface.classList.add('custom-cursor-active');
      });
    };
    const out = (event: PointerEvent) => { if (!event.relatedTarget) hide(); };
    const visibility = () => { if (document.hidden) hide(); };
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerout', out, { passive: true });
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', visibility);
    media.addEventListener('change', hide);
    return () => {
      hide();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', out);
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', visibility);
      media.removeEventListener('change', hide);
    };
  }, [enabled, dark]);

  return <div ref={ref} className="custom-cursor" aria-hidden="true" data-visible="false">
    <div className="custom-cursor__line custom-cursor__line--vertical" />
    <div className="custom-cursor__line custom-cursor__line--horizontal" />
    <div className="custom-cursor__point">
      <div className="custom-cursor__glow custom-cursor__glow--vertical" />
      <div className="custom-cursor__glow custom-cursor__glow--horizontal" />
      <div className="custom-cursor__ring" />
      <div className="custom-cursor__dot" />
    </div>
  </div>;
}
