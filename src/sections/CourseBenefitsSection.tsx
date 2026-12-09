import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import gridArt from '../assets/course-benefits/grid.svg';
import practiceArt from '../assets/course-benefits/practice.svg?raw';
import lessonsArt from '../assets/course-benefits/lessons.svg';
import modulesArt from '../assets/course-benefits/modules.svg';
import accessArt from '../assets/course-benefits/access.svg';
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
  ['lessons','001','TRAINING',50,lessonsArt],
  ['modules','002','MODULES',6,modulesArt],
  ['access','008','ACCESS',1,accessArt],
] as const;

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
      className={'course-benefits' + (revealReady ? ' reveal-ready' : '') + (active ? ' is-active' : '')}>
      <div className="course-benefits__tech course-benefits__tech--top" aria-hidden="true">{'TRAINING SYSTEM\n[ CF-NET / CORE ]\nMODULE : OVERVIEW'}</div>
      <div ref={grid} className="course-benefits__grid">
        <img className="course-benefits__lines" src={gridArt} alt="" aria-hidden="true"/>
        {stats.map(([name,id,type,value,art])=><div key={name} className={'course-benefits__stat tile--'+name}>
          <TechHeader id={id} type={type}/>
          <span className="course-benefits__stat-label" aria-hidden="true">{t('benefits.'+name)}</span>
          <div className="course-benefits__number-frame" aria-hidden="true">
            {[0,1,2,3].map(i=><img key={i} className={'course-benefits__corner corner-'+i} src={cornerArt} alt=""/>)}
            <span className="course-benefits__number">{progress>=1?<img src={art} alt=""/>:String(name==='access'?Math.floor(progress+.000001):Math.round(value*progress)).padStart(2,'0')}</span>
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
      <div className="course-benefits__tech course-benefits__tech--format" aria-hidden="true">{'COURSE FORMAT\n[ 010 BENEFITS ]'}</div>
      <div className="course-benefits__tech course-benefits__tech--practice" aria-hidden="true">{'PRACTICE\nCASES\nSUPPORT'}</div>
      <div className="course-benefits__tech course-benefits__tech--access" aria-hidden="true">{'ACCESS\n1 YEAR\nCAREER'}</div>
    </section>
  );
}
