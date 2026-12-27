type Props={title:string;date:string;time:string;onSelect:(date:string)=>void}

export default function CalendarNextSessionAction({title,date,time,onSelect}:Props){
 return <button type="button" className="plain-link" onClick={()=>onSelect(date)}>{title} {date} {time}</button>
}
