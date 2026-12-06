import './DashboardIcon.scss';

type Name = 'system' | 'community' | 'mentor' | 'project' | 'practice' | 'cases' | 'career' | 'jobs';
export default function DashboardIcon({ name }: { name: Name }) {
  const size = name === 'system' ? 150 : 80;
  return <svg className={'dashboard-icon dashboard-icon--' + name} width={size} height={size} viewBox={'0 0 ' + size + ' ' + size} fill="none" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {name === 'system' && <g stroke="#607986">
      <path d="M75 140.625L140.625 75L75 9.375L9.375 75L75 140.625ZM75 9.375V30M140.625 75H120M75 140.625V120M9.375 75H30"/>
      <g className="dashboard-icon__ring"><path d="M75 30L120 75L75 120L30 75ZM75 30V50.625M120 75H99.375M75 120V99.375M30 75H50.625"/></g>
      <g className="dashboard-icon__core"><path d="M75 50.625L99.375 75L75 99.375L50.625 75ZM75 50.625V99.375M50.625 75H99.375"/></g>
    </g>}
    {name === 'community' && <g stroke="#607986">
      <path d="M14.6 23.51L37.4 10.49M42.6 10.49L65.4 23.51M68 28V52M65.4 56.49L42.6 69.51M37.4 69.51L14.6 56.49M12 52V28M14.64 26.42L37.36 38.58M40 12V37M65.36 26.42L42.64 38.58M65.36 53.58L42.64 41.42M40 68V43M14.64 53.58L37.36 41.42"/>
      {[[12,25],[40,9],[68,25],[68,55],[40,71],[12,55],[40,40]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3" className="dashboard-icon__node" style={{animationDelay: (i * .27)+'s'}} />)}
    </g>}
    {name === 'mentor' && <g stroke="#AFC3CC">
      <path className="dashboard-icon__wave" style={{animationDelay:'.6s'}} d="M8 40H26L40 16L54 40H72"/>
      <path className="dashboard-icon__wave" style={{animationDelay:'.3s'}} d="M8 53H26L40 29L54 53H72"/>
      <path className="dashboard-icon__wave" d="M8 66H26L40 42L54 66H72"/>
      <path d="M34 16L40 10L46 16" stroke="#DB7053"/>
    </g>}
    {name === 'project' && <g stroke="#AFC3CC">
      <g stroke="none" fill="#AFC3CC"><path className="dashboard-icon__face" d="M40 8L72 25L40 42L8 25Z"/><path className="dashboard-icon__face" style={{animationDelay:'1.33s'}} d="M8 25L40 42V72L8 55Z"/><path className="dashboard-icon__face" style={{animationDelay:'2.66s'}} d="M72 25L40 42V72L72 55Z"/></g>
      <path d="M56 63.5L72 55V25L40 8L8 25V55L24 63.5M72 25L55.5294 33.75M55.5294 33.75L40 42M55.5294 33.75L40 25.5M55.5294 33.75L56 34V63.5M40 42L24.4706 33.75M40 42V72M24.4706 33.75L8 25M24.4706 33.75L40 25.5M24.4706 33.75L24 34V63.5M56 63.5L40 72L24 63.5M24 63.5V64M56 63.5V64M24 17L40 25.5M40 25.5L56 17"/>
    </g>}
    {name === 'practice' && <g stroke="#AFC3CC">
      <path d="M8 10V70H72"/>
      <path d="M8 55H22V36H36V47H49V21H62V10H73"/>
      <path className="dashboard-icon__trace" pathLength="100" stroke="#DB7053" d="M8 55H22V36H36V47H49V21H62V10H73"/>
      <path opacity=".3" d="M16 65H72M16 58H72"/><circle cx="49" cy="21" r="3" stroke="#DB7053"/>
    </g>}
    {name === 'cases' && <g stroke="#172B36">
      {[12,26,40,54].map(x=>[12,26,40,54].map(y=><rect key={x+'-'+y} x={x} y={y} width="10" height="10" opacity={x===40&&y===26?1:.4} stroke={x===40&&y===26?'#DB7053':undefined}/>))}
      <g className="dashboard-icon__scanner"><path d="M45 7V17M45 45V70M7 31H31M59 31H73M35 21H55V41H35V21Z"/></g>
    </g>}
    {name === 'career' && <g stroke="#AFC3CC">
      <path d="M10 65H26V49H42V33H58V17H70M58 6H70V18"/>
      <path opacity=".5" d="M10 53L10.7167 52.2833M53 10L52.2833 10.7167M10 40L10.7143 39.2857M40 10L39.2857 10.7143M13.5833 49.4167L15.0167 47.9833M17.8833 45.1167L19.3167 43.6833M22.1833 40.8167L23.6167 39.3833M26.4833 36.5167L27.9167 35.0833M30.7833 32.2167L32.2167 30.7833M35.0833 27.9167L36.5167 26.4833M39.3833 23.6167L40.8167 22.1833M43.6833 19.3167L45.1167 17.8833M47.9833 15.0167L49.4167 13.5833M13.5714 36.4286L15 35M17.8571 32.1429L19.2857 30.7143M22.1429 27.8571L23.5714 26.4286M26.4286 23.5714L27.8571 22.1429M30.7143 19.2857L32.1429 17.8571M35 15L36.4286 13.5714"/>
      {[[26,49],[42,33],[58,17]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="3" stroke={i===2?'#DB7053':undefined} className="dashboard-icon__node" style={{animationDelay:(i*.5)+'s'}}/>)}
    </g>}
    {name === 'jobs' && <g stroke="#172B36">
      <path d="M8 18H27L40 31M40 31V68M40 31L53 18H72M8 34H22L32 44V68M72 34H58L48 44V68M48 13L40 5L32 13M40 5V24"/>
      <path d="M4 14H12V22H4V14ZM68 14H76V22H68V14Z"/>
      <path className="dashboard-icon__signal" pathLength="100" d="M40 68V31L27 18H8"/>
      <path className="dashboard-icon__signal" pathLength="100" style={{animationDelay:'1.5s'}} d="M40 68V31L53 18H72"/>
    </g>}
  </svg>;
}
