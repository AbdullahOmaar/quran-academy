import WirdEmpty from './WirdEmpty'
import { readLanguage } from './i18n'
import { formatTime } from './lib/formatters'
import { getUpcomingSessions, safeSessionText } from './lib/session-utils'
import type { SessionRecord } from './lib/academy-model'

type Props={role:'student'|'teacher';context:'next-class'|'classes'|'calendar'|'postponement';sessions?:SessionRecord[];selectedDate?:string;onSelectNext?:(date:string)=>void}
const text=(ar:string,en:string)=>readLanguage()==='en'?en:ar

export default function ScheduleWaitingState({role,context,sessions,selectedDate,onSelectNext}:Props){
 const hasSelectedSessions=sessions?.some(session=>session.date===selectedDate);
 const nextClass=getUpcomingSessions(sessions||[]).find(session=>session.date>(selectedDate||''));
 if(role==='student'&&context==='calendar'&&!hasSelectedSessions&&nextClass&&onSelectNext)return <section className="panel" aria-label={text('الحصة القادمة','Next class')} style={{display:'flex',alignItems:'center',justifyContent:'space-between',gap:12,flexWrap:'wrap',margin:0}}><div style={{display:'grid',gap:4,minWidth:0}}><b>{text('الحصة القادمة','Next class')} · {safeSessionText(nextClass.title,text('حصة بدون عنوان','Untitled class'))}</b><small>{new Date(nextClass.date+'T12:00:00').toLocaleDateString(readLanguage()==='en'?'en-US':'ar-EG',{day:'numeric',month:'long'})} · {formatTime(nextClass.time)}</small></div><button type="button" className="calendar-today-btn" onClick={()=>onSelectNext(nextClass.date)}>{text('عرض الحصة القادمة','Show next class')}</button></section>
 const copy={
  'teacher-next-class':[text('بانتظار إسناد الحصة القادمة','Waiting for your next assigned class'),text('ستظهر الحصة هنا عندما تسندها إدارة الأكاديمية. لا يظهر رابط اجتماع قبل وجود حصة حقيقية معتمدة.','Your next class will appear here when the academy assigns it. A meeting link is shown only for a real confirmed class.')],
  'student-next-class':[text('بانتظار تحديد الحصة القادمة','Waiting for your next scheduled class'),text('ستظهر تفاصيل الحصة هنا بعد أن تسجلها إدارة الأكاديمية على حسابك.','Your next class details will appear here once the academy schedules it for your account.')],
  'student-classes':[text('لا توجد حصص قادمة','No upcoming classes'),text('ستظهر الحصة القادمة هنا بعد إسنادها إلى حسابك. وتظل الحصص السابقة ظاهرة في قسمها أدناه.','Your next class will appear here once assigned to your account. Previous classes remain listed below.')],
  'teacher-calendar':[text('لا توجد حصص قادمة مسندة','No upcoming classes assigned'),text('سيظهر موعدك التالي هنا بمجرد أن تسند الأكاديمية حصة لك. لن يظهر رابط اجتماع قبل اعتماد الحصة.','Your next class will appear here once the academy assigns it. No meeting link appears before the class is confirmed.')],
  'student-calendar':[text('لا توجد حصص قادمة','No upcoming classes'),text('ستظهر المواعيد هنا عندما تسجل الأكاديمية حصة جديدة على حسابك.','Scheduled classes will appear here once the academy adds one to your account.')],
  'student-postponement':[text('لا توجد حصة قابلة للتأجيل','No class available to postpone'),text('يظهر نموذج التأجيل فقط لحصة حقيقية مجدولة. ستتمكن من إرسال الطلب بعد إسناد حصة بحالة مجدولة إلى حسابك.','The postponement form is available only for a real scheduled class. You can request a change once a planned class is assigned to your account.')]
 } as const
 const key=context==='next-class'?(role==='teacher'?'teacher-next-class':'student-next-class'):role==='teacher'?'teacher-calendar':context==='classes'?'student-classes':context==='postponement'?'student-postponement':'student-calendar'
 const [title,desc]=copy[key]
 return <div className={'schedule-waiting-state schedule-waiting-state--'+role} data-schedule-waiting-state={context} data-schedule-waiting-role={role}><WirdEmpty title={title} desc={desc}/></div>
}
