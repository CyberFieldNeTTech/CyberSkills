import CardExpandMark from '../components/CardExpandMark';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import HeroDecode from '../components/HeroDecode';
import TechnicalRows from '../components/TechnicalRows';
import beginnerArt from '../assets/audience/beginner.svg?raw';
import careerArt from '../assets/audience/career.svg?raw';
import youngArt from '../assets/audience/young.svg?raw';
import militaryArt from '../assets/audience/military.svg?raw';
import entrepreneurArt from '../assets/audience/entrepreneur.svg?raw';
import beginnerActiveArt from '../assets/audience/beginnerActive.svg?raw';
import careerActiveArt from '../assets/audience/careerActive.svg?raw';
import youngActiveArt from '../assets/audience/youngActive.svg?raw';
import militaryActiveArt from '../assets/audience/militaryActive.svg?raw';
import entrepreneurActiveArt from '../assets/audience/entrepreneurActive.svg?raw';
import lineArt from '../assets/audience/line.svg';
import lineSmallArt from '../assets/audience/lineSmall.svg';
import lineActiveArt from '../assets/audience/lineActive.svg';
import TextType from '../components/TextType';
import { createAudienceMotion } from './audienceMotion';
import './AudienceSection.scss';

const profiles = [
  ['beginner','001','START',beginnerArt,beginnerActiveArt],
  ['career','002','CHANGE',careerArt,careerActiveArt],
  ['young','003','GROWTH',youngArt,youngActiveArt],
  ['military','004','DEFENSE',militaryArt,militaryActiveArt],
  ['entrepreneur','005','BUSINESS',entrepreneurArt,entrepreneurActiveArt],
] as const;
type Profile = typeof profiles[number][0];

export default function AudienceSection({assemblyActive,techActive}:{assemblyActive:boolean;techActive:boolean}) {
  const { t, i18n } = useTranslation();
  const [hovered, setHovered] = useState<Profile | null>(null);
  const [selected, setSelected] = useState<Profile | null>(null);
  const active = hovered ?? selected;
  const pointer = useRef<{x:number;y:number}|null>(null);
  const leaveTimer = useRef<number>(0);
  useEffect(()=>()=>window.clearTimeout(leaveTimer.current),[]);
  const sectionRef = useRef<HTMLElement>(null);
  const [reduced,setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [revealedCards,setRevealedCards] = useState<Set<string>>(() => new Set());
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 700px)').matches);
  const maskReady = !reduced;
  useEffect(()=>{
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setReduced(media.matches);
    media.addEventListener('change',sync);
    return()=>media.removeEventListener('change',sync);
  },[]);
  useEffect(()=>{
    const mediaQuery = window.matchMedia('(max-width: 700px)');
    const sync = () => setMobile(mediaQuery.matches);
    sync();
    mediaQuery.addEventListener('change',sync);
    return () => mediaQuery.removeEventListener('change',sync);
  },[]);
  useEffect(()=>{
    setRevealedCards(new Set());
    if(!assemblyActive)return;
    if(mobile){
      const cards = Array.from(sectionRef.current?.querySelectorAll<HTMLElement>('[data-audience-card]') ?? []);
      if(reduced || !('IntersectionObserver' in window)){
        setRevealedCards(new Set(profiles.map(([name])=>name)));
        return;
      }
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if(entry.isIntersecting){
            const name = (entry.target as HTMLElement).dataset.audienceCard;
            if(name)setRevealedCards(current=>new Set(current).add(name));
            observer.unobserve(entry.target);
          }
        });
      },{threshold:.12,rootMargin:'0px 0px -24px 0px'});
      cards.forEach(card=>observer.observe(card));
      return()=>observer.disconnect();
    }
    const timers=profiles.map(([name],i)=>window.setTimeout(()=>setRevealedCards(previous=>new Set(previous).add(name)),reduced?0:2500+i*200));
    return()=>timers.forEach(timer=>window.clearTimeout(timer));
  },[assemblyActive,reduced,mobile]);

  const motion = useRef<ReturnType<typeof createAudienceMotion> | null>(null);
  useEffect(() => {
    if (!sectionRef.current) return;
    const controller = createAudienceMotion(sectionRef.current);
    motion.current = controller;
    return () => { controller.dispose(); motion.current = null; };
  }, []);
  useEffect(() => {
    motion.current?.update(active, !mobile && maskReady, revealedCards);
  }, [active, maskReady, revealedCards, mobile]);
  return (
    <section ref={sectionRef} className={'audience profile-sector' + (assemblyActive ? ' profile-live' : '')} id="audience" aria-labelledby="audience-title" data-cursor-theme="light">
      <h2 className="audience__sector" id="audience-title"><span>004//</span><span>{i18n.resolvedLanguage==='en'?'Who it is for':'Для кого'}</span></h2>
      {[
        ['PROFILE      SYSTEM','[ CF-NET /   USERS ]'],
        ['TARGET :    AUDIENCE','STATUS :    VERIFIED'],
        ['ENTRY      PROTOCOL','','LEVEL  :   ANY','ACCESS :   ENABLED'],
        ['DEVELOPMENT PATH','','MODE    :ADAPTIVE','STATUS  :ACTIVE'],
      ].map((lines,i)=><div key={i} className={'audience__tech audience__tech--group-'+i}><TechnicalRows lines={lines} active={techActive} diagnostic profileStatuses scramble={i%2===0} delay={[.15,.42,1.3,1.65][i]}/></div>)}
      <div className={'audience__cards' + (active ? ' has-active' : '')}
        onPointerMove={event => {
          if(event.pointerType!=='mouse'||!window.matchMedia('(hover: hover) and (min-width: 1101px)').matches)return;
          window.clearTimeout(leaveTimer.current);
          const previous=pointer.current;
          if(previous&&Math.hypot(event.clientX-previous.x,event.clientY-previous.y)<4)return;
          pointer.current={x:event.clientX,y:event.clientY};
          const card=(event.target as Element).closest<HTMLElement>('[data-audience-card]');
          const name=card?.dataset.audienceCard as Profile|undefined;
          if(name&&assemblyActive&&(!maskReady||revealedCards.has(name))){
            setHovered(name);
            setSelected(null);
          }
        }}
        onPointerLeave={() => {
          window.clearTimeout(leaveTimer.current);
          leaveTimer.current=window.setTimeout(()=>{pointer.current=null;setHovered(null);},120);
        }}
        onKeyDown={event => {
          if (event.key === 'Escape') { setHovered(null); setSelected(null); }
        }}>
        {profiles.map(([name, number, kind, art, activeArt],index) => {
          const expanded = active === name;
          const title = t('audience.' + name + '.title');
          const rawDescription = t('audience.' + name + '.description');
          const description = mobile ? rawDescription.replace(/([^\n])\n(?!\n)/g, '$1 ') : rawDescription;
          return (
            <button type="button" key={name}
              data-audience-card={name}
              className={'audience__card' + (expanded ? ' is-active' : '') + (revealedCards.has(name) ? ' is-revealed' : '')}
              style={{'--profile-index':index} as CSSProperties}
              aria-label={title} aria-expanded={expanded}
              aria-describedby={expanded ? 'audience-desc-' + name : undefined}
              onClick={event => {
                if (!assemblyActive || (!mobile && maskReady&&!revealedCards.has(name))) return;
                const desktop=event.detail!==0&&window.matchMedia('(hover: hover) and (min-width: 1101px)').matches;
                if(desktop){
                  window.clearTimeout(leaveTimer.current);
                  setHovered(name);
                  setSelected(null);
                  return;
                }
                setHovered(null);
                setSelected(value => value === name ? null : name);
              }}>
              <span className="audience__system" aria-hidden="true"><TechnicalRows lines={['PROFILE : '+number,'TYPE : '+kind]} active={assemblyActive} diagnostic delay={.4+index*.16}/></span>
              <CardExpandMark className="audience__slashes"/>
              <span className="audience__icon" aria-hidden="true">
                <span className="audience__icon-default audience__art" dangerouslySetInnerHTML={{__html:art}}/>
                <span className="audience__icon-active audience__art" dangerouslySetInnerHTML={{__html:activeArt}}/>
              </span>
              <span className="audience__scan" aria-hidden="true"/>
              <span className="audience__footer" aria-hidden="true">
                <span className="audience__line"><img className="line-normal" src={lineArt} alt=""/><img className="line-small" src={lineSmallArt} alt=""/><img className="line-active" src={lineActiveArt} alt=""/></span>
                <span className="audience__dots"><i/><i/><i/></span>
              </span>
              <span className="audience__card-title" aria-hidden="true"><HeroDecode text={title} active={assemblyActive} delay={1750+index*200} step={25} scrambleTime={140} interval={40} highlight={false} noiseColor="#172B36"/></span>
              <span className="audience__description" id={'audience-desc-' + name} aria-hidden={!expanded}><TextType key={description + String(expanded)} text={description} active={expanded} typingSpeed={20} initialDelay={450} /></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
