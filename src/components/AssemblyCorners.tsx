export default function AssemblyCorners(){
  return <span className="assembly-corners" aria-hidden="true">{Array.from({length:4},(_,i)=><svg key={i} viewBox="0 0 24 24" className={'assembly-corners__corner corner-assembly-'+i}><path d="M1 23V1H23" pathLength="1" fill="none" stroke="currentColor" strokeWidth="1.25"/></svg>)}</span>;
}
