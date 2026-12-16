export default function CardExpandMark({className=''}:{className?:string}){
 return <span className={'card-expand-mark '+className} aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M0 7H16V9H0Z" fill="#DB7053"/><path className="card-expand-mark__vertical" d="M7 0H9V16H7Z" fill="#DB7053"/></svg></span>;
}
