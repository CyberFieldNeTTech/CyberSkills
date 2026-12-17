import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';

const query = '(max-width: 700px) and (prefers-reduced-motion: no-preference)';
const getMatch = () => window.matchMedia(query).matches;
const subscribe = (notify: () => void) => {
  const media = window.matchMedia(query);
  media.addEventListener('change', notify);
  return () => media.removeEventListener('change', notify);
};

export type UpgradeMobilePhase = 'waiting' | 'reveal' | 'instant';
type Sequence = { phases: UpgradeMobilePhase[]; cues: number; finale: boolean };

export default function useUpgradeMobileSequence(section: RefObject<HTMLElement | null>, ready: boolean) {
  const enabled = useSyncExternalStore(subscribe, getMatch, () => false);
  const [sequence, setSequence] = useState<Sequence>({ phases: [], cues: 0, finale: false });

  useLayoutEffect(() => {
    const root = section.current;
    if (!enabled || !ready || !root) return;

    const rows = root.querySelector<HTMLElement>('.upgrade__rows');
    if (!rows) return;
    const cards = Array.from(rows.querySelectorAll<HTMLElement>('.upgrade__card'));
    const settled = new Set<number>();
    const end = root.querySelector<HTMLElement>('.upgrade__mobile-tech--bottom');
    const phases: UpgradeMobilePhase[] = cards.map(() => 'waiting');
    let finale = false;
    // Once a visual cue starts, let it finish even if the copy becomes instant.
    let cues = 0;
    let frame = 0;
    let introFrame = 0;
    let intro = window.scrollY < 2;
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let fastUntil = 0;

    const read = (now: number) => {
      frame = 0;
      const height = window.innerHeight;
      const y = window.scrollY;
      const distance = Math.abs(y - lastY);
      const elapsed = Math.max(12, Math.min(80, now - lastTime));
      // Skip the staging during a fling or a jump; normal scrolling is never intercepted.
      if (distance > height * .6 || (distance > 28 && distance / elapsed > 1.8)) fastUntil = now + 180;
      const fast = now < fastUntil;
      lastY = y;
      lastTime = now;

      let changed = false;
      const focus = height * .66;
      // Use layout coordinates: the tilt itself cannot move the trigger.
      const rowsTop = rows.getBoundingClientRect().top;
      cards.forEach((card, i) => {
        const top = rowsTop + card.offsetTop;
        const cardHeight = card.offsetHeight;
        const bottom = top + cardHeight;
        const inFocus = top + Math.min(cardHeight / 2, height * .3) <= focus;
        const firstFrame = intro && i === 0 && !fast && y < 2;
        // Hold the CSS starting angle until this card reaches the reading zone.
        // Set the final angle once; CSS eases the entire card to flat.
        if (inFocus && !firstFrame && !settled.has(i)) {
          settled.add(i);
          card.style.setProperty('--upgrade-mobile-tilt', '0deg');
        }
        if (phases[i] === 'instant') return;
        const passed = bottom < height * .18;
        if (phases[i] === 'waiting' && (inFocus || passed || (fast && top < height))) {
          phases[i] = fast || passed ? 'instant' : 'reveal';
          if (phases[i] === 'reveal') cues |= 1 << i;
          changed = true;
        } else if (phases[i] === 'reveal' && ((fast && top < height) || passed || top >= height)) {
          phases[i] = 'instant';
          changed = true;
        }
      });

      if (!finale && end && end.getBoundingClientRect().top <= height * .8) {
        finale = true;
        changed = true;
      }
      if (changed) setSequence({ phases: [...phases], cues, finale });
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(read); };
    setSequence({ phases: [...phases], cues, finale });
    read(lastTime);
    // The opening card is already in focus; settle it before its copy starts
    // even when the visitor doesn't scroll right away.
    if (intro) introFrame = requestAnimationFrame(() => {
      introFrame = requestAnimationFrame(() => {
        intro = false;
        schedule();
      });
    });
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(introFrame);
      cards.forEach(card => card.style.removeProperty('--upgrade-mobile-tilt'));
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [enabled, ready, section]);

  return { enabled, phases: sequence.phases, cues: sequence.cues, finale: sequence.finale };
}
