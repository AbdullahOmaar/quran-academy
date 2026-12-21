import { readLanguage } from '../i18n'

// Shared academy domain types and deterministic demo fixtures. No runtime services live here.
export type Role = 'student' | 'teacher' | 'admin'

export type User = { id:string; authUserId?:string; name:string; username?:string; role:Role; email:string; title:string }
export const demoUsers: User[] = [
{id:'s1',name:'يوسف محمد',username:'youssef.m',role:'student',email:'youssef@ward.demo',title:'طالب — حفظ ومراجعة'},
{id:'s2',name:'مريم علي',username:'maryam.a',role:'student',email:'maryam@ward.demo',title:'طالبة — حفظ ومراجعة'},
{id:'s3',name:'عمر خالد',username:'omar.k',role:'student',email:'omar@ward.demo',title:'طالب — حفظ ومراجعة'},
{id:'s4',name:'سارة محمود',username:'sara.m',role:'student',email:'sara@ward.demo',title:'طالبة — حفظ ومراجعة'},
{id:'s5',name:'خالد سمير',username:'khaled.s',role:'student',email:'khaled@ward.demo',title:'طالب — حفظ ومراجعة'},
{id:'s6',name:'ليلى أحمد',username:'layla.a',role:'student',email:'layla@ward.demo',title:'طالبة — حفظ ومراجعة'},
{id:'t1',name:'الشيخ أحمد عبد الرحمن',username:'ahmed.hafs',role:'teacher',email:'ahmed@ward.demo',title:'معلّم حفص وأحكام التجويد'},
{id:'t2',name:'الأستاذة نورهان محمود',username:'nour.bayan',role:'teacher',email:'nour@ward.demo',title:'معلمة نور البيان والعربية لغير الناطقين بها'},
{id:'a1',name:'مدير الأكاديمية',username:'wird.admin',role:'admin',email:'admin@ward.demo',title:'إدارة وِرد أكاديمي'}
]

export const defaultAvatars:Record<string,string>={
'youssef@ward.demo':'/avatars/youssef.webp','يوسف محمد':'/avatars/youssef.webp','maryam@ward.demo':'/avatars/maryam.webp','مريم علي':'/avatars/maryam.webp','omar@ward.demo':'/avatars/omar.webp','عمر خالد':'/avatars/omar.webp','sara@ward.demo':'/avatars/sara.webp','سارة محمود':'/avatars/sara.webp','khaled@ward.demo':'/avatars/khaled.webp','خالد سمير':'/avatars/khaled.webp','layla@ward.demo':'/avatars/maryam.webp','ليلى أحمد':'/avatars/maryam.webp','ahmed@ward.demo':'/avatars/ahmed.webp','الشيخ أحمد عبد الرحمن':'/avatars/ahmed.webp','nour@ward.demo':'/avatars/mariam-teacher.webp','الأستاذة نورهان محمود':'/avatars/mariam-teacher.webp','admin@ward.demo':'/avatars/admin.webp','مدير الأكاديمية':'/avatars/admin.webp'
}
export function defaultAvatarFor(key:string){if(defaultAvatars[key])return defaultAvatars[key];let h=0;for(const c of key)h=(h*31+c.charCodeAt(0))%90;return ['/avatars/youssef.webp','/avatars/maryam.webp','/avatars/omar.webp','/avatars/sara.webp','/avatars/khaled.webp'][h%5]}
export const roleNames:Record<Role,string> = {student:'الطالب',teacher:'المعلم',admin:'الأدمن'}
export const roleNamesEn:Record<Role,string> = {student:'Student',teacher:'Teacher',admin:'Admin'}

export const roleHomes:Record<Role,string> = {student:'/student',teacher:'/teacher',admin:'/admin'}
export const seedDate=(offset:number)=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const value=(type:string)=>parts.find(part=>part.type===type)?.value||'01';return new Date(Date.UTC(Number(value('year')),Number(value('month'))-1,Number(value('day'))+offset,12)).toISOString().slice(0,10)}
export const seedTimestamp=(offset:number,time='19:05')=>new Date(seedDate(offset)+'T'+time+':00+02:00').toISOString();

export type SessionRecord = {id:string;syncSessionIds?:Record<string,string>;title:string;student:string;studentId?:string;students?:string[];studentIds?:string[];teacher:string;teacherId?:string;groupId?:string;groupName?:string;date:string;time:string;startsAt?:string;endsAt?:string;duration:number;academyTimezone?:string;mode:'online'|'in_person'|'hybrid';meetingUrl:string;meetingProvider?:'zoom'|'meet';status:'planned'|'active'|'completed'|'cancelled'};
export type AcademyGroup = {id:string;name:string;teacher:string;teacherId?:string;students:string[];studentIds?:string[];capacity?:number;mode:'online'|'in_person'|'hybrid';days:string[];time:string;duration:number;meetingUrl:string;meetingProvider?:'zoom'|'meet';status:'active'|'paused'};

export type TeacherAssessment = {id:string;student:string;studentId?:string;teacher:string;teacherId?:string;sessionId?:string;sessionTitle?:string;score:string;memorization:number;tajweed:number;fluency:number;focus:number;note:string;homework:string;date:string};
export type TeacherReview = {id:string;student:string;studentId?:string;teacher:string;teacherId?:string;sessionId:string;sessionTitle:string;rating:number;comment:string;date:string;isVisible?:boolean};
export type PostponementRequest = {id:string;sessionId:string;student:string;studentId?:string;sessionTitle:string;originalDate:string;originalTime:string;proposedDate:string;proposedTime:string;reason:string;status:'pending'|'approved'|'rejected';reviewNote:string;createdAt:string};
export type WirdEntry = {id:string;student:string;studentId?:string;sessionId?:string;d:string;s:string;r:string;v:string;n:string;h:string;a?:'pending'|'approved'|'rejected'};
export type AttendanceRecord = {id:string;sessionId:string;student:string;studentId?:string;status:'present'|'absent'|'late'|'excused';markedAt:string};
export type AcademyNotification = {id:string;recipientId:string;title:string;body:string;createdAt:string;readBy:string[];href?:string};
export type AcademyInvoice = {id:string;student:string;studentId?:string;amount:number;currency?:string;dueDate:string;status:'unpaid'|'pending'|'paid'|'partially_paid';method:string;reference:string;createdAt:string};
export type AcademyCertificate = {id:string;student:string;studentId?:string;title:string;issuedAt:string;code:string};
export type AcademyPerson = {id:string;authUserId?:string;name:string;username?:string;role:'طالب'|'معلم';email:string;phone?:string;active?:boolean};
export function academyRoleLabel(role:AcademyPerson['role']){return readLanguage()==='en'?(role==='طالب'?'Student':'Teacher'):role}
export function uniquePersonId(name:string,role:AcademyPerson['role'],people:AcademyPerson[]){const matches=people.filter(person=>person.name===name&&person.role===role);return matches.length===1?matches[0].id:undefined}
export function personReferenceMatches(name:string,id:string|undefined,targetId:string,role:AcademyPerson['role'],people:AcademyPerson[]){if(id)return id===targetId||people.some(person=>person.id===id&&person.role===role&&person.authUserId===targetId);const matches=people.filter(person=>person.name===name&&person.role===role);return matches.length===1&&(matches[0].id===targetId||matches[0].authUserId===targetId)}
export function sessionStudentPeople(session:SessionRecord,people:AcademyPerson[]){const names=session.students?.length?session.students:[session.student];return names.map((name,index)=>{const id=session.studentIds?.[index]||(names.length===1?session.studentId:undefined)||uniquePersonId(name,'طالب',people);return id?people.find(person=>person.id===id):undefined}).filter((person):person is AcademyPerson=>Boolean(person))}
export type ChatSenderRole='student'|'teacher'|'unknown';
export function decodeChatMessage(raw:string){
 const current=raw.match(/^\[\[chat:v2\|(student|teacher)\|([^|]+)\|(read|unread)\|([^\]]+)\]\](.*)$/s);
 if(current){try{return {role:current[1] as ChatSenderRole,sender:decodeURIComponent(current[2]),read:current[3]==='read',id:current[4],text:current[5]}}catch{return {role:'unknown' as ChatSenderRole,sender:'مرسل غير محدد',read:false,id:'',text:raw}}}
 const legacy=raw.match(/^\[\[chat:v1\|(student|teacher)\|([^\]]+)\]\](.*)$/s);
 if(!legacy)return {role:'unknown' as ChatSenderRole,sender:'مرسل سابق غير محدد',read:false,id:'',text:raw};
 try{return {role:legacy[1] as ChatSenderRole,sender:decodeURIComponent(legacy[2]),read:false,id:'',text:legacy[3]}}catch{return {role:'unknown' as ChatSenderRole,sender:'مرسل غير محدد',read:false,id:'',text:raw}}
}
