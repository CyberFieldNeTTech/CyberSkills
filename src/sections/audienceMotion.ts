import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const ACCENT = '#DB7053';

function scenario(art: HTMLElement, name: string, expanded: boolean) {
  const svg = art.querySelector('svg');
  if (!svg) return null;
  const paths = Array.from(svg.querySelectorAll<SVGPathElement>('path'));
  const sx = expanded ? 1.5 : 1;
  const sy = expanded ? 260 / 240 : 1;
  const strength = expanded ? 1 : .55;
  const cx = 120*sx, cy = 120*sy;
  const extra: SVGElement[] = [];
  const tl = gsap.timeline({paused:true,repeat:-1});
  const center = (p: SVGPathElement) => {const b=p.getBBox();return [b.x+b.width/2,b.y+b.height/2];};
  const move = (p: SVGPathElement, x: number,y: number, at: number,duration=1.1) => {
    tl.to(p,{x:x*strength,y:y*strength,duration,ease:'sine.inOut'},at);
    tl.to(p,{x:0,y:0,duration:1.15,ease:'sine.inOut'},3.55);
  };
  const accent = (p: SVGPathElement, at: number) => {
    const attr=p.hasAttribute('fill')?'fill':'stroke';
    const original=p.getAttribute(attr)||ACCENT;
    tl.to(p,{[attr]:ACCENT,duration:.25,ease:'sine.inOut'},at);
    tl.to(p,{[attr]:original,duration:.6,ease:'sine.inOut'},at+.55);
  };
  const signal = (points: number[][], at: number,duration: number) => {
    const dot=document.createElementNS(NS,'circle');
    dot.setAttribute('r',expanded?'2.8':'1.8');dot.setAttribute('fill',ACCENT);
    dot.setAttribute('class','audience-motion-signal');svg.appendChild(dot);extra.push(dot);
    const route=document.createElementNS(NS,'path');
    route.setAttribute('d',points.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' '));
    route.setAttribute('fill','none');route.setAttribute('stroke','none');svg.appendChild(route);extra.push(route);
    const length=route.getTotalLength(), pos={v:0};
    tl.set(dot,{opacity:0,attr:{cx:points[0][0],cy:points[0][1]}},at);
    tl.to(dot,{opacity:1,duration:.18},at);
    tl.fromTo(pos,{v:0},{v:length,duration,ease:'none',immediateRender:false,onUpdate:()=>{const p=route.getPointAtLength(pos.v);dot.setAttribute('cx',String(p.x));dot.setAttribute('cy',String(p.y));}},at);
    tl.to(dot,{opacity:0,duration:.2},at+duration-.2);
  };
  const context=gsap.context(()=>{
    if(name==='beginner'){
      const cells=paths.slice(65,78);
      cells.forEach((p,i)=>{
        const [x,y]=center(p);
        move(p,(x-cx)*.35,(y-cy)*.35,.15+i*.045,.95);
        accent(p,1.35+i*.09);
      });
      [paths[78],paths[79]].forEach((p,i)=>{
        const [x,y]=center(p);
        tl.to(p,{x:(cx-x)*.55*strength,y:(cy-y)*.55*strength,duration:1.25,ease:'power2.inOut'},.65+i*.23);
        tl.to(p,{x:0,y:0,duration:1.15,ease:'sine.inOut'},3.55);
        signal([[x,y],[cx,y],[cx,cy]],1.8+i*.55,1.15);
      });
    }else if(name==='career'){
      paths.slice(65,69).forEach((p,i)=>{
        const [x,y]=center(p);
        move(p,(cx-x)*.85,(cy-y)*.85,.35+i*.14,1.25);
        accent(p,1.8+i*.15);
      });
      const core=paths[69];
      tl.to(core,{svgOrigin:cx+' '+cy,rotation:90,scale:1.14,duration:1.5,ease:'sine.inOut'},.7);
      tl.to(core,{rotation:0,scale:1,duration:1.15,ease:'sine.inOut'},3.55);
    }else if(name==='young'){
      const cells=paths.slice(66,114).sort((a,b)=>{const [ax,ay]=center(a),[bx,by]=center(b);return (ax-ay*.55)-(bx-by*.55);});
      cells.forEach((p,i)=>{
        const at=.2+i*.045;
        const alpha=Number(p.getAttribute('opacity')||1);
        tl.to(p,{y:8*sy*strength,opacity:alpha*.38,duration:.23,ease:'sine.inOut'},at);
        tl.to(p,{y:0,opacity:alpha,duration:.65,ease:'power2.out'},at+.23);
        if(p.getAttribute('fill')===ACCENT)accent(p,at+.55);
      });
      const top=paths[114];
      tl.to(top,{transformOrigin:'50% 50%',scale:1.25,duration:.45,ease:'sine.inOut'},2.55);
      tl.to(top,{scale:1,duration:.7,ease:'sine.inOut'},3.1);
      const scan=document.createElementNS(NS,'line');
      scan.setAttribute('x1',String(35*sx));scan.setAttribute('x2',String(205*sx));scan.setAttribute('y1',String(180*sy));scan.setAttribute('y2',String(180*sy));scan.setAttribute('stroke',ACCENT);scan.setAttribute('stroke-width','1');scan.setAttribute('class','audience-motion-signal');svg.appendChild(scan);extra.push(scan);
      tl.set(scan,{y:0,opacity:0},.1);
      tl.to(scan,{opacity:.75,duration:.25},.1);
      tl.to(scan,{y:-136*sy,duration:2.6,ease:'none'},.1);
      tl.to(scan,{opacity:0,duration:.3},2.4);
    }else if(name==='military'){
      // Defense Core: three original concentric contours, rigid geometry.
      // Figma exports the same radii in both states; never stretch the hexagons.
      const rings=paths.filter(p=>p.hasAttribute('stroke') &&
        /^M(?:120|180) (?:46|67|88|56|77|98)L/.test(p.getAttribute('d')||''));
      const core=paths.find(p=>p.getAttribute('fill')===ACCENT);
      const origin=cx+' '+cy;
      rings.forEach((p,i)=>{
        const angle=(i===1?-60:60);
        tl.to(p,{svgOrigin:origin,rotation:angle,duration:6,ease:'none'},0);
        const original=Number(p.getAttribute('stroke-width')||1.15);
        const at=.6+i*.6;
        tl.to(p,{strokeWidth:original+(expanded?.65:.3),duration:.5,ease:'sine.inOut'},at);
        tl.to(p,{strokeWidth:original,duration:.85,ease:'sine.inOut'},at+.5);
      });
      if(core){
        tl.to(core,{svgOrigin:origin,scale:expanded?1.28:1.12,duration:.65,ease:'sine.inOut'},1.8);
        tl.to(core,{scale:1,duration:.85,ease:'sine.inOut'},2.45);
      }
    }else if(name==='entrepreneur'){
      paths.slice(65,69).forEach((p,i)=>{
        move(p,0,(1.5-i)*17*sy,.25+i*.12,1.3);
      });
      signal([[cx,46*sy],[cx,96*sy],[cx,133*sy],[cx,190*sy]],1.7,1.7);
      accent(paths[67],2.35);
    }
    tl.to({}, {duration:.01},5.99);
  },art);
  tl.timeScale(expanded?1.3:1);
  return {tl,dispose(){tl.pause(0);context.revert();tl.kill();extra.forEach(e=>e.remove());}};
}

export function createAudienceMotion(section: HTMLElement){
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let active:string|null=null, ready=false, revealed=new Set<string>();
  let clean=()=>{};
  let sync=()=>{};
  const setup=()=>{
    clean();sync=()=>{};
    if(media.matches)return;
    const cards=Array.from(section.querySelectorAll<HTMLElement>('[data-audience-card]'));
    const records=cards.map(card=>{
      const name=card.dataset.audienceCard!;
      const normal=card.querySelector<HTMLElement>('.audience__icon-default');
      const expanded=card.querySelector<HTMLElement>('.audience__icon-active');
      const dots=gsap.timeline({paused:true,repeat:-1,repeatDelay:1.4});
      const targets=card.querySelectorAll('.audience__dots i:not(:first-child)');
      dots.to(targets,{backgroundColor:ACCENT,duration:.28,stagger:.22,yoyo:true,repeat:1,ease:'sine.inOut'},.45);
      return {card,name,normal:normal?scenario(normal,name,false):null,expanded:expanded?scenario(expanded,name,true):null,dots,wasActive:false};
    });
    const visible=new Set<Element>();
    sync=()=>{
      records.forEach(r=>{
        const on=r.name===active;
        const running=!document.hidden&&visible.has(r.card)&&(!ready||revealed.has(r.name));
        if(on!==r.wasActive){
          r.normal?.tl.pause(0);r.expanded?.tl.pause(0);r.dots.pause(0);
          r.wasActive=on;
        }
        r.normal?.tl.paused(!running||on);
        r.expanded?.tl.paused(!running||!on);
        r.dots.paused(!running||!on);
      });
    };
    const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
      entries.forEach(e=>{if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);});sync();
    },{threshold:.1}):null;
    cards.forEach(card=>{if(observer)observer.observe(card);else visible.add(card);});
    document.addEventListener('visibilitychange',sync);
    sync();
    clean=()=>{observer?.disconnect();document.removeEventListener('visibilitychange',sync);records.forEach(r=>{r.normal?.dispose();r.expanded?.dispose();r.dots.pause(0);r.dots.kill();});};
  };
  setup();media.addEventListener('change',setup);
  return {
    update(next:string|null,maskReady:boolean,shown:Set<string>){active=next;ready=maskReady;revealed=shown;sync();},
    dispose(){media.removeEventListener('change',setup);clean();}
  };
}
