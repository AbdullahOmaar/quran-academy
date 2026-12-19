import '../styles/profile-records.css'
import { BookOpen } from 'lucide-react'
import type { AcademyCertificate, AcademyPerson, AttendanceRecord, SessionRecord, TeacherAssessment, TeacherReview } from '../lib/academy-model'
import { academyDateLabel } from '../lib/timezone'
import { safeSessionTime } from '../lib/session-utils'
import { formatLocaleDigits, formatScoreDigits } from '../lib/formatters'
import { WirdMushafMark } from '../WirdMushafMark'

type ProfileAcademicData = {
 sessions?: SessionRecord[]
 attendance?: AttendanceRecord[]
 assessments?: TeacherAssessment[]
 teacherReviews?: TeacherReview[]
 certificates?: AcademyCertificate[]
 people?: AcademyPerson[]
}
type Props = {
 active: string
 role: 'student' | 'teacher' | 'admin'
 data: ProfileAcademicData
 academyTimezone?: string
 language: 'ar' | 'en'
 bio: string
 t: (ar: string, en: string) => string
}

export default function ProfileAcademicPanel({active,role,data,academyTimezone,language,bio,t}:Props) {
 const date=(value:string)=>academyDateLabel(value,academyTimezone,language)
 const time=(session:SessionRecord)=>safeSessionTime(session.time,session.duration,t('الوقت غير محدد','Time not set'),t('المدة غير محددة','Duration not set'),t('دقيقة','min'))
 const assessments=(Array.isArray(data.assessments)?data.assessments:[]).slice().sort((a,b)=>new Date(b.date).getTime()-new Date(a.date).getTime()).slice(0,8)
 const sessions=(Array.isArray(data.sessions)?data.sessions:[]).slice().sort((a,b)=>(b.date+' '+b.time).localeCompare(a.date+' '+a.time)).slice(0,8)
 const attendance=(Array.isArray(data.attendance)?data.attendance:[]).slice().sort((a,b)=>new Date(b.markedAt).getTime()-new Date(a.markedAt).getTime()).slice(0,12)
 const reviews=(Array.isArray(data.teacherReviews)?data.teacherReviews:[]).filter(item=>item.isVisible!==false).slice(0,8)
 const certificates=Array.isArray(data.certificates)?data.certificates:[]
 const attendanceLabel=(status:AttendanceRecord['status'])=>status==='present'?t('حاضر','Present'):status==='late'?t('متأخر','Late'):status==='excused'?t('بعذر','Excused'):t('غائب','Absent')
 const statusLabel=(status:SessionRecord['status'])=>status==='completed'?t('مكتملة','Completed'):status==='cancelled'?t('ملغاة','Cancelled'):t('مجدولة','Scheduled')
 const sessionRows=sessions.map(item=>({id:item.id,title:item.title,meta:date(item.date)+' · '+time(item),detail:role==='student'?item.teacher:(Array.isArray(item.students)?item.students:[item.student]).filter(Boolean).join('، '),score:statusLabel(item.status)}))
 const assessmentRows=assessments.map(item=>({id:item.id,title:sessions.find(session=>session.id===item.sessionId)?.title||t('تقييم تلاوة','Recitation assessment'),meta:date(item.date)+' · '+item.teacher,detail:[item.note,item.homework?t('الواجب: ','Homework: ')+item.homework:null,[[t('الحفظ','Mem.'),item.memorization],[t('التجويد','Tajweed'),item.tajweed],[t('الطلاقة','Fluency'),item.fluency],[t('التركيز','Focus'),item.focus]].map(([label,value])=>label+' '+formatLocaleDigits(Number(value)||0,language)+'/5').join(' · ')].filter(Boolean).join(' · '),score:formatScoreDigits(item.score||'0')+'/5'}))
 const reviewRows=reviews.map(item=>({id:item.id,title:item.student,meta:date(item.date)+' · '+item.sessionTitle,detail:item.comment||'',score:formatLocaleDigits(Number(item.rating)||0,language)+'/5 ★'}))
 const attendanceRows=attendance.map(item=>({id:item.id,title:sessions.find(session=>session.id===item.sessionId)?.title||t('حصة مسجلة','Recorded class'),meta:date(item.markedAt),detail:attendanceLabel(item.status),score:''}))
 const certificateRows=certificates.map(item=>({id:item.id,title:item.title,meta:date(item.issuedAt),detail:item.code,score:t('صادرة','Issued')}))
 const rows=active==='academic'?(role==='student'?[...assessmentRows,...sessionRows]:role==='teacher'?[...reviewRows,...sessionRows]:[]):active==='attendance'?(role==='student'?attendanceRows:sessionRows):active==='achievements'?certificateRows:[]
 const title=active==='academic'?t('السجل الأكاديمي','Academic record'):active==='attendance'?t('سجل الحضور','Attendance record'):t('الشهادات والإنجازات','Certificates and achievements')
 const emptyTitle=active==='academic'?t('لا توجد سجلات أكاديمية بعد','No academic records yet'):active==='attendance'?t('لا توجد سجلات حضور بعد','No attendance records yet'):t('لا توجد شهادات بعد','No certificates yet')
 const emptyDescription=active==='academic'?t('ستظهر هنا التقييمات والحصص الفعلية المرتبطة بالحساب.','Actual assessments and sessions linked to this account will appear here.'):active==='attendance'?t('ستظهر هنا سجلات الحضور المسجلة في الأكاديمية.','Academy attendance records will appear here.'):t('ستظهر هنا الشهادات والإنجازات التي تصدرها الأكاديمية.','Academy-issued certificates and achievements will appear here.')
 if(active==='overview')return <section className="fb-card fb-academic-panel"><div className="fb-card-heading"><h3>{t('الملف الأكاديمي','Academic profile')}</h3><span>{t('وِرد أكاديمي','Wird Academy')}</span></div><p className="fb-bio">{bio}</p><div className="fb-academic-highlight"><BookOpen size={20}/><div><b>{t('رحلة تعلم القرآن الكريم','Quran learning journey')}</b><small>{t('حفظ · مراجعة · تلاوة · إتقان','Memorization · Revision · Recitation · Mastery')}</small></div></div></section>
 return <section className="fb-card fb-profile-records">{active==='achievements'&&certificates.length>0&&<div className="fb-achievement-celebration"><WirdMushafMark size="loader"/><b>{t('ما شاء الله! إنجاز يستحق الاحتفاء','MashaAllah! An achievement worth celebrating')}</b></div>}<div className="fb-card-heading"><h3>{title}</h3><span>{formatLocaleDigits(rows.length,language)}</span></div><div className="fb-profile-record-section fb-social-stack">{rows.length?rows.map(item=><article className="fb-social-post" key={item.id}><div className="fb-social-post-head"><b>{item.title}</b>{item.score&&<bdi dir="ltr">{item.score}</bdi>}</div><small>{item.meta}</small>{item.detail&&<p>{item.detail}</p>}</article>):<div className="empty" role="status"><WirdMushafMark size="loader"/><b>{emptyTitle}</b><span>{emptyDescription}</span></div>}</div></section>
}
