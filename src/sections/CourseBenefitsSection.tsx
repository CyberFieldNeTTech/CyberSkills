import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import gridArt from '../assets/course-benefits/grid.svg';
import practiceArt from '../assets/course-benefits/practice.svg?raw';
import communityArt from '../assets/course-benefits/community.svg?raw';
import casesArt from '../assets/course-benefits/cases.svg?raw';
import mentorArt from '../assets/course-benefits/mentor.svg?raw';
import careerArt from '../assets/course-benefits/career.svg?raw';
import projectArt from '../assets/course-benefits/project.svg?raw';
import jobsArt from '../assets/course-benefits/jobs.svg?raw';
import systemArt from '../assets/course-benefits/system.svg?raw';
import cornerArt from '../assets/course-benefits/corner.svg';
import lineArt from '../assets/course-benefits/line.svg';
import statLineArt from '../assets/course-benefits/statLine.svg';
import statAccentArt from '../assets/course-benefits/statAccent.svg';
import { startDashboardMotion } from './courseBenefitsMotion';
import './CourseBenefitsSection.scss';

const tiles = [
  ['community','light','003','COMMUNITY',communityArt],
  ['mentor','dark','004','MENTORING',mentorArt],
  ['project','dark','005','PROJECT',projectArt],
  ['practice','dark','007','CASES',practiceArt],
  ['cases','light','007','CASES',casesArt],
  ['career','dark','009','CAREER',careerArt],
  ['jobs','accent','010','VACANCIES',jobsArt],
] as const;
const stats = [
  ['lessons','001','TRAINING',50],
  ['modules','002','MODULES',6],
  ['access','008','ACCESS',1],
] as const;

// Keep the exact Figma outlines for the final digits, in one fixed SVG coordinate system.
const finalGlyphs = {"lessons":["M23.9804 0.780488L23.181 5.46342H8.5723V16.1672C9.65647 15.5912 10.7039 15.2009 11.7146 14.9965C12.7436 14.7735 13.7726 14.662 14.8017 14.662C16.823 14.662 18.6239 15.1452 20.2042 16.1115C21.7845 17.0778 23.0249 18.4715 23.9253 20.2927C24.8441 22.1138 25.3035 24.3159 25.3035 26.899C25.3035 29.4634 24.7338 31.7398 23.5945 33.7282C22.4736 35.698 20.8933 37.2404 18.8536 38.3554C16.8138 39.4518 14.4158 40 11.6594 40C9.1787 40 6.97361 39.554 5.04415 38.662C3.13307 37.7514 1.45169 36.5157 0 34.9547L3.69353 31.4425C4.75933 32.6318 5.92619 33.5331 7.19412 34.1463C8.48042 34.741 9.88617 35.0383 11.4114 35.0383C13.7267 35.0383 15.5459 34.3322 16.869 32.9199C18.2104 31.489 18.8811 29.4727 18.8811 26.8711C18.8811 24.9756 18.6055 23.4797 18.0542 22.3833C17.5213 21.2683 16.7863 20.4692 15.8491 19.9861C14.9119 19.5029 13.8553 19.2613 12.6793 19.2613C11.7237 19.2613 10.8233 19.3635 9.97805 19.5679C9.15114 19.7724 8.23235 20.0976 7.22168 20.5436H2.67368V0.780488H23.9804Z","M45.0451 0C49.3083 0 52.5332 1.73751 54.7199 5.21254C56.9066 8.68757 58 13.6028 58 19.9582C58 26.3322 56.9066 31.266 54.7199 34.7596C52.5332 38.2532 49.3083 40 45.0451 40C40.7635 40 37.5294 38.2532 35.3427 34.7596C33.1743 31.266 32.0901 26.3322 32.0901 19.9582C32.0901 13.6028 33.1743 8.68757 35.3427 5.21254C37.5294 1.73751 40.7635 0 45.0451 0ZM45.0451 4.76655C42.8584 4.76655 41.177 5.94657 40.0009 8.30662C38.8249 10.6481 38.2368 14.5319 38.2368 19.9582C38.2368 22.8571 38.3563 25.2915 38.5952 27.2613C38.8524 29.2125 39.2475 30.7735 39.7804 31.9442C40.3317 33.115 41.0392 33.9605 41.9028 34.4808C42.7665 34.9826 43.8139 35.2334 45.0451 35.2334C46.5151 35.2334 47.7555 34.7317 48.7662 33.7282C49.7768 32.7062 50.5394 31.0708 51.054 28.8223C51.5868 26.5738 51.8533 23.619 51.8533 19.9582C51.8533 16.1487 51.6236 13.1382 51.1642 10.9268C50.7232 8.69687 50.0065 7.11731 49.0142 6.18815C48.0219 5.24042 46.6989 4.76655 45.0451 4.76655ZM50.1719 6.07666L51.7706 10.453L40.4144 33.8955L38.3747 30.3554L50.1719 6.07666Z"],"modules":["M12.9734 0C17.2427 0 20.4722 1.73751 22.6621 5.21254C24.8519 8.68757 25.9468 13.6028 25.9468 19.9582C25.9468 26.3322 24.8519 31.266 22.6621 34.7596C20.4722 38.2532 17.2427 40 12.9734 40C8.68575 40 5.447 38.2532 3.25716 34.7596C1.08572 31.266 0 26.3322 0 19.9582C0 13.6028 1.08572 8.68757 3.25716 5.21254C5.447 1.73751 8.68575 0 12.9734 0ZM12.9734 4.76655C10.7836 4.76655 9.0998 5.94657 7.92207 8.30662C6.74434 10.6481 6.15548 14.5319 6.15548 19.9582C6.15548 22.8571 6.27509 25.2915 6.51432 27.2613C6.77194 29.2125 7.16759 30.7735 7.70124 31.9442C8.25331 33.115 8.96178 33.9605 9.82668 34.4808C10.6916 34.9826 11.7405 35.2334 12.9734 35.2334C14.4456 35.2334 15.6877 34.7317 16.6998 33.7282C17.7119 32.7062 18.4756 31.0708 18.9909 28.8223C19.5245 26.5738 19.7914 23.619 19.7914 19.9582C19.7914 16.1487 19.5613 13.1382 19.1013 10.9268C18.6596 8.69687 17.942 7.11731 16.9483 6.18815C15.9546 5.24042 14.6296 4.76655 12.9734 4.76655ZM18.1076 6.07666L19.7086 10.453L8.33611 33.8955L6.29349 30.3554L18.1076 6.07666Z","M47.2348 0C48.799 0 50.2252 0.213705 51.5133 0.641115C52.8198 1.04994 54.0068 1.61673 55.0741 2.34146L52.6726 6.3554C51.8629 5.81649 50.998 5.41696 50.0779 5.1568C49.1578 4.87805 48.2193 4.73868 47.2624 4.73868C45.4406 4.73868 43.8673 5.34263 42.5423 6.55052C41.2358 7.75842 40.2329 9.47735 39.5336 11.7073C38.8343 13.9373 38.4847 16.5947 38.4847 19.6794L38.5399 21.8258C38.5399 26.4158 39.0551 29.8072 40.0856 32C41.1346 34.1742 42.9195 35.2613 45.4406 35.2613C47.5569 35.2613 49.1302 34.4622 50.1607 32.8641C51.2097 31.2474 51.7341 29.1382 51.7341 26.5366C51.7341 24.5482 51.4949 22.9779 51.0164 21.8258C50.538 20.6736 49.8663 19.8467 49.0014 19.3449C48.1365 18.8432 47.1152 18.5923 45.9375 18.5923C44.2629 18.5923 42.7447 19.0848 41.383 20.0697C40.0212 21.0546 38.8987 22.3554 38.0154 23.9721L37.905 19.2892C39.1379 17.3937 40.5457 16.0279 42.1283 15.1916C43.7108 14.3368 45.413 13.9094 47.2348 13.9094C49.2038 13.9094 50.998 14.374 52.6174 15.3031C54.2552 16.2137 55.5617 17.5889 56.537 19.4286C57.5123 21.2497 58 23.5261 58 26.2578C58 28.9895 57.4479 31.3868 56.3438 33.4495C55.2581 35.5122 53.7675 37.1196 51.8721 38.2718C49.9767 39.4239 47.8237 40 45.413 40C43.0208 40 40.9781 39.5447 39.2852 38.6341C37.6106 37.7236 36.2488 36.4321 35.1999 34.7596C34.151 33.0871 33.3781 31.1173 32.8812 28.8502C32.4028 26.5645 32.1636 24.065 32.1636 21.3519C32.1636 17.0592 32.7616 13.3148 33.9578 10.1185C35.1723 6.92219 36.9021 4.44135 39.1471 2.67596C41.3922 0.891987 44.0881 0 47.2348 0Z"],"access":["M13.0479 0C17.3417 0 20.5898 1.73751 22.7923 5.21254C24.9947 8.68757 26.0959 13.6028 26.0959 19.9582C26.0959 26.3322 24.9947 31.266 22.7923 34.7596C20.5898 38.2532 17.3417 40 13.0479 40C8.73564 40 5.47828 38.2532 3.27587 34.7596C1.09196 31.266 0 26.3322 0 19.9582C0 13.6028 1.09196 8.68757 3.27587 5.21254C5.47828 1.73751 8.73564 0 13.0479 0ZM13.0479 4.76655C10.8455 4.76655 9.15207 5.94657 7.96757 8.30662C6.78308 10.6481 6.19083 14.5319 6.19083 19.9582C6.19083 22.8571 6.31113 25.2915 6.55173 27.2613C6.81084 29.2125 7.20876 30.7735 7.74548 31.9442C8.30071 33.115 9.01326 33.9605 9.88312 34.4808C10.753 34.9826 11.8079 35.2334 13.0479 35.2334C14.5286 35.2334 15.7778 34.7317 16.7958 33.7282C17.8137 32.7062 18.5817 31.0708 19.1 28.8223C19.6367 26.5738 19.9051 23.619 19.9051 19.9582C19.9051 16.1487 19.6737 13.1382 19.211 10.9268C18.7668 8.69687 18.045 7.11731 17.0456 6.18815C16.0462 5.24042 14.7136 4.76655 13.0479 4.76655ZM18.2116 6.07666L19.8218 10.453L8.384 33.8955L6.32964 30.3554L18.2116 6.07666Z","M50.3378 0.780488V38.1324H44.1747V7.19164L35.7352 12.4042L33.0701 8.02788L44.841 0.780488H50.3378ZM58 34.3415V39.2474H34.8191V34.3415H58Z"]} as const;
const glyphs: Record<string,{d:string; x:number}> = {
  '0': {d:finalGlyphs.modules[0],x:0},
  '1': {d:finalGlyphs.access[1],x:33.0701},
  '5': {d:finalGlyphs.lessons[0],x:0},
  '6': {d:finalGlyphs.modules[1],x:32.1636},
};

function CounterNumber({name,value,progress}: {name:keyof typeof finalGlyphs;value:number;progress:number}) {
  const target=String(value).padStart(2,'0');
  // One-year access changes halfway through the count, not on the final frame.
  const current=String(Math.round(value*progress)).padStart(2,'0');
  const offsets=[0,32.1];
  return <svg width="58" height="40" viewBox="0 0 58 40" fill="#607986" aria-hidden="true">
    {current.split('').map((digit,index)=>{
      if(digit===target[index]) return <path key={index} d={finalGlyphs[name][index]}/>;
      const glyph=glyphs[digit];
      if(glyph) return <path key={index} d={glyph.d} transform={'translate('+(offsets[index]-glyph.x)+' 0)'}/>;
      return <text key={index} x={offsets[index]+13} y="39.2" textAnchor="middle" textLength="26" lengthAdjust="spacingAndGlyphs" fontSize="54" fontWeight="500" fontFamily="Fira Code, monospace">{digit}</text>;
    })}
  </svg>;
}

function TechHeader({id,type}: {id:string;type:string}) {
  return <><span className="course-benefits__meta" aria-hidden="true">{'DATA : '+id+'\nTYPE : '+type}</span><span className="course-benefits__slashes" aria-hidden="true">///</span></>;
}
function Indicators({practice=false}: {practice?:boolean}) {
  return <div className={'course-benefits__indicator'+(practice?' is-practice':'')} aria-hidden="true">
    <span className="course-benefits__indicator-line"><img src={practice?lineArt:statLineArt} alt=""/>{!practice&&<img src={statAccentArt} alt=""/>}</span>
    <span className="course-benefits__indicator-dots">{Array.from({length:practice?5:3},(_,i)=><i key={i}/>)}</span>
  </div>;
}

export default function CourseBenefitsSection() {
  const { t } = useTranslation();
  const section = useRef<HTMLElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  const [connected, setConnected] = useState(false);

  // The incoming signal is decorative and does not gate access to the section.
  useEffect(() => {
    const node=section.current;
    if(!node||!('IntersectionObserver' in window))return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let played=false;
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting){
        if(entry.boundingClientRect.top>=window.innerHeight-1){played=false;setConnected(false);}
        return;
      }
      if(!played&&!motion.matches){played=true;setConnected(true);}
    },{threshold:0,rootMargin:'0px 0px -18% 0px'});
    observer.observe(node);
    const change=()=>{if(motion.matches)setConnected(false);};
    motion.addEventListener('change',change);
    return()=>{observer.disconnect();motion.removeEventListener('change',change);};
  },[]);
  const [revealReady, setRevealReady] = useState(false);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const node = section.current;
    const target = grid.current;
    if (!node || !target || !('IntersectionObserver' in window)) return;
    const arts = Array.from(target.querySelectorAll<HTMLElement>('.course-benefits__art'));
    const artObserver = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('is-visible', entry.isIntersecting)), {threshold:0});
    arts.forEach(art => artObserver.observe(art));
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) { artObserver.disconnect(); return; }
    let entered = false;
    let started = false;
    let frame = 0;
    const reset = () => {
      cancelAnimationFrame(frame);
      started = false;
      setActive(false);
      setProgress(0);
    };
    setRevealReady(true);
    reset();
    const observer = new IntersectionObserver(([entry]) => {
      const visibleHeight = Math.min(entry.boundingClientRect.height, window.innerHeight);
      if (!entry.isIntersecting || started || entry.intersectionRect.height < visibleHeight * 0.7) return;
      started = true;
      setActive(true);
      const start = performance.now() + 1850;
      const tick = (now: number) => {
        const p = Math.max(0, Math.min(1, (now - start) / 2000));
        setProgress(1 - Math.pow(1 - p, 3));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, { threshold: Array.from({ length: 101 }, (_, i) => i / 100) });
    const boundary = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) entered = true;
      else if (entered && entry.boundingClientRect.top >= window.innerHeight - 1) {
        entered = false;
        reset();
      }
    });
    observer.observe(target);
    boundary.observe(node);
    return () => {
      observer.disconnect();
      boundary.disconnect();
      artObserver.disconnect();
      cancelAnimationFrame(frame);

    };
  }, []);

  useEffect(() => {
    if (!grid.current || (revealReady && !active)) return;
    return startDashboardMotion(grid.current);
  }, [active, revealReady]);

  return (
    <section ref={section} id="course-benefits" aria-label={t('benefits.label')} data-cursor-theme="light"
      className={'course-benefits' + (revealReady ? ' reveal-ready' : '') + (active ? ' is-active' : '') + (connected ? ' is-connected' : '')}>
      <div className="benefits-connection" aria-hidden="true">
        <svg viewBox="0 0 1717 210" preserveAspectRatio="none" fill="none">
          <g className="benefits-connection__grid" stroke="#607986" strokeWidth="1" vectorEffect="non-scaling-stroke">
            {[0,1,2,3,4,5,6].map(i=><path key={i} d={'M'+(i*1717/6)+' 0V210'} vectorEffect="non-scaling-stroke"/>)}
            {[1,2,3].map(i=><path key={i} d={'M0 '+i*70+'H1717'} vectorEffect="non-scaling-stroke"/>)}
          </g>
          <path className="benefits-connection__track" d="M858.5 0V70H143V210 M858.5 70H1574V210 M858.5 70V210" stroke="#607986" strokeWidth="1" vectorEffect="non-scaling-stroke"/>
          <path className="benefits-connection__signal" d="M858.5 0V70H143V210 M858.5 0V70H1574V210 M858.5 0V210" stroke="#DB7053" strokeWidth="1.5" pathLength="1" vectorEffect="non-scaling-stroke"/>
          <g className="benefits-connection__nodes" stroke="#DB7053" strokeWidth="1.5" fill="#F1F6F4">
            {[143,858.5,1574].map(x=><rect key={x} x={x-3} y="204" width="6" height="6" vectorEffect="non-scaling-stroke"/>)}
          </g>
        </svg>
        <span className="benefits-connection__status">LINK : ESTABLISHED</span>
      </div>
      <span className="course-benefits__tech course-benefits__tech--top course-benefits__tech--top-1" aria-hidden="true">TRAINING   SYSTEM</span>
      <span className="course-benefits__tech course-benefits__tech--top course-benefits__tech--top-2" aria-hidden="true">[ CF-NET / CORE ]</span>
      <span className="course-benefits__tech course-benefits__tech--top course-benefits__tech--top-3" aria-hidden="true">MODULE :   OVERVIEW</span>
      <span className="course-benefits__tech course-benefits__tech--status course-benefits__tech--status-1" aria-hidden="true">STATUS : READY</span>
      <span className="course-benefits__tech course-benefits__tech--status course-benefits__tech--status-2" aria-hidden="true">ACCESS : ENABLED</span>
      <div ref={grid} className="course-benefits__grid">
        <img className="course-benefits__lines" src={gridArt} alt="" aria-hidden="true"/>
        {stats.map(([name,id,type,value])=><div key={name} className={'course-benefits__stat tile--'+name}>
          <TechHeader id={id} type={type}/>
          <span className="course-benefits__stat-label" aria-hidden="true">{t('benefits.'+name)}</span>
          <div className="course-benefits__number-frame" aria-hidden="true">
            {[0,1,2,3].map(i=><img key={i} className={'course-benefits__corner corner-'+i} src={cornerArt} alt=""/>)}
            <span className="course-benefits__number"><CounterNumber name={name} value={value} progress={progress}/></span>
            {name==='access'&&<span className="course-benefits__year">{t('benefits.year')}</span>}
          </div>
          <span className="course-benefits__sr">{value} {t('benefits.'+name)} {name==='access'?t('benefits.year'):''}</span>
          <Indicators/>
        </div>)}
        <div className="course-benefits__system course-benefits__art" data-art="system" aria-hidden="true" dangerouslySetInnerHTML={{__html:systemArt}}/>
        {tiles.map(([name,tone,id,type,art])=><div key={name} className={'course-benefits__tile tile--'+name+' tile--'+tone}>
          <TechHeader id={id} type={type}/>
          <span className="course-benefits__tile-label">{t('benefits.'+name)}</span>
          <span className="course-benefits__art" data-art={name} aria-hidden="true" dangerouslySetInnerHTML={{__html:art}}/>
          {name==='practice'&&<Indicators practice/>}
        </div>)}
      </div>
      <span className="course-benefits__tech course-benefits__tech--format course-benefits__tech--format-1" aria-hidden="true">COURSE</span>
      <span className="course-benefits__tech course-benefits__tech--format course-benefits__tech--format-2" aria-hidden="true">FORMAT</span>
      <span className="course-benefits__tech course-benefits__tech--format course-benefits__tech--format-3" aria-hidden="true">[ 010</span>
      <span className="course-benefits__tech course-benefits__tech--format course-benefits__tech--format-4" aria-hidden="true">BENEFITS ]</span>
      <span className="course-benefits__tech course-benefits__tech--access course-benefits__tech--access-1" aria-hidden="true">ACCESS</span>
      <span className="course-benefits__tech course-benefits__tech--access course-benefits__tech--access-3" aria-hidden="true">1 YEAR</span>
      <span className="course-benefits__tech course-benefits__tech--access course-benefits__tech--access-4" aria-hidden="true">CAREER</span>
    </section>
  );
}
