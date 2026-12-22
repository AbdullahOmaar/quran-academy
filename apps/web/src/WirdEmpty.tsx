import { localizeEmptyText, readLanguage } from './i18n'
import { WirdMascot } from './WirdMascotSlot'

export default function WirdEmpty({title,desc}:{title:string;desc:string}){
  const language=readLanguage()
  const fallback=language==='en'?'More details will appear here when available.':'ستظهر التفاصيل هنا عند توفرها.'
  return <div className="empty" role="status">
    <WirdMascot variant="empty"/>
    <b>{localizeEmptyText(language,title)}</b>
    <span>{desc.trim()||fallback}</span>
  </div>
}
