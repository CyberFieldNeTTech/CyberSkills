import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { useTranslation } from 'react-i18next';
import module1Art from '../assets/curriculum/module-01-core-gateway.svg?url';
import module2Art from '../assets/curriculum/module-02-identity-vault.svg?url';
import module3Art from '../assets/curriculum/module-03-network-mesh.svg?url';
import module4Art from '../assets/curriculum/module-04-information-array.svg?url';
import module5Art from '../assets/curriculum/module-05-defense-shield.svg?url';
import module6Art from '../assets/curriculum/module-06-project-convergence.svg?url';
import background1Art from '../assets/curriculum/background1.svg';
import background2Art from '../assets/curriculum/background2.svg';
import background3Art from '../assets/curriculum/background3.svg';
import background4Art from '../assets/curriculum/background4.svg';
import background5Art from '../assets/curriculum/background5.svg';
import background6Art from '../assets/curriculum/background6.svg';
import bookingArt from '../assets/curriculum/booking.svg';
import brArt from '../assets/curriculum/br.svg';
import trArt from '../assets/curriculum/tr.svg';
import blArt from '../assets/curriculum/bl.svg';
import tlArt from '../assets/curriculum/tl.svg';
import accentBrArt from '../assets/curriculum/accentBr.svg';
import accentTrArt from '../assets/curriculum/accentTr.svg';
import accentBlArt from '../assets/curriculum/accentBl.svg';
import accentTlArt from '../assets/curriculum/accentTl.svg';
import HeroDecode from '../components/HeroDecode';
import TextType from '../components/TextType';
import './CourseProgramSection.scss';
const tones=['dark','light','light','dark','light','accent'];
const corners = {tl:tlArt,tr:trArt,bl:blArt,br:brArt} as const;
const accentCorners = {tl:accentTlArt,tr:accentTrArt,bl:accentBlArt,br:accentBrArt} as const;
const mainArt=[module1Art,module2Art,module3Art,module4Art,module5Art,module6Art];
const backgroundArt=[background1Art,background2Art,background3Art,background4Art,background5Art,background6Art];
const topics=['CYBER BASICS','PERSONAL SECURITY','NETWORK','INFOSEC','DEFENSE','PROJECT'];
const pad=(n:number)=>String(n).padStart(3,'0');
const topicY=[[98,206,314,422,507],[109,194,279,387,495],[144,229,314,399,484],[109,194,302,410,495],[109,217,325,410,495],[144,229,314,399,484]];
const systemBoxes=[[44,58,468,564],[55,35,446,611],[55,58,446,564],[85,58,387,564],[55,58,446,564],[85,58,387,564]];
const cq=(n:number)=>n/556*100+'cqw';

function ModuleCard({index,active}:{index:number;active:boolean}){
  const {t}=useTranslation();
  const [shown,setShown]=useState(false);
  const key='curriculum.modules.'+(index+1);
  const title=t(key+'.title');
  const label='MODULE : '+pad(index+1);
  const view=t('curriculum.view');
  const list=t(key+'.topics',{returnObjects:true}) as string[];
  const systemCode=[1,2,3,5,4,10][index];
  const system=['MODULE : '+pad(systemCode),'TOPIC  : '+topics[index],'LEVEL  : '+['BEGINNER','BEGINNER','FOUNDATION','BASIC','MID','PRACTICE'][index],'STATUS : READY','SYSTEM : '+(index===2?'CONNECTED':'ACTIVE'),'ACCESS : '+(index===3?'VERIFIED':'GRANTED'),'MODE   : '+['LEARNING','PROTECTION','NETWORK','ANALYZE','DEFEND','SIMULATE'][index],'TYPE   : '+['FOUNDATION','PERSONAL','INFRA','INFO','BUSINESS','FINAL'][index],'DATA   : '+['PROTECTED','ENCRYPTED','SECURED','SECURE','SECURE','VERIFIED'][index],'SCAN   : '+(index<3?'COMPLETE':'DONE'),'SECURE : '+(index<3?'ENABLED':'ON'),'CODE   : CFN-'+pad(systemCode)].join('\n');
  return <article className={'module-card module-card--'+(index+1)+' tone-'+tones[index]+(shown?' is-back':'')} data-cursor-theme={tones[index]==='dark'?'dark':'light'} style={{'--system-x':cq(systemBoxes[index][0]),'--system-y':cq(systemBoxes[index][1]),'--system-w':cq(systemBoxes[index][2]),'--system-h':cq(systemBoxes[index][3])} as CSSProperties}>

    <div key={'front-'+index} className="module-card__face module-card__front" hidden={shown} aria-hidden={shown}>
      <div className={"module-card__art-layer art-"+index} aria-hidden="true"><img className="module-card__art" src={backgroundArt[index]} alt=""/></div>
      <span className="module-card__code">{label}</span>
      
      <div className="module-card__copy"><h3><TextType key={title+String(!shown)} text={title} active={active&&!shown} typingSpeed={20} initialDelay={80}/></h3><p className="module-card__description"><TextType key={key+String(!shown)} text={t(key+'.description')} active={active&&!shown} typingSpeed={20} initialDelay={80}/></p></div>
    </div>
    <div key={'back-'+index} className="module-card__face module-card__back" hidden={!shown} aria-hidden={!shown}>
      <span className="module-card__system" aria-hidden="true">{system}</span>
      <div className="module-card__topics">{Array.isArray(list)&&list.map((topic,i)=><div key={i} style={{'--topic-y':cq(topicY[index][i])} as CSSProperties}><span>{shown?<HeroDecode text={'TOPIC : '+pad(i+1)} active delay={i*100+100} step={25} scrambleTime={130} interval={45} highlight={false}/>:('TOPIC : '+pad(i+1))}</span><p><TextType key={topic+String(shown)} text={topic} active={active&&shown} typingSpeed={20} initialDelay={450+i*170}/></p></div>)}</div>
    </div>
    <button type="button" className={'module-card__control'+(shown?' is-return':'')} aria-expanded={shown} aria-label={title+' — '+t(shown?'curriculum.back':'curriculum.view')} onClick={()=>setShown(!shown)} onKeyDown={e=>{if(e.key==='Escape'&&shown)setShown(false)}}>{!shown&&view}</button>
    {(Object.keys(corners) as (keyof typeof corners)[]).map(pos=><img key={pos} className={'module-card__corner corner-'+pos} src={(index===5?accentCorners:corners)[pos]} alt="" aria-hidden="true"/>)}
  </article>
}


// Persistent, isolated SVG resources preserve the approved vector artwork and avoid ID collisions.
function PortalHud({index}:{index:number}){
  return <div className="curriculum__illustration curriculum__portal-vector" data-portal-index={index} aria-hidden="true" style={{opacity:0,visibility:'hidden'}}>
    {['far','near'].map(depth=><img key={depth} data-depth={depth} src={mainArt[index]} alt="" decoding="async" draggable={false} style={{position:'absolute',display:'block',width:560,height:560,maxWidth:'none',maxHeight:'none',pointerEvents:'none',maskImage:depth==='far'?'radial-gradient(circle closest-side, #000 0%, #000 38%, transparent 58%)':'radial-gradient(circle closest-side, transparent 30%, #000 54%)'}}/>)}
  </div>;
}

export default function CourseProgramSection(){
  const {t}=useTranslation();
  const [index,setIndex]=useState(0);
  const [headingReady,setHeadingReady]=useState(false);
  const [cardReady,setCardReady]=useState(false);
  const [textReady,setTextReady]=useState(false);
  const [reduced,setReduced]=useState(false);
  const sectionRef=useRef<HTMLElement>(null);
  const sceneRef=useRef<HTMLDivElement>(null);
  const indexRef=useRef(0);
  const clamp=(v:number)=>Math.max(0,Math.min(1,v));
  const ease=(v:number)=>{const p=clamp(v);return p*p*p*(p*(p*6-15)+10);};
  useLayoutEffect(()=>{
    const section=sectionRef.current,scene=sceneRef.current;
    if(!section||!scene)return;
    const media=window.matchMedia('(prefers-reduced-motion: reduce)');
    const layers=Array.from(scene.querySelectorAll<HTMLDivElement>('.curriculum__portal-vector'));
    const vectors=layers.map(layer=>Array.from(layer.querySelectorAll<HTMLImageElement>('img[data-depth]')));
    const card=scene.querySelector<HTMLDivElement>('.curriculum__item');
    let frame=0,current=0,last=0,initialized=false;
    let viewportWidth=0,viewportHeight=0,base=560;
    const measure=()=>{
      viewportWidth=scene.clientWidth;viewportHeight=scene.clientHeight;
      base=Math.min(560,Math.max(1,viewportWidth-48),Math.max(1,viewportHeight-140));
      // Set the large SVG viewport once, then animate only its compositor transform.
      const renderSize=base*2;
      vectors.flat().forEach(svg=>{Object.assign(svg.style,{width:renderSize+'px',height:renderSize+'px',left:(viewportWidth-renderSize)/2+'px',top:(viewportHeight-renderSize)/2+'px',transformOrigin:'center center',transform:'scale(0.5)',filter:'contrast(1.12)',transition:'none'});});
      if(card){card.style.transformOrigin='center center';card.style.transition='none';card.style.zIndex='2';}
    };
    measure();
    const update=(now:number)=>{
      frame=0;
      const rect=section.getBoundingClientRect();
      const bounds=scene.getBoundingClientRect();
      const visible=bounds.bottom>0&&bounds.top<window.innerHeight;
      setHeadingReady(visible||rect.top<0);
      if(media.matches){
        initialized=false;setCardReady(true);setTextReady(true);
        if(card){card.style.transform='none';card.style.willChange='auto';}
        layers.forEach(layer=>{layer.style.visibility='hidden';layer.style.opacity='0';});
        return;
      }
      const travel=Math.max(1,section.offsetHeight-scene.offsetHeight);
      const target=clamp(-rect.top/travel)*6;
      const dt=last?Math.min(50,now-last):16.7;
      last=now;
      if(!initialized||!visible){current=target;initialized=true;}
      else current+=(target-current)*(1-Math.exp(-dt/210));
      if(Math.abs(target-current)<.0006)current=target;
      const i=Math.min(5,Math.floor(current)),p=current-i;
      if(indexRef.current!==i){indexRef.current=i;setIndex(i);}
      // Optical depth bands from the same approved SVG. No card masks or raster exports.
      // Broad, restrained approach rather than a late perspective acceleration.
      const depths=[4.3,4.0,4.5,4.2,4.4,4.6];
      const flight=ease((p-.025)/.56);
      const zoom=Math.exp(Math.log(depths[i])*flight);
      const hudAlpha=1-ease((p-.40)/.23);
      const emerge=ease((p-.23)/.17);
      const approach=ease((p-.23)/.32);
      const inbound=Math.exp(Math.log(.16)*(1-approach));
      const leave=i===5?0:ease((p-.83)/.17);
      const outbound=1-.32*leave;
      const cardScale=inbound*outbound;
      const cardAlpha=emerge*(1-leave);
      layers.forEach((layer,j)=>{
        const local=j===i?zoom:.94+.06*leave;
        const alpha=j===i?hudAlpha:j===i+1?leave:0;
        const images=vectors[j];
        const shown=alpha>.0001;
        images.forEach(svg=>{
          if(shown){
            // Outer and inner radial regions travel at slightly different rates.
            // At rest use the unmasked original, so the exact artwork is preserved.
            const separation=j===i?Math.sin(Math.PI*flight)*.10:0;
            const far=svg.dataset.depth==='far';
            svg.style.willChange='transform';
            svg.style.opacity=far?(separation>0.0001?'1':'0'):'1';
            svg.style.maskImage=far?'radial-gradient(circle closest-side, #000 0%, #000 40%, transparent 61%)':separation>0.0001?'radial-gradient(circle closest-side, transparent 30%, #000 51%)':'none';
            svg.style.transform='translate3d(0,0,0) scale('+(local*(far?1-separation:1+separation)/2)+')';
          }else svg.style.willChange='auto';
        });
        layer.style.opacity=alpha.toFixed(5);
        layer.style.visibility=shown?'visible':'hidden';
      });
      scene.style.setProperty('--portal-card-opacity',cardAlpha.toFixed(5));
      scene.style.setProperty('--portal-card-visibility',cardAlpha<.002?'hidden':'visible');
      if(card){
        card.style.transform='translate3d(0,0,0) scale('+cardScale+')';
        card.style.willChange=cardAlpha>.002?'transform, opacity':'auto';
      }
      setCardReady(p>=.55&&(i===5||p<.83));
      // Keep the text intact during the outgoing fade; restart only in the next module.
      setTextReady(p>=.34);
      if(visible&&current!==target)frame=requestAnimationFrame(update);
    };
    const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
    const resize=()=>{measure();schedule();};
    const mode=()=>{setReduced(media.matches);schedule();};
    mode();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',resize);
    media.addEventListener('change',mode);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',resize);media.removeEventListener('change',mode);};
  },[]);
  const go=(direction:number)=>{
    const next=(index+direction+6)%6;
    if(reduced){indexRef.current=next;setIndex(next);return;}
    const section=sectionRef.current,scene=sceneRef.current;
    if(!section||!scene)return;
    const start=window.scrollY+section.getBoundingClientRect().top;
    const travel=Math.max(1,section.offsetHeight-scene.offsetHeight);
    window.scrollTo({top:start+travel*(next+.62)/6,behavior:'smooth'});
  };
  return <section ref={sectionRef} id="curriculum" className={'curriculum-scroll'+(reduced?' is-reduced':'')} data-cursor-theme="light">
    <div ref={sceneRef} className={'curriculum curriculum--'+(index+1)+(headingReady?' heading-ready':'')+(cardReady?' card-ready':'')}>
    <header className="curriculum__header"><h2><HeroDecode text={t('curriculum.title').toLocaleLowerCase().replace(/^./u,c=>c.toLocaleUpperCase())} active={headingReady} step={45} scrambleTime={180} interval={55} highlight={false} wordWrap/></h2>
      <div className="curriculum__navigation"><div className="curriculum__pagination"><button type="button" onClick={()=>go(-1)} aria-label={t('curriculum.previous')}>{pad(index+1)}</button><span>/</span><button type="button" onClick={()=>go(1)} aria-label={t('curriculum.next')}>006</button></div><button type="button" className="curriculum__browse" onClick={()=>go(1)}>{t('curriculum.hint')}</button></div>
    </header>
    <div className="curriculum__stage">
      {mainArt.map((_,j)=><PortalHud key={j} index={j}/>)}
      <div className="curriculum__item" inert={!cardReady}><ModuleCard key={index} index={index} active={textReady}/></div>
    </div>
    <span className="curriculum__matrix curriculum__matrix--label" aria-hidden="true">LEARNING    MATRIX</span>
    <span className="curriculum__matrix curriculum__matrix--core" aria-hidden="true">[ CORE /    001–006 ]</span>
    <footer className="curriculum__footer"><span className="curriculum__system curriculum__system--1" aria-hidden="true">COURSE  : CYBER SKILLS</span><span className="curriculum__system curriculum__system--2" aria-hidden="true">MODULES : 006</span><span className="curriculum__system curriculum__system--3" aria-hidden="true">LEVEL   : BEGINNER</span><span className="curriculum__system curriculum__system--4" aria-hidden="true">FORMAT  : ONLINE</span><span className="curriculum__system curriculum__system--5" aria-hidden="true">ACCESS  : ENABLED</span><span className="curriculum__system curriculum__system--6" aria-hidden="true">STATUS  : READY</span><button className="curriculum__booking booking-cta" type="button" aria-disabled="true" title={t('bookingHint')}><img className="booking-cta__icon" src={bookingArt} alt="" width="48" height="48"/><span className="booking-cta__label">{t('booking')}</span></button></footer>
    </div>
  </section>
}
