import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const ORANGE = '#DB7053';
const ICE = '#D7E1E5';

function build(art: HTMLElement) {
  const svg = art.querySelector('svg');
  const root = svg?.querySelector('g');
  if (!svg || !root) return null;
  const paths = Array.from(root.querySelectorAll<SVGPathElement>('path'));
  const name = art.dataset.art;
  const extra: SVGElement[] = [];
  const tl = gsap.timeline({ paused: true, repeat: -1 });
  const color = name === 'jobs' ? ICE : ORANGE;
  const pulse = (d: string, at: number, duration: number, width = 2, fraction = .25) => {
    const p = document.createElementNS(NS,'path');
    p.setAttribute('d',d); p.setAttribute('fill','none'); p.setAttribute('stroke',color);
    p.setAttribute('stroke-width',String(width)); p.setAttribute('stroke-linecap','round');
    p.setAttribute('class','dashboard-pulse'); root.appendChild(p); extra.push(p);
    const len = p.getTotalLength(), segment = Math.max(4,len*fraction);
    tl.set(p,{strokeDasharray:segment+' '+(len+segment),strokeDashoffset:segment,opacity:1},at);
    tl.to(p,{strokeDashoffset:-len,duration,ease:'none'},at);
    tl.set(p,{opacity:0},at+duration);
  };
  const react = (p: SVGPathElement | undefined, at: number, scale = 1.35) => {
    if (!p) return;
    const stroke = p.getAttribute('stroke') || color;
    tl.to(p,{transformOrigin:'50% 50%',scale,stroke:color,duration:.28,ease:'sine.out'},at);
    tl.to(p,{scale:1,stroke,duration:.62,ease:'sine.inOut'},at+.32);
  };
  const lift = (p: SVGPathElement | undefined, at: number, y: number, duration = .8) => {
    if (!p) return;
    tl.to(p,{y,duration,ease:'sine.inOut'},at);
    tl.to(p,{y:0,duration,ease:'sine.inOut'},at+duration);
  };
  const rotate = (p: SVGPathElement | undefined, center: string, degrees: number, duration: number) => {
    if(p) tl.to(p,{svgOrigin:center,rotation:degrees,duration,ease:'none'},0);
  };
  const ctx=gsap.context(()=>{
    switch(name) {
      case 'system':
        rotate(paths[2],'75 75',90,8);
        rotate(paths[3],'75 75',90,8);
        rotate(paths[4],'75 75',-180,8);
        rotate(paths[5],'75 75',90,8);
        rotate(paths[6],'75 75',-180,8);
        // Keep the four endpoint markers attached to the rotating outer diamond.
        paths.slice(7,15).forEach(p=>rotate(p,'75 75',90,8));
        [0,4].forEach(t=>{
          pulse('M5.357 75H75',t,.95,2);
          pulse('M75 5.357V75',t+.2,.95,2);
          pulse('M75 75H144.643',t+1.1,1,2);
          pulse('M75 75V144.643',t+1.3,1,2);
        });
        break;
      case 'community': {
        const points=[[70,30],[106,50],[106,90],[70,110],[34,90],[34,50]];
        rotate(paths[0],'70 70',360,8);
        points.forEach(([x,y],i)=>{
          const at=.25+i*1.12;
          pulse('M'+x+' '+y+'L70 70',at,.5,2.2,.35);
          react(paths[4+i],at);
          react(paths[10],at+.43,1.22);
          const next=points[(i+1)%points.length];
          pulse('M70 70L'+next[0]+' '+next[1],at+.55,.5,2.2,.35);
        });
        break;
      }
      case 'mentor':
        [0,3.8].forEach(start=>{
          [5,4,3].forEach((index,i)=>{
            lift(paths[index],start+i*.36,-7,.75);
            pulse(paths[index].getAttribute('d')||'',start+i*.36,.95,2,.28);
          });
          lift(paths[6],start+.75,-7,.8);
          react(paths[6],start+1.1,1.15);
        });
        break;
      case 'project':
        [0.2,4.2].forEach(at=>{
          const outer=paths[4],inner=paths[6],links=paths[5];
          tl.to([outer,links],{svgOrigin:'70 70',scale:1.13,duration:1.1,ease:'sine.inOut'},at);
          tl.to(inner,{y:-12,svgOrigin:'70 70',scale:1.12,duration:1.1,ease:'sine.inOut'},at);
          tl.to([outer,links,inner],{scale:1,y:0,duration:1.25,ease:'sine.inOut'},at+1.45);
          pulse('M30 51L70 74L110 51L70 28L30 51',at+2.55,1.1,2,.32);
        });
        break;
      case 'practice':
        pulse('M3 122V105H40V84H76V60H127V27H139L143 15H176',0,3.3,2.5,.18);
        [18,19,20].forEach((i,j)=>react(paths[i],1.45+j*.75));
        paths.slice(3,17).forEach((p,i)=>{
          tl.fromTo(p,{opacity:.2},{opacity:1,duration:.42,immediateRender:false},1.6+i*.09);
          tl.to(p,{opacity:.65,duration:.65},4.2+i*.08);
        });
        pulse('M3 122H176',4.4,1.7,1.7,.3);
        break;
      case 'cases':
        [0,3.7].forEach(at=>{
          paths.slice(1,9).forEach((p,i)=>{
            tl.to(p,{stroke:ORANGE,strokeWidth:1.65,duration:.25},at+i*.14);
            tl.to(p,{stroke:'#607986',strokeWidth:.85,duration:.5},at+i*.14+.3);
          });
          pulse('M7 70H52M88 70H133',at,.95,2,.3);
          pulse('M70 8V52M70 88V132',at+.4,1.1,2,.3);
          tl.to(paths[10],{svgOrigin:'70 70',scale:1.13,duration:.7,ease:'sine.inOut'},at+1.15);
          tl.to(paths[10],{scale:1,duration:.7,ease:'sine.inOut'},at+1.85);
          react(paths[11],at+1.4,1.2);
        });
        break;
      case 'career':
        rotate(paths[0],'70 70',360,8);
        [0,4].forEach(at=>{
          pulse('M25 121H51V98H79V72H107V44H133V26H105',at,3.5,2.5,.23);
          [4,5,6,7,8].forEach((i,j)=>react(paths[i],at+.65+j*.48));
        });
        break;
      case 'jobs':
        [0,3.8].forEach(at=>{
          pulse('M70 123V64',at,1.1,2.4,.4);
          pulse('M70 55V31L82 43',at+1.1,.7,2.4,.4);
          pulse('M64 123V70L50 56L30 43H22',at+.22,1.8,2,.3);
          pulse('M76 123V70L90 56L110 43H118',at+.22,1.8,2,.3);
          pulse('M54 123V83L38 68H26',at+.65,1.45,1.8,.3);
          pulse('M86 123V83L102 68H114',at+.65,1.45,1.8,.3);
          react(paths[4],at+1.8,1.2); react(paths[5],at+1.8,1.2);
        });
        break;
    }
    tl.to({}, {duration:.01},7.99);
  },art);
  return {tl,dispose(){tl.pause(0);ctx.revert();tl.kill();extra.forEach(p=>p.remove());}};
}

// Data packets follow the existing desktop grid, without moving the grid itself.
function startGridSignals(grid:HTMLElement){
  const media=window.matchMedia('(min-width:1001px)');
  const overlay=document.createElementNS(NS,'svg');
  overlay.setAttribute('viewBox','0 0 1718 656');
  overlay.setAttribute('aria-hidden','true');
  Object.assign(overlay.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'-1',overflow:'hidden'});
  grid.querySelector('.course-benefits__lines')?.after(overlay);
  const routes=[
    [[.5,.5],[287.5,.5],[287.5,328.5],[573.5,328.5],[573.5,655.5],[1145.5,655.5],[1145.5,328.5],[1431.5,328.5],[1431.5,.5],[1717.5,.5]],
    [[1717.5,655.5],[1431.5,655.5],[1431.5,328.5],[859.5,328.5],[859.5,.5],[573.5,.5],[573.5,328.5],[.5,328.5],[.5,655.5]]
  ];
  const timelines:gsap.core.Timeline[]=[];
  routes.forEach((points)=>{
    const tl=gsap.timeline({paused:true,repeat:-1,repeatDelay:1.2});timelines.push(tl);
    const distances=[0];
    points.slice(1).forEach((p,j)=>distances.push(distances[j]+Math.hypot(p[0]-points[j][0],p[1]-points[j][1])));
    const length=distances[distances.length-1],tail=130;
    const at=(d:number)=>{
      let k=1;while(k<distances.length-1&&distances[k]<d)k++;
      const t=(d-distances[k-1])/(distances[k]-distances[k-1]);
      return [points[k-1][0]+(points[k][0]-points[k-1][0])*t,points[k-1][1]+(points[k][1]-points[k-1][1])*t];
    };
    const pieces=Array.from({length:16},()=>{
      const p=document.createElementNS(NS,'path');
      p.setAttribute('fill','none');p.setAttribute('stroke',ORANGE);p.setAttribute('stroke-width','2');p.setAttribute('vector-effect','non-scaling-stroke');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.setAttribute('opacity','0');overlay.appendChild(p);return p;
    });
    const state={distance:0};
    const draw=()=>{
      pieces.forEach((p,j)=>{
        const end=state.distance-j*tail/pieces.length,start=end-tail/pieces.length-.5;
        if(end<=0||start>=length){p.setAttribute('opacity','0');return;}
        const a=Math.max(0,start),b=Math.min(length,end);
        const vertices=[at(a),...points.filter((_,k)=>distances[k]>a&&distances[k]<b),at(b)];
        p.setAttribute('d',vertices.map((v,k)=>(k?'L':'M')+v.join(' ')).join(''));
        p.setAttribute('opacity',String(Math.pow(1-j/pieces.length,1.1)));
      });
    };
    tl.fromTo(state,{distance:0},{distance:length+tail,duration:(length+tail)/95,ease:'none',immediateRender:false,onUpdate:draw},0);
  });
  let visible=false;
  const sync=()=>{overlay.style.display=media.matches?'block':'none';timelines.forEach(tl=>tl.paused(!media.matches||!visible||document.hidden));};
  const observer='IntersectionObserver' in window?new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:.05}):null;
  if(observer)observer.observe(grid);else visible=true;
  media.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);sync();
  return ()=>{observer?.disconnect();media.removeEventListener('change',sync);document.removeEventListener('visibilitychange',sync);timelines.forEach(tl=>tl.kill());overlay.remove();};
}

export function startDashboardMotion(grid: HTMLElement) {
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  let dispose=()=>{};
  const setup=()=>{
    dispose();
    if(media.matches)return;
    const lines=grid.querySelector<HTMLElement>('.course-benefits__lines');
    const stopGridSignals=lines && getComputedStyle(lines).display !== 'none' ? startGridSignals(grid) : ()=>{};
    const records=Array.from(grid.querySelectorAll<HTMLElement>('[data-art]')).map(art=>({art,m:build(art)}));
    const visible=new Set<Element>();
    const observer='IntersectionObserver' in window ? new IntersectionObserver(entries=>{
      entries.forEach(e=>{
        if(e.isIntersecting)visible.add(e.target);else visible.delete(e.target);
        const record=records.find(r=>r.art===e.target);
        record?.m?.tl.paused(!e.isIntersecting);
      });
    },{threshold:.05}):null;
    records.forEach(({art,m})=>{if(observer)observer.observe(art);else m?.tl.play();});
    const indicators=gsap.context(()=>{
      grid.querySelectorAll<HTMLElement>('.course-benefits__indicator').forEach((el,i)=>{
        const dots=el.querySelectorAll('i');
        const line=el.querySelector('.course-benefits__indicator-line img+img') || el.querySelector('.course-benefits__indicator-line img');
        const t=gsap.timeline({repeat:-1,delay:1.8+i*.25,repeatDelay:1.4});
        t.to(dots,{backgroundColor:ORANGE,duration:.23,stagger:.18,yoyo:true,repeat:1,ease:'sine.inOut'});
        if(line)t.fromTo(line,{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)',duration:1.05,ease:'power1.inOut'},0);
      });
      grid.querySelectorAll('.course-benefits__slashes').forEach((el,i)=>{
        gsap.fromTo(el,{opacity:.65},{opacity:1,duration:.8,yoyo:true,repeat:-1,repeatDelay:3,delay:2+i*.15,ease:'sine.inOut'});
      });
    },grid);
    const onVisibility=()=>{records.forEach(({art,m})=>m?.tl.paused(document.hidden || (!!observer&&!visible.has(art))));};
    document.addEventListener('visibilitychange',onVisibility);
    dispose=()=>{stopGridSignals();observer?.disconnect();document.removeEventListener('visibilitychange',onVisibility);records.forEach(({m})=>m?.dispose());indicators.revert();};
  };
  setup();media.addEventListener('change',setup);
  return ()=>{media.removeEventListener('change',setup);dispose();};
}
