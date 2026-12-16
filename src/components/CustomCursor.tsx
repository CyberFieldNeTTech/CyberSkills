import { useEffect, useRef } from 'react';
import './CustomCursor.scss';

const interactive = 'a[href], button, [role="button"], [role="link"], [data-cursor="interactive"], select, summary';
const native = 'input, textarea, [contenteditable]:not([contenteditable="false"]), [data-cursor="native"]';

// Shared pointer coordinates survive dialog mounts and sector replacement.
let pointer: {x:number;y:number} | null = null;

export default function CustomCursor({ enabled = true, dark = false }: { enabled?: boolean; dark?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node || !enabled) return;
    const surface = node.closest('dialog') || document.documentElement;
    const media = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    const vertical = node.querySelector<HTMLElement>('.custom-cursor__line--vertical');
    const horizontal = node.querySelector<HTMLElement>('.custom-cursor__line--horizontal');
    const point = node.querySelector<HTMLElement>('.custom-cursor__point');
    if (!vertical || !horizontal || !point) return;
    
    let frame = 0, x = pointer?.x ?? 0, y = pointer?.y ?? 0;
    let hasPointer = !!pointer, visible = false, hitTest = true;
    let target: Element | null = null;
    let lastTarget: Element | null = null;
    let theme: string | null = null, hover = false, nativeTarget = false;
    let lastX = NaN, lastY = NaN;
    const setData = (key: 'visible' | 'dark' | 'hover', value: boolean) => {
      const next = String(value);
      if (node.dataset[key] !== next) node.dataset[key] = next;
    };
    const setVisible = (value: boolean) => {
      if (visible === value) return;
      visible = value;
      setData('visible', value);
      surface.classList.toggle('custom-cursor-active', value);
    };
    const hide = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      hasPointer = false;
      lastTarget = null;
      setVisible(false);
    };
    const paint = () => {
      frame = 0;
      if (!hasPointer || !media.matches || document.hidden) { setVisible(false); return; }
      // Re-hit-test while the scene moves beneath a stationary pointer.
      hitTest = true;
      if (hitTest) { target = document.elementFromPoint(x, y); hitTest = false; lastTarget = null; }
      if (target !== lastTarget) {
        lastTarget = target;
        nativeTarget = !target || !!target.closest(native);
        theme = target?.closest('[data-cursor-theme], section')?.getAttribute('data-cursor-theme') ?? null;
        const control = target?.closest(interactive);
        hover = !!control && !control.matches(':disabled');
      }
      if (nativeTarget || !target || (surface instanceof HTMLDialogElement
        ? !surface.open || !surface.contains(target)
        : !!document.querySelector('dialog[open]'))) { setVisible(false); return; }
      setData('dark', !!document.querySelector('.sector-transfer') || (theme ? theme === 'dark' : dark));
      setData('hover', hover);
      if (x !== lastX) vertical.style.transform = 'translate3d('+x+'px,0,0)';
      if (y !== lastY) horizontal.style.transform = 'translate3d(0,'+y+'px,0)';
      if (x !== lastX || y !== lastY) point.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
      lastX = x; lastY = y;
      setVisible(true);
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const move = (event: PointerEvent) => {
      if (!media.matches || event.pointerType !== 'mouse') { hide(); return; }
      target = event.target instanceof Element ? event.target : null;
      x = event.clientX; y = event.clientY; pointer = {x,y}; hasPointer = true;
      schedule();
    };
    const out = (event: PointerEvent) => { if (!event.relatedTarget) { pointer = null; hide(); } };
    const refresh = () => { if (hasPointer) { hitTest = true; schedule(); } };
    const visibility = () => { if (document.hidden) { pointer = null; hide(); } };
    const blur = () => { pointer = null; hide(); };
    // Keep ownership and hover state synchronized with animated/top-layer DOM.
    let tracking = 0;
    const track = () => {
      if (pointer && media.matches && !document.hidden) {
        x = pointer.x; y = pointer.y; hasPointer = true; hitTest = true;
        if (!frame) paint();
      }
      tracking = requestAnimationFrame(track);
    };
    track();
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('scroll', refresh, { passive: true });
    window.addEventListener('pointerout', out, { passive: true });
    window.addEventListener('blur', blur);
    document.addEventListener('visibilitychange', visibility);
    media.addEventListener('change', hide);
    return () => {
      cancelAnimationFrame(tracking);
      hide();
      window.removeEventListener('pointermove', move);
      window.removeEventListener('scroll', refresh);
      window.removeEventListener('pointerout', out);
      window.removeEventListener('blur', blur);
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
