import { gsap } from 'gsap';

type Name = 'practice' | 'interview' | 'methods';
const ACCENT = '#DB7053';
const DARK = '#172B36';
const NS = 'http://www.w3.org/2000/svg';

export function buildBenefitMotion(svg: SVGSVGElement, name: Name) {
  const root = svg.querySelector<SVGGElement>('.why-art-root');
  if (!root) return null;
  const paths = Array.from(root.querySelectorAll<SVGPathElement>('path'));
  const all = (selector: string) => Array.from(root.querySelectorAll<SVGPathElement>(selector));
  const path = (prefix: string) => paths.find(p => p.getAttribute('d')?.startsWith(prefix));
  const created: SVGElement[] = [];
  const ctx = gsap.context(() => {}, svg);
  const timeline = gsap.timeline({ paused: true, repeat: -1 });
  const overlay = (d: string, width: number, color = ACCENT) => {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('class', 'why-motion-overlay');
    p.setAttribute('stroke', color);
    p.setAttribute('stroke-width', String(width));
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    root.appendChild(p);
    created.push(p);
    return p;
  };
  const travel = (d: string, at: number, duration: number, width = 2, fraction = .13) => {
    const p = overlay(d, width);
    const length = p.getTotalLength();
    const segment = Math.max(5, length * fraction);
    timeline.set(p, { strokeDasharray: segment + ' ' + (length + segment), strokeDashoffset: segment, opacity: 1 }, at);
    timeline.to(p, { strokeDashoffset: -length, duration, ease: 'none' }, at);
    timeline.set(p, { opacity: 0 }, at + duration);
  };
  const activate = (elements: SVGPathElement[], at: number, step = .08, hold = .3) => {
    elements.forEach((p, i) => {
      const color = p.getAttribute('fill') || p.getAttribute('stroke') || DARK;
      const property = p.hasAttribute('fill') ? 'fill' : 'stroke';
      const time = at + i * step;
      timeline.to(p, { [property]: ACCENT, opacity: 1, duration: .14 }, time);
      timeline.to(p, { [property]: color, duration: .4 }, time + hold);
    });
  };
  const flashNode = (p: SVGPathElement, at: number) => {
    timeline.fromTo(p, { opacity: .55 }, { opacity: 1, duration: .2, immediateRender: false }, at);
    timeline.to(p, { opacity: 1, duration: .25 }, at + .2);
  };
  ctx.add(() => {
    if (name === 'practice') {
      // A synchronized processor cycle: intake, expansion, processing, lock, output.
      // Every moving original element returns to its exact starting geometry.
      const cells = all('.why-art-cell').sort((a,b) => Number(a.style.getPropertyValue('--sequence')) - Number(b.style.getPropertyValue('--sequence')));
      const offsets = [[-9,-9],[9,-9],[-9,9],[9,9]];
      const innerFrame = path('M87.75 118.125');
      const middleFrame = path('M66.375 108');
      const highlight = path('M94.5 123.75');
      const frames = [innerFrame, middleFrame, highlight].filter((p): p is SVGPathElement => Boolean(p));
      const center = '135 137.25';
      // Shared beats keep the nested frames and the four cells in phase.
      const expandAt = .78;
      const expandDuration = 1.12;
      const lockAt = 2.2;
      const lockDuration = 1.15;
      const motionEase = 'sine.inOut';
      frames.forEach((p,i) => {
        const expansion = i === 1 ? 1.055 : 1.095;
        timeline.to(p, { svgOrigin: center, scale: expansion, duration: expandDuration, ease: motionEase }, expandAt);
        timeline.to(p, { scale: 1, duration: lockDuration, ease: motionEase }, lockAt);
      });
      // Data reaches the processor from the left and above before the cells expand.
      travel('M18 137.25H61.875', 0, .85, 2.2, .4);
      travel('M135 16.875V84.375', .1, .95, 2.2, .32);
      travel('M58.5 130.5V81L85.5 54H195.75L214.875 73.125V126', 0, 2.6, 2.4, .26);
      cells.forEach((p,i) => {
        const [x,y] = offsets[i] ?? [0,0];
        // Spatial movement is synchronous; only the activation highlight is staggered.
        const activation = expandAt + .18 + i*.16;
        timeline.to(p, { x, y, duration: expandDuration, ease: motionEase }, expandAt);
        timeline.to(p, { strokeWidth: 2.65, duration: .32, ease: motionEase }, activation);
        timeline.to(p, { strokeWidth: 1.8, duration: .55, ease: motionEase }, lockAt);
        timeline.to(p, { x: 0, y: 0, duration: lockDuration, ease: motionEase }, lockAt);
      });
      // Two visible processing pulses cross the module as the cells reunite.
      travel('M108 137.25H162', lockAt+.18, .74, 2.1, .38);
      travel('M135 108V166', lockAt+.35, .74, 2.1, .38);
      const meter = paths.filter(p => /^M(199\.125|205\.875|212\.625|219\.375|226\.125|232\.875|239\.625) /.test(p.getAttribute('d') || ''));
      const columns = new Map<number,SVGPathElement[]>();
      meter.forEach(p => {
        const x = Number((p.getAttribute('d') || '').match(/^M([\d.]+)/)?.[1]);
        if (!Number.isFinite(x)) return;
        const col = columns.get(x) || [];
        col.push(p); columns.set(x,col);
      });
      Array.from(columns.entries()).sort((a,b)=>a[0]-b[0]).forEach(([x,parts],i) => {
        const at = 1.45+i*.22;
        parts.forEach(p => {
          const color = p.getAttribute('fill') || DARK;
          timeline.to(p, { svgOrigin: (x-2.25)+' 232.088', scaleY: 1.65+(i%3)*.2, fill: ACCENT, duration: .38, ease: 'sine.inOut' }, at);
          timeline.to(p, { scaleY: 1, fill: color, duration: .8, ease: 'sine.inOut' }, 4.65+i*.07);
        });
      });
      activate(paths.filter(p => /^M11\.25 (186\.75|199\.125|211\.5)/.test(p.getAttribute('d') || '')), 3.25, .16, .45);
      // Output follows the new diagonal and the original right / lower axes.
      travel('M58.5 144V199.125L76.5 216H189L215 190V144', 3.4, 2.15, 2.4, .23);
      travel('M202.5 137.25H249.75', 4.15, 1.1, 2.2, .38);
      travel('M135 192.375V245.25', 4.28, 1.0, 2.2, .38);
      timeline.to({}, { duration: .15 }, 5.85);
    } else if (name === 'interview') {
      const ring = root.querySelector('.why-art-ring');
      if (ring) timeline.to(ring, { svgOrigin: '135 136.125', rotation: 90, duration: 6.4, ease: 'none' }, 0);
      // Counter-rotate only the original curved scanner segments, not the triangle or labels.
      const outer = all('.why-art-signal');
      outer.forEach(p => timeline.to(p, { svgOrigin: '135 136.125', rotation: -360, duration: 6.4, ease: 'none' }, 0));
      const nodes = all('.why-art-node');
      travel('M135 54L55.125 185.625', .4, 1.1, 2);
      travel('M55.125 185.625H214.875', 1.5, 1.1, 2);
      travel('M214.875 185.625L135 54', 2.6, 1.1, 2);
      [nodes[0],nodes[1],nodes[2],nodes[0]].forEach((p,i) => { if(p) flashNode(p,.4+i*1.1); });
      const ticks = paths.slice(1,57).filter(p => p.getAttribute('stroke-width') === '0.65');
      activate(ticks, .15, .065, .18);
      activate(paths.filter(p => /^M(124\.875|129\.375|133\.875|138\.375|142\.875) 220\.5/.test(p.getAttribute('d') || '')), 4.4, .12);
      timeline.to({}, {duration: .1}, 6.3);
    } else {
      // Three continuous forward-only waves, each made from the exact source contour.
      // The originals remain in place; the moving contour vanishes before resetting.
      const cycle = 6;
      const arrows = all('.why-art-chevron');
      const accentDetail = path('M146.25 92.25');
      arrows.forEach((p,i) => {
        const outline = overlay(p.getAttribute('d') || '', i===2 ? 3.0 : 2.25);
        const detail = i===2 && accentDetail ? overlay(accentDetail.getAttribute('d') || '', 1.15) : null;
        const targets = detail ? [outline, detail] : [outline];
        const originalColor = p.getAttribute('stroke') || DARK;
        // Two coherent pulses per cycle, travelling left to right with stagger.
        [0.55,3.55].forEach(start => {
          const at = start+i*.38;
          timeline.set(targets, { x: -7, opacity: 0 }, at);
          timeline.to(targets, { x: 15, duration: 1.12, ease: 'none' }, at);
          timeline.to(targets, { opacity: 1, duration: .22, ease: 'sine.out' }, at);
          timeline.to(targets, { opacity: 0, duration: .42, ease: 'sine.in' }, at+.70);
          timeline.to(p, { stroke: ACCENT, duration: .25, ease: 'sine.inOut' }, at+.12);
          timeline.to(p, { stroke: originalColor, duration: .55, ease: 'sine.inOut' }, at+.57);
        });
      });
      // Input and output pulses are locked to the same three-second rhythm.
      [0,3].forEach(at => {
        travel('M14.625 112.5H54L77.625 136.125H97.875', at, .95, 2.5, .36);
        travel('M14.625 159.75H54L77.625 136.125', at+.08, .87, 2.5, .36);
        travel('M218.25 136.125H257.625', at+1.85, .86, 2.4, .4);
      });
      // The surrounding frame breathes independently without sliding the whole icon.
      const frame = path('M47.25 86.625');
      const outerFrame = path('M33.75 88.875');
      const frameMotion: [SVGPathElement | undefined, number][] = [[frame,1.055],[outerFrame,1.035]];
      frameMotion.forEach(([p,scale],i) => {
        if (!p) return;
        timeline.to(p, { svgOrigin: '135 136.125', scale, duration: 1.5, ease: 'sine.inOut' }, i*.15);
        timeline.to(p, { scale: 1, duration: 1.5, ease: 'sine.inOut' }, 1.5+i*.15);
        timeline.to(p, { scale, duration: 1.35, ease: 'sine.inOut' }, 3.15+i*.15);
        timeline.to(p, { scale: 1, duration: 1.35-i*.15, ease: 'sine.inOut' }, 4.65+i*.15);
      });
      const meter = paths.filter(p => /^M(213\.75|219\.375|225|230\.625|236\.25|241\.875|247\.5) /.test(p.getAttribute('d') || '') && p.getAttribute('fill') === '#607986');
      const columns = new Map<number,SVGPathElement[]>();
      meter.forEach(p => {
        const x = Number((p.getAttribute('d') || '').match(/^M([\d.]+)/)?.[1]);
        if(!Number.isFinite(x)) return;
        const col = columns.get(x) || [];
        col.push(p); columns.set(x,col);
      });
      Array.from(columns.entries()).sort((a,b)=>a[0]-b[0]).forEach(([x,parts],i)=>{
        [1.35,4.35].forEach(start => {
          const at = start+i*.09;
          timeline.to(parts, { svgOrigin: (x-1.125)+' 222.975', scaleY: 1.8+(i%3)*.35, fill: ACCENT, duration: .32, ease: 'sine.inOut' }, at);
          timeline.to(parts, { scaleY: 1, fill: '#607986', duration: .64, ease: 'sine.inOut' }, at+.4);
        });
      });
      travel('M33.75 88.875L56.25 66.375H101.25', .3, 1.1, 1.9, .3);
      travel('M156.375 66.375H187.875L230.625 110.25V131.625', 2.1, 1.2, 2.15, .3);
      travel('M230.625 146.25V160.875L187.875 203.625H156.375', 4.65, 1.25, 2.15, .3);
      timeline.to({}, { duration: .01 }, cycle-.01);
    }
  });
  return { timeline, dispose() { timeline.kill(); ctx.revert(); created.forEach(p => p.remove()); } };
}
