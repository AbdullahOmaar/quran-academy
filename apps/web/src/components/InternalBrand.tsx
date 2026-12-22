import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'

export default function InternalBrand({to,label}:{to:string;label:string}){
 return <Link to={to} className="brand app-topbar-brand" aria-label={`وِرد أكاديمي — ${label}`}><span className="brand-symbol"><BookOpen size={22}/><i/></span><span><b>وِرد</b><small>أكاديمي</small></span></Link>
}
