import { readLanguage } from '../i18n'

export default function ReleaseHealth({enabled}:{enabled:boolean}){
 if(!enabled)return null
 const en=readLanguage()==='en'
 return <aside className="drawer-release-status" aria-label={en?'Application status':'حالة التطبيق'} style={{position:'static',display:'block',margin:'8px 0 4px',padding:'7px 9px',borderRadius:9,background:'var(--ui-surface,#fffefa)',border:'1px solid var(--ui-border,#e6e8df)',color:'var(--card-text,#263b34)',fontSize:12}}>{en?'Application available':'التطبيق متاح'}</aside>
}
