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

    const cards = Array.from(root.querySelectorAll<HTMLElement>('.upgrade__card'));
    const end = root.querySelector<HTMLElement>('.upgrade__mobile-tech--bottom');
    const phases: UpgradeMobilePhase[] = cards.map(() => 'waiting');
    let finale = false;
    // Once a visual cue starts, let it finish even if the copy becomes instant.
    let cues = 0;
    let frame = 0;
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
      const entry = fast ? height : Math.min(height * .74, 600);
      cards.forEach((card, i) => {
        if (phases[i] === 'instant') return;
        const { top, bottom } = card.getBoundingClientRect();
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
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [enabled, ready, section]);

  return { enabled, phases: sequence.phases, cues: sequence.cues, finale: sequence.finale };
}
