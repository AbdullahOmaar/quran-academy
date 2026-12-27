import type { SessionRecord } from './lib/academy-model'
import { readLanguage } from './i18n'
import { formatLocaleDigits } from './lib/formatters'
import { safeSessionText } from './lib/session-utils'

type Props={sessions:SessionRecord[];onSelect:(date:string)=>void}

export default function CalendarNextSessionAction({sessions,onSelect}:Props){
 const session=sessions[0],language=readLanguage()
 return session?<button type="button" className="plain-link" onClick={()=>onSelect(session.date)}>{safeSessionText(session.title,language==='en'?'Untitled class':'حصة بدون عنوان')} {session.date} {formatLocaleDigits(session.time,language)}</button>:null
}
