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
      // The four original cells physically separate, then lock together.
      const cells = all('.why-art-cell').sort((a,b) => Number(a.style.getPropertyValue('--sequence')) - Number(b.style.getPropertyValue('--sequence')));
      const offsets = [[-7,-7],[7,-7],[-7,7],[7,7]];
      cells.forEach((p,i) => {
        const [x,y] = offsets[i] ?? [0,0];
        const at = .18 + i * .12;
        timeline.to(p, { x, y, duration: .85, ease: 'power2.inOut' }, at);
        timeline.to(p, { x: 0, y: 0, duration: .7, ease: 'power3.inOut' }, 2.15 + i*.12);
      });
      // Move the existing inner frame in opposite directions, preserving its shape.
      const innerFrame = path('M87.75 118.125');
      const middleFrame = path('M66.375 108');
      if(innerFrame) {
        timeline.to(innerFrame, { x: -5, y: 3, duration: 1.05, ease: 'sine.inOut' }, .15);
        timeline.to(innerFrame, { x: 5, y: -3, duration: 1.3, ease: 'sine.inOut' }, 1.2);
        timeline.to(innerFrame, { x: 0, y: 0, duration: .9, ease: 'sine.inOut' }, 2.5);
      }
      if(middleFrame) {
        timeline.to(middleFrame, { x: 5, y: -3, duration: 1.05, ease: 'sine.inOut' }, .15);
        timeline.to(middleFrame, { x: -5, y: 3, duration: 1.3, ease: 'sine.inOut' }, 1.2);
        timeline.to(middleFrame, { x: 0, y: 0, duration: .9, ease: 'sine.inOut' }, 2.5);
      }
      // Opposed orange corner arcs slide around the module and return.
      const arcA = path('M51.75 94.5');
      const arcB = path('M217.125 182.25');
      if(arcA) {
        timeline.to(arcA, { x: 15, y: -5, duration: 1.3, ease: 'sine.inOut' }, 0);
        timeline.to(arcA, { x: 0, y: 0, duration: 1.65, ease: 'sine.inOut' }, 1.65);
      }
      if(arcB) {
        timeline.to(arcB, { x: -15, y: 5, duration: 1.3, ease: 'sine.inOut' }, 0);
        timeline.to(arcB, { x: 0, y: 0, duration: 1.65, ease: 'sine.inOut' }, 1.65);
      }
      travel('M58.5 130.5V81L85.5 54H195.75L214.875 73.125V126', 0, 2.05, 2.5, .28);
      travel('M117.5625 135V137.25H152.4375V139.5', 3.05, .72, 2.2, .4);
      travel('M135 119.8125V154.6875', 3.35, .65, 2.2, .4);
      // The actual lower-right meter fills progressively, then drains.
      const meter = paths.filter(p => /^M(199\.125|205\.875|212\.625|219\.375|226\.125|232\.875|239\.625) /.test(p.getAttribute('d') || ''));
      meter.forEach((p,i) => {
        const color = p.getAttribute('fill') || DARK;
        const at = 2.95 + i*.065;
        timeline.to(p, { fill: ACCENT, opacity: 1, duration: .13 }, at);
        timeline.to(p, { fill: color, duration: .22 }, 4.65 + (meter.length-1-i)*.045);
      });
      activate(paths.filter(p => /^M11\.25 (186\.75|199\.125|211\.5)/.test(p.getAttribute('d') || '')), 4.05, .18, .4);
      travel('M214.875 144V190.125', 4.1, .7, 2.2, .33);
      travel('M58.5 144V199.125L76.5 216H189', 4.1, 1.25, 2.4, .26);
      timeline.to({}, { duration: .4 }, 5.5);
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
      // The incoming data converges before a physical wave travels through the arrows.
      travel('M14.625 112.5H54L77.625 136.125H97.875', 0, 1.25, 2.7, .35);
      travel('M14.625 159.75H54L77.625 136.125', .12, 1.13, 2.7, .35);
      const arrows = all('.why-art-chevron');
      const accentDetail = path('M146.25 92.25');
      arrows.forEach((p,i) => {
        const targets = i === 2 && accentDetail ? [p, accentDetail] : [p];
        const at = .95 + i * .48;
        // The entire original chevron moves, rather than a highlight alone.
        timeline.to(targets, { x: 11, duration: .65, ease: 'power2.inOut' }, at);
        timeline.to(targets, { x: 0, duration: .85, ease: 'sine.inOut' }, at+.65);
        const color = p.getAttribute('stroke') || DARK;
        timeline.to(p, { stroke: ACCENT, strokeWidth: i === 2 ? 3.2 : 2.25, duration: .3 }, at);
        timeline.to(p, { stroke: color, strokeWidth: i === 2 ? 2.2 : 1.4, duration: .6 }, at+.9);
      });
      // Two existing frame accents move in opposing directions.
      const frame = path('M47.25 86.625');
      const outerFrame = path('M33.75 88.875');
      if(frame) {
        timeline.to(frame, { x: 7, duration: .95, ease: 'sine.inOut' }, 2.4);
        timeline.to(frame, { x: 0, duration: 1.05, ease: 'sine.inOut' }, 3.35);
      }
      if(outerFrame) {
        timeline.to(outerFrame, { x: -5, duration: .95, ease: 'sine.inOut' }, 2.4);
        timeline.to(outerFrame, { x: 0, duration: 1.05, ease: 'sine.inOut' }, 3.35);
      }
      // Group the original meter blocks by column; grow each column from its baseline.
      const meter = paths.filter(p => /^M(213\.75|219\.375|225|230\.625|236\.25|241\.875|247\.5) /.test(p.getAttribute('d') || '') && p.getAttribute('fill') === '#607986');
      const columns = new Map<number,SVGPathElement[]>();
      meter.forEach(p => {
        const x = Number((p.getAttribute('d') || '').match(/^M([\d.]+)/)?.[1]);
        if(!Number.isFinite(x)) return;
        const col = columns.get(x) || [];
        col.push(p); columns.set(x,col);
      });
      Array.from(columns.entries()).sort((a,b)=>a[0]-b[0]).forEach(([x,parts],i)=>{
        const at = 2.55 + i*.12;
        timeline.to(parts, { svgOrigin: (x-1.125)+' 222.975', scaleY: 2.0+(i%3)*.35, fill: ACCENT, duration: .42, ease: 'power2.out' }, at);
        timeline.to(parts, { scaleY: 1, fill: '#607986', duration: .65, ease: 'sine.inOut' }, at+.65);
      });
      travel('M33.75 88.875L56.25 66.375H101.25', 3.6, .9, 2.2, .33);
      travel('M156.375 66.375H187.875L230.625 110.25V131.625', 3.85, 1.05, 2.3, .32);
      travel('M230.625 146.25V160.875L187.875 203.625H156.375', 4.15, 1.1, 2.3, .32);
      timeline.to({}, {duration: .55}, 5.35);
    }
  });
  return { timeline, dispose() { timeline.kill(); ctx.revert(); created.forEach(p => p.remove()); } };
}
