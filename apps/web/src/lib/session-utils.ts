import { readLanguage } from '../i18n'
import { formatTime } from './formatters'
import { academyLocalDateTimeToUtc } from './timezone'

type SessionRecord = {id:string;syncSessionIds?:Record<string,string>;title:string;student:string;studentId?:string;students?:string[];studentIds?:string[];teacher:string;teacherId?:string;groupId?:string;groupName?:string;date:string;time:string;startsAt?:string;endsAt?:string;duration:number;academyTimezone?:string;mode:'online'|'in_person'|'hybrid';meetingUrl:string;meetingProvider?:'zoom'|'meet';status:'planned'|'active'|'completed'|'cancelled'}
type PostponementRequest = {id:string;sessionId:string;student:string;studentId?:string;sessionTitle:string;originalDate:string;originalTime:string;proposedDate:string;proposedTime:string;reason:string;status:'pending'|'approved'|'rejected';reviewNote:string;createdAt:string}
const uiText=(ar:string,en:string)=>readLanguage()==='en'?en:ar
function isValidDateOnly(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const parsed=new Date(value+'T00:00:00.000Z');return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value}
function sessionDateLabel(date:string){if(!isValidDateOnly(date))return uiText('تاريخ غير متاح','Date unavailable');return new Date(date+'T12:00:00Z').toLocaleDateString(readLanguage()==='en'?'en-US':'ar-EG',{day:'numeric',month:'long',timeZone:'UTC'})}

export const weekDays=['الأحد','الإثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
export function isValidZoomUrl(value:string){try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password&&(url.hostname==='zoom.us'||url.hostname.endsWith('.zoom.us'))&&(url.pathname.startsWith('/j/')||url.pathname.startsWith('/my/')||url.pathname.startsWith('/s/'))}catch{return false}}
export function isValidMeetUrl(value:string){try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password&&url.hostname==='meet.google.com'&&/^\/[a-z]{3}-[a-z]{4}-[a-z]{3}\/?$/.test(url.pathname)}catch{return false}}
export function isValidMeetingUrl(value:string,provider?:'zoom'|'meet'){if(provider==='meet')return isValidMeetUrl(value);if(provider==='zoom')return isValidZoomUrl(value);return false}
export function meetingProviderName(provider?:'zoom'|'meet'){return provider==='meet'?'Google Meet':provider==='zoom'?'Zoom':uiText('مزوّد غير محدد','Provider not configured')}
export type MeetingVerificationState={verified:boolean;configured:boolean|null;provider:'zoom'|'meet'|null;joinUrl:string|null;serverNow:string|null};
export function academyDateTimeEpoch(date:string,time:string,timezone?:string){
 if(timezone){try{return Date.parse(academyLocalDateTimeToUtc(date+'T'+time,timezone))}catch{return Number.NaN}}
 const value=new Date(date+'T'+time+':00').getTime();return Number.isFinite(value)?value:Number.NaN;
}
export function sessionStartEpoch(session:SessionRecord){const persisted=Date.parse(session.startsAt||'');return Number.isFinite(persisted)?persisted:academyDateTimeEpoch(session.date,session.time,session.academyTimezone)}
export function sessionEndEpoch(session:SessionRecord){const persisted=Date.parse(session.endsAt||'');if(Number.isFinite(persisted))return persisted;const start=sessionStartEpoch(session);return Number.isFinite(start)?start+Math.max(0,Number(session.duration)||0)*60000:Number.NaN}
export function isUpcomingSessionAt(session:Pick<SessionRecord,'status'>,start:number,end:number,now:number){
 if(session.status!=='planned'&&session.status!=='active')return false;
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return false;
 // Keep a scheduled class visible throughout its booked window, even if the teacher's active status has not reached the student's refreshed snapshot yet.
 return end>now&&(session.status==='planned'||start<=now);
}
export function getUpcomingSessions(sessions:SessionRecord[],now=Date.now()){
 return sessions.filter(session=>isUpcomingSessionAt(session,sessionStartEpoch(session),sessionEndEpoch(session),now))
  .sort((a,b)=>sessionStartEpoch(a)-sessionStartEpoch(b));
}
export function academyTodayKey(timezone?:string){
 if(!timezone)return '';
 try{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const part=(type:string)=>parts.find(item=>item.type===type)?.value||'';const value=part('year')+'-'+part('month')+'-'+part('day');return /^\d{4}-\d{2}-\d{2}$/.test(value)?value:''}catch{return ''}
}
export function dedupePostponementRequests(rows:PostponementRequest[]){
 const seenIds=new Set<string>(),seenPending=new Set<string>();
 return rows.map((row,index)=>({row,index,createdAt:Date.parse(row.createdAt)}))
  .sort((a,b)=>{
   const aValid=Number.isFinite(a.createdAt),bValid=Number.isFinite(b.createdAt);
   if(aValid&&bValid)return b.createdAt-a.createdAt||a.index-b.index;
   if(aValid!==bValid)return aValid?-1:1;
   return a.index-b.index;
  })
  .filter(({row})=>{
   const requestId=typeof row.id==='string'?row.id.trim():'';
   if(requestId&&seenIds.has(requestId))return false;
   if(requestId)seenIds.add(requestId);
   if(row.status!=='pending')return true;
   const sessionId=typeof row.sessionId==='string'?row.sessionId.trim():'';
   const studentId=typeof row.studentId==='string'?row.studentId.trim():'';
   const studentName=typeof row.student==='string'?row.student.trim().toLocaleLowerCase():'';
   const studentKey=studentId||studentName;
   if(!sessionId||!studentKey)return true;
   const key=JSON.stringify([sessionId,studentKey]);
   if(seenPending.has(key))return false;
   seenPending.add(key);
   return true;
  })
  .map(({row})=>row);
}
export function friendlyUiError(error:unknown,fallback:string){
 const message=error instanceof Error?error.message:String(error||'');
 if(/network|fetch|timeout|502|503|504|connection/i.test(message))return uiText('الاتصال بالأكاديمية غير متاح الآن. تحقق من الاتصال ثم أعد المحاولة.','The academy connection is temporarily unavailable. Check your connection and try again.');
 if(/permission|not authorized|row-level|rls/i.test(message))return uiText('هذا الحساب لا يملك صلاحية عرض البيانات المطلوبة. تواصل مع إدارة الأكاديمية.','This account does not have permission to view this information. Contact the academy administrator.');
 return fallback;
}
export function meetingJoinLabel(){return uiText('انضم الآن','Join now')}
export function meetingStateLabel(session:SessionRecord,verification:MeetingVerificationState,isAdmin=false){
 if(session.mode==='in_person')return uiText('حصة حضورية','In-person class');
 const serverNow=Date.parse(verification.serverNow||''),start=sessionStartEpoch(session),end=sessionEndEpoch(session);
 if(verification.configured===false||(verification.configured===null&&!session.meetingUrl))return uiText('بانتظار رابط المعلم','Waiting for the teacher link');
 if(Number.isFinite(serverNow)&&Number.isFinite(start)&&serverNow<start-15*60*1000)return uiText('الرابط يظهر قبل الحصة بـ15 دقيقة','The link appears 15 minutes before class');
 if(Number.isFinite(serverNow)&&Number.isFinite(end)&&serverNow>=end)return uiText('انتهت الحصة','Class ended');
 if(verification.verified&&verification.provider===session.meetingProvider&&Boolean(verification.joinUrl)&&isValidMeetingUrl(verification.joinUrl||'',session.meetingProvider))return isAdmin?uiText('الرابط جاهز للطالب والمعلم','The link is ready for the student and teacher'):uiText('انضم الآن','Join now');
 if(verification.configured===true)return isAdmin?uiText('متابعة حالة الاجتماع','Meeting status for administration'):uiText('بانتظار إتاحة الانضمام','Waiting for the meeting to become available');
 return uiText('جارٍ التحقق من حالة الاجتماع','Checking meeting status');
}
export function canJoinSession(session:SessionRecord,verification:MeetingVerificationState){return (session.mode==='online'||session.mode==='hybrid')&&(session.status==='planned'||session.status==='active')&&verification.verified&&verification.provider===session.meetingProvider&&Boolean(verification.joinUrl)&&isValidMeetingUrl(verification.joinUrl||'',session.meetingProvider)}
export function sessionModeLabel(mode:SessionRecord['mode']){const labels=readLanguage()==='en'?{online:'Online',hybrid:'Hybrid',in_person:'In person'}:{online:'أونلاين',hybrid:'هجين',in_person:'حضوري'};return labels[mode]??labels.in_person}
export function isUnapprovedDemoSessionTitle(title?:string|null){const value=title||'';return /\bDEMO\b/i.test(value)&&/(جلسة عرض|لا تمثل حصة فعلية|حصة تجريبية|demo session|not a real class|practice class|training class)/i.test(value)}
export function safeSessionText(value:unknown,fallback:string){
 const raw=typeof value==='string'?value.trim():'';
 if(!raw)return fallback;
 // Some imported/demo rows accidentally append the database UUID to the visible title.
 // Keep the human title, never expose the implementation identifier in cards or calendars.
 const text=raw.replace(/\s*[—–|·-]\s*[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,'').trim();
 if(!text)return fallback;
 if(readLanguage()!=='en'||!/[\\u0600-\\u06FF]/u.test(text))return text;
 const english:Record<string,string>={
  'حفظ ومراجعة سورة البقرة':'Memorization and review of Surah Al-Baqarah',
  'مراجعة جزء عمّ':'Review of Juz Amma',
  'تصحيح التلاوة وأحكام النون الساكنة':'Quran recitation and Noon Sakinah rules',
  'تسميع سورة الكهف':'Recitation of Surah Al-Kahf',
  'حفظ سورة يس':'Memorization of Surah Ya-Sin',
  'مراجعة سورة الفاتحة وأوائل البقرة':'Review of Al-Fatihah and the beginning of Al-Baqarah',
  'تسميع جزء تبارك':'Recitation of Juz Tabarak',
  'إتقان مخارج الحروف':'Mastering Arabic letter articulation',
  'مراجعة وتثبيت الحفظ':'Review and reinforcement of memorization',
  'يوسف محمد':'Youssef Mohamed','مريم علي':'Mariam Ali','عمر خالد':'Omar Khaled','خالد سمير':'Khaled Samir','سارة محمود':'Sara Mahmoud',
  'الشيخ أحمد عبد الرحمن':'Sheikh Ahmed Abdelrahman','الأستاذة مريم خالد':'Ms. Mariam Khaled','الشيخ حسن علي':'Sheikh Hassan Ali'
 };
 return english[text]||text;
}
export function safeSessionTime(time:unknown,duration:unknown,missingTime:string,missingDuration:string,minuteLabel:string){const safeTime=typeof time==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(time)?formatTime(time):missingTime;const safeDuration=typeof duration==='number'&&Number.isFinite(duration)&&duration>0?duration+' '+minuteLabel:missingDuration;return safeTime+' · '+safeDuration}
export function safeSessionDay(date:unknown,fallback:string){return typeof date==='string'&&isValidDateOnly(date)?sessionDateLabel(date):fallback}


export function canStartSession(session:SessionRecord,now=Date.now()){if(session.status!=='planned')return false;const start=sessionStartEpoch(session);return Number.isFinite(start)&&now>=start-15*60*1000&&now<=sessionEndEpoch(session)}
export function canFinishSession(session:SessionRecord,now=Date.now()){if(session.status!=='active')return false;const start=sessionStartEpoch(session);return Number.isFinite(start)&&now>=start}
export function canMarkAttendance(session:SessionRecord,now=Date.now()){if(session.status!=='active'&&session.status!=='planned')return false;const start=sessionStartEpoch(session),end=sessionEndEpoch(session);return Number.isFinite(start)&&Number.isFinite(end)&&now>=start-15*60*1000&&now<=end}
export function hasScheduleConflict(sessions:SessionRecord[],candidate:{teacher:string;teacherId?:string;students:string[];studentIds?:string[];date:string;time:string;duration:number;academyTimezone?:string},ignoreSessionId?:string){const timezone=candidate.academyTimezone||sessions.find(session=>session.academyTimezone)?.academyTimezone;const start=academyDateTimeEpoch(candidate.date,candidate.time,timezone);if(!Number.isFinite(start)||!Number.isFinite(candidate.duration)||candidate.duration<=0)return true;const end=start+candidate.duration*60000;return sessions.some(existing=>{if(existing.id===ignoreSessionId||existing.status==='cancelled')return false;const existingStart=sessionStartEpoch(existing);if(!Number.isFinite(existingStart))return false;const existingEnd=sessionEndEpoch(existing);const sameTeacher=candidate.teacherId&&existing.teacherId?candidate.teacherId===existing.teacherId:existing.teacher===candidate.teacher;const assignedNames=existing.students?.length?existing.students:[existing.student];const assignedIds=existing.studentIds?.length?existing.studentIds:[existing.studentId].filter((id):id is string=>Boolean(id));const sameStudent=candidate.studentIds?.length&&assignedIds.length?candidate.studentIds.some(id=>assignedIds.includes(id)):candidate.students.some(name=>assignedNames.includes(name));return (sameTeacher||sameStudent)&&start<existingEnd&&existingStart<end})}


