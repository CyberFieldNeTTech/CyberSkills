import { useId } from 'react';
import { gsap } from 'gsap';

export function PixelArt({src,width,height,className,label}:{src:string;width:number;height:number;className:string;label?:string}){
  const id='pixel-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
  return <svg className={className} viewBox={`0 0 ${width} ${height}`} width={width} height={height} role={label?'img':undefined} aria-label={label} aria-hidden={!label}>
    <defs><clipPath id={id}><path data-pixel-mask d={`M0 0H${width}V${height}H0Z`}/></clipPath></defs>
    <image href={src} width={width} height={height} clipPath={`url(#${id})`}/>
  </svg>;
}

/** Reveal the original exported artwork, not a redrawn version. */
export function assemblePixels(tl:gsap.core.Timeline,svg:SVGSVGElement,columns:number,rows:number,at:number,duration:number,ordered=false){
  const {width,height}=svg.viewBox.baseVal;
  const path=svg.querySelector<SVGPathElement>('[data-pixel-mask]')!;
  const dx=width/columns,dy=height/rows;
  const cells=Array.from({length:columns*rows},(_,i)=>{
    const x=i%columns,y=Math.floor(i/columns);
    // Deterministic clusters, travelling predominantly from left to right.
    const noise=((Math.imul(i+11,2654435761)>>>0)%997)/997;
    return {shape:`M${x*dx} ${y*dy}h${dx+.04}v${dy+.04}h${-dx-.04}Z`,order:ordered?x+y*.02:x/columns*.6+noise*.4};
  }).sort((a,b)=>a.order-b.order);
  const progress={n:0};
  tl.set(path,{attr:{d:''}},0);
  tl.to(progress,{n:cells.length,duration,ease:'power1.inOut',onUpdate:()=>{
    path.setAttribute('d',cells.slice(0,Math.floor(progress.n)).map(c=>c.shape).join(''));
  },onComplete:()=>path.setAttribute('d',`M0 0H${width}V${height}H0Z`)},at);
}
