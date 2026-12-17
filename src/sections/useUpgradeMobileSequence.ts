import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';

const query = '(max-width: 700px) and (prefers-reduced-motion: no-preference)';
const maxTilt = 5;
const ease = (value: number) => {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
};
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
    const angles = cards.map(() => maxTilt);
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
      const focus = Math.min(height * .74, 600);
      const entry = fast ? height : focus;
      const approach = Math.max(1, height * .98 - focus);
      // Read the untransformed layout so the rotation never feeds back into scroll progress.
      const rowsTop = rows.getBoundingClientRect().top;
      cards.forEach((card, i) => {
        const top = rowsTop + card.offsetTop;
        const bottom = top + card.offsetHeight;
        const firstFrame = intro && i === 0 && !fast && y < 2;
        const target = firstFrame ? maxTilt : fast && top < height ? 0
          : maxTilt * (1 - ease((height * .98 - top) / approach));
        const angle = Math.min(angles[i], Math.round(target * 100) / 100);
        if (angle !== angles[i]) {
          angles[i] = angle;
          card.style.setProperty('--upgrade-mobile-tilt', `${angle}deg`);
        }
        if (phases[i] === 'instant') return;
        const passed = bottom < height * .18;
        if (phases[i] === 'waiting' && (top <= entry || passed)) {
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
