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
  const draw = (source: SVGPathElement, at: number, duration: number, width = 2.4) => {
    const p = overlay(source.getAttribute('d') || '', width);
    const length = p.getTotalLength();
    timeline.set(p, { strokeDasharray: length + ' ' + (length + 1), strokeDashoffset: length, opacity: 1 }, at);
    timeline.to(p, { strokeDashoffset: 0, duration, ease: 'power1.inOut' }, at);
    timeline.to(p, { opacity: 0, duration: .45, ease: 'power1.out' }, at + duration + .22);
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
      travel('M58.5 130.5V81L85.5 54H195.75L214.875 73.125V126', 0, 1.65, 1.8);
      const cells = all('.why-art-cell').sort((a,b) => Number(a.style.getPropertyValue('--sequence')) - Number(b.style.getPropertyValue('--sequence')));
      cells.forEach((p,i) => draw(p, .85 + i * .58, .54, 2.5));
      travel('M117.5625 135V137.25H152.4375V139.5', 1.55, .65, 1.7, .22);
      travel('M135 119.8125V154.6875', 2.15, .55, 1.6, .24);
      activate(paths.filter(p => /^M(199\.125|205\.875|212\.625|219\.375|226\.125|232\.875|239\.625) /.test(p.getAttribute('d') || '')), 2.95, .075);
      activate(paths.filter(p => /^M11\.25 (186\.75|199\.125|211\.5)/.test(p.getAttribute('d') || '')), 4.1, .17);
      travel('M214.875 144V190.125M58.5 144V199.125L76.5 216H189', 3.8, 1.45, 1.6);
      timeline.to({}, { duration: .55 }, 5.3);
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
      travel('M14.625 112.5H54L77.625 136.125H97.875', 0, 1.2, 1.9, .18);
      travel('M14.625 159.75H54L77.625 136.125', .16, 1.04, 1.9, .18);
      all('.why-art-chevron').forEach((p,i) => draw(p, 1.12+i*.66, .64, i === 2 ? 3.1 : 2.15));
      const last = path('M146.25 92.25');
      if(last) draw(last, 2.62, .5, 1.5);
      activate(paths.filter(p => /^M(213\.75|219\.375|225|230\.625|236\.25|241\.875|247\.5) /.test(p.getAttribute('d') || '') && p.getAttribute('fill') === '#607986'), 3.1, .07);
      travel('M33.75 88.875L56.25 66.375H101.25', 3.55, .8, 1.5);
      travel('M156.375 66.375H187.875L230.625 110.25V131.625', 4.05, 1, 1.6);
      travel('M230.625 146.25V160.875L187.875 203.625H156.375', 4.3, 1, 1.6);
      timeline.to({}, {duration: .55}, 5.35);
    }
  });
  return { timeline, dispose() { timeline.kill(); ctx.revert(); created.forEach(p => p.remove()); } };
}
