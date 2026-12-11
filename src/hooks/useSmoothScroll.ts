import { useEffect } from 'react';

// Smooth mouse-wheel motion only. Touch, keyboard, scrollbars and anchor navigation remain native.
export default function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    const media = window.matchMedia('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)');
    let frame = 0;
    let target = window.scrollY;
    let position = target;
    let written = target;
    let last = 0;

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      target = position = written = window.scrollY;
    };
    const max = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const tick = (now: number) => {
      const dt = last ? Math.min(now - last, 50) : 16.7;
      last = now;
      target = Math.min(max(), Math.max(0, target));
      position += (target - position) * (1 - Math.exp(-dt / 180));
      if (Math.abs(target - position) < 1) {
        window.scrollTo({ top: target, behavior: 'instant' });
        stop();
        return;
      }
      window.scrollTo({ top: position, behavior: 'instant' });
      written = window.scrollY;
      frame = requestAnimationFrame(tick);
    };
    const wheel = (event: WheelEvent) => {
      if (document.documentElement.dataset.portalLock === 'true') { stop(); if(event.cancelable)event.preventDefault(); return; }
      if (!media.matches || event.defaultPrevented || !event.cancelable || event.ctrlKey || event.metaKey ||
        event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        document.querySelector('dialog[open]') || document.body.style.overflow === 'hidden') {
        stop();
        return;
      }
      let node = event.target instanceof Element ? event.target : null;
      while (node && node !== document.body && node !== document.documentElement) {
        if (node.matches('input, textarea, select, [contenteditable="true"], [data-scroll-native]')) { stop(); return; }
        const style = getComputedStyle(node);
        if (/(auto|scroll|overlay)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) { stop(); return; }
        node = node.parentElement;
      }
      if (!event.deltaY) return;
      if (!frame) {
        // Cancel a native anchor animation before taking over a wheel gesture.
        window.scrollTo({ top: window.scrollY, behavior: 'instant' });
        target = position = written = window.scrollY;
      }
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      target = Math.min(max(), Math.max(0, target + delta));
      event.preventDefault();
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const scroll = () => { if (frame && Math.abs(window.scrollY - written) > 4) stop(); };
    const key = (event: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(event.key)) stop();
    };
    window.addEventListener('portal:stop-scroll', stop);
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('resize', stop);
    window.addEventListener('blur', stop);
    media.addEventListener('change', stop);
    return () => {
      stop();
      window.removeEventListener('portal:stop-scroll', stop);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('resize', stop);
      window.removeEventListener('blur', stop);
      media.removeEventListener('change', stop);
    };
  }, [enabled]);
}
