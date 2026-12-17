import { readLanguage } from '../i18n'

// Shared academy domain types and deterministic demo fixtures. No runtime services live here.
export type Role = 'student' | 'teacher' | 'admin'

export type User = { id:string; authUserId?:string; name:string; username?:string; role:Role; email:string; title:string }
export const demoUsers: User[] = [
  {id:'s1',name:'يوسف محمد',username:'youssef',role:'student',email:'youssef@ward.demo',title:'طالب — المستوى الأول'},
  {id:'t1',name:'الشيخ أحمد عبد الرحمن',username:'ahmed',role:'teacher',email:'ahmed@ward.demo',title:'معلّم القرآن الكريم'},
  {id:'a1',name:'مدير الأكاديمية',username:'admin',role:'admin',email:'admin@ward.demo',title:'إدارة وِرد أكاديمي'}
]

export const defaultAvatars:Record<string,string>={'youssef@ward.demo':'/avatars/youssef.webp','يوسف محمد':'/avatars/youssef.webp','ahmed@ward.demo':'/avatars/ahmed.webp','الشيخ أحمد عبد الرحمن':'/avatars/ahmed.webp','admin@ward.demo':'/avatars/admin.webp','مدير الأكاديمية':'/avatars/admin.webp','maryam@ward.demo':'/avatars/maryam.webp','مريم علي':'/avatars/maryam.webp','omar@ward.demo':'/avatars/omar.webp','عمر خالد':'/avatars/omar.webp','sara@ward.demo':'/avatars/sara.webp','سارة محمود':'/avatars/sara.webp','khaled@ward.demo':'/avatars/khaled.webp','خالد سمير':'/avatars/khaled.webp','mariam.teacher@ward.demo':'/avatars/mariam-teacher.webp','الأستاذة مريم خالد':'/avatars/mariam-teacher.webp','hassan@ward.demo':'/avatars/hassan.webp','الشيخ حسن علي':'/avatars/hassan.webp'}
export function defaultAvatarFor(key:string){if(defaultAvatars[key])return defaultAvatars[key];let h=0;for(const c of key)h=(h*31+c.charCodeAt(0))%90;return ['/avatars/youssef.webp','/avatars/maryam.webp','/avatars/omar.webp','/avatars/sara.webp','/avatars/khaled.webp'][h%5]}
export const roleNames:Record<Role,string> = {student:'الطالب',teacher:'المعلم',admin:'الأدمن'}
export const roleNamesEn:Record<Role,string> = {student:'Student',teacher:'Teacher',admin:'Admin'}

export const roleHomes:Record<Role,string> = {student:'/student',teacher:'/teacher',admin:'/admin'}

export type SessionRecord = {id:string;syncSessionIds?:Record<string,string>;title:string;student:string;studentId?:string;students?:string[];studentIds?:string[];teacher:string;teacherId?:string;groupId?:string;groupName?:string;date:string;time:string;startsAt?:string;endsAt?:string;duration:number;academyTimezone?:string;mode:'online'|'in_person'|'hybrid';meetingUrl:string;meetingProvider?:'zoom'|'meet';status:'planned'|'active'|'completed'|'cancelled'};
export type AcademyGroup = {id:string;name:string;teacher:string;teacherId?:string;students:string[];studentIds?:string[];capacity?:number;mode:'online'|'in_person'|'hybrid';days:string[];time:string;duration:number;meetingUrl:string;meetingProvider?:'zoom'|'meet';status:'active'|'paused'};

export type TeacherAssessment = {id:string;student:string;studentId?:string;teacher:string;teacherId?:string;sessionId?:string;sessionTitle:string;score:string;memorization:number;tajweed:number;fluency:number;focus:number;note:string;homework:string;date:string};
export type TeacherReview = {id:string;student:string;studentId?:string;teacher:string;teacherId?:string;sessionId:string;sessionTitle:string;rating:number;comment:string;date:string;isVisible?:boolean};
export type PostponementRequest = {id:string;sessionId:string;student:string;studentId?:string;sessionTitle:string;originalDate:string;originalTime:string;proposedDate:string;proposedTime:string;reason:string;status:'pending'|'approved'|'rejected';reviewNote:string;createdAt:string};
export type WirdEntry = {id:string;student:string;studentId?:string;sessionId?:string;d:string;s:string;r:string;v:string;n:string;h:string};
export type AttendanceRecord = {id:string;sessionId:string;student:string;studentId?:string;status:'present'|'absent'|'late'|'excused';markedAt:string};
export type AcademyNotification = {id:string;recipientId:string;title:string;body:string;createdAt:string;readBy:string[];href?:string};
export type AcademyInvoice = {id:string;student:string;studentId?:string;amount:number;currency?:string;dueDate:string;status:'unpaid'|'pending'|'paid'|'partially_paid';method:string;reference:string;createdAt:string};
export type AcademyCertificate = {id:string;student:string;studentId?:string;title:string;issuedAt:string;code:string};
export type AcademyPerson = {id:string;authUserId?:string;name:string;username?:string;role:'طالب'|'معلم';email:string;phone?:string;active?:boolean};
export function academyRoleLabel(role:AcademyPerson['role']){return readLanguage()==='en'?(role==='طالب'?'Student':'Teacher'):role}
export function uniquePersonId(name:string,role:AcademyPerson['role'],people:AcademyPerson[]){const matches=people.filter(person=>person.name===name&&person.role===role);return matches.length===1?matches[0].id:undefined}
export function personReferenceMatches(name:string,id:string|undefined,targetId:string,role:AcademyPerson['role'],people:AcademyPerson[]){if(id)return id===targetId;return uniquePersonId(name,role,people)===targetId}
export function sessionStudentPeople(session:SessionRecord,people:AcademyPerson[]){const names=session.students?.length?session.students:[session.student];return names.map((name,index)=>{const id=session.studentIds?.[index]||(names.length===1?session.studentId:undefined)||uniquePersonId(name,'طالب',people);return id?people.find(person=>person.id===id):undefined}).filter((person):person is AcademyPerson=>Boolean(person))}
export const initialPeople:AcademyPerson[]=[{id:'s1',name:'يوسف محمد',username:'youssef',role:'طالب',email:'youssef@ward.demo'},{id:'s2',name:'مريم علي',username:'maryam',role:'طالب',email:'maryam@ward.demo'},{id:'s3',name:'عمر خالد',username:'omar',role:'طالب',email:'omar@ward.demo'},{id:'t1',name:'الشيخ أحمد عبد الرحمن',username:'ahmed',role:'معلم',email:'ahmed@ward.demo'},{id:'t2',name:'الأستاذة مريم خالد',username:'mariam_teacher',role:'معلم',email:'mariam.teacher@ward.demo'},{id:'s4',name:'سارة محمود',username:'sara',role:'طالب',email:'sara@ward.demo'},{id:'s5',name:'خالد سمير',username:'khaled',role:'طالب',email:'khaled@ward.demo'},{id:'t3',name:'الشيخ حسن علي',username:'hassan',role:'معلم',email:'hassan@ward.demo'}];
export function loadInitialChatThreads():Record<string,string[]>{
 try{
  const saved=localStorage.getItem('ward-chat-threads-v1')
  if(saved){const parsed=JSON.parse(saved);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))return parsed as Record<string,string[]>}
  const legacy=JSON.parse(localStorage.getItem('ward-chat-v1')||'null')
  return {s1:Array.isArray(legacy)?legacy:['السلام عليكم، هل يمكن توضيح واجب المراجعة؟','وعليكم السلام، راجع الآيات المحددة مع التركيز على أحكام المد.']}
 }catch{return {s1:['السلام عليكم، هل يمكن توضيح واجب المراجعة؟','وعليكم السلام، راجع الآيات المحددة مع التركيز على أحكام المد.']}}
}

export const initialGroups:AcademyGroup[]=[
 {id:'group-noor',name:'حلقة النور',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',students:['يوسف محمد','عمر خالد','خالد سمير'],studentIds:['s1','s3','s5'],mode:'online',days:['الإثنين','الأربعاء'],time:'19:00',duration:60,meetingUrl:'',status:'active'},
 {id:'group-furqan',name:'حلقة الفرقان',teacher:'الأستاذة مريم خالد',teacherId:'t2',students:['مريم علي','سارة محمود'],studentIds:['s2','s4'],mode:'online',days:['الثلاثاء','الخميس'],time:'17:30',duration:30,meetingUrl:'',status:'active'},
 {id:'group-itqan',name:'حلقة الإتقان',teacher:'الشيخ حسن علي',teacherId:'t3',students:['يوسف محمد','سارة محمود','مريم علي'],studentIds:['s1','s4','s2'],mode:'in_person',days:['الأحد','الثلاثاء'],time:'16:00',duration:60,meetingUrl:'',status:'active'}
];
export const seedDate=(offset:number)=>{const date=new Date();date.setHours(12,0,0,0);date.setDate(date.getDate()+offset);return date.toISOString().slice(0,10)};
export const initialSessions:SessionRecord[]=[
 {id:'session-001',title:'حفظ ومراجعة سورة البقرة',student:'يوسف محمد',studentId:'s1',students:['يوسف محمد','عمر خالد','خالد سمير'],studentIds:['s1','s3','s5'],teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(1),time:'19:00',duration:60,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',status:'planned'},
 {id:'session-002',title:'مراجعة جزء عمّ',student:'مريم علي',studentId:'s2',students:['مريم علي','سارة محمود'],studentIds:['s2','s4'],teacher:'الأستاذة مريم خالد',teacherId:'t2',groupId:'group-furqan',groupName:'حلقة الفرقان',date:seedDate(1),time:'17:30',duration:30,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',status:'planned'},
 {id:'session-003',title:'تصحيح التلاوة وأحكام النون الساكنة',student:'يوسف محمد',studentId:'s1',students:['يوسف محمد','سارة محمود','مريم علي'],studentIds:['s1','s4','s2'],teacher:'الشيخ حسن علي',teacherId:'t3',groupId:'group-itqan',groupName:'حلقة الإتقان',date:seedDate(1),time:'16:00',duration:60,academyTimezone:'Africa/Cairo',mode:'in_person',meetingUrl:'',status:'planned'},
 {id:'session-004',title:'تسميع سورة الكهف',student:'عمر خالد',studentId:'s3',students:['يوسف محمد','عمر خالد','خالد سمير'],studentIds:['s1','s3','s5'],teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(2),time:'19:00',duration:60,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',status:'planned'},
 {id:'session-005',title:'حفظ سورة يس',student:'سارة محمود',studentId:'s4',students:['مريم علي','سارة محمود'],studentIds:['s2','s4'],teacher:'الأستاذة مريم خالد',teacherId:'t2',groupId:'group-furqan',groupName:'حلقة الفرقان',date:seedDate(3),time:'17:30',duration:30,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',status:'planned'},
 {id:'session-006',title:'مراجعة سورة الفاتحة وأوائل البقرة',student:'يوسف محمد',studentId:'s1',students:['يوسف محمد','عمر خالد'],studentIds:['s1','s3'],teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(-2),time:'19:00',duration:45,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',status:'completed'},
 {id:'session-007',title:'تسميع جزء تبارك',student:'مريم علي',studentId:'s2',students:['مريم علي','سارة محمود'],studentIds:['s2','s4'],teacher:'الأستاذة مريم خالد',teacherId:'t2',groupId:'group-furqan',groupName:'حلقة الفرقان',date:seedDate(-3),time:'17:30',duration:30,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',status:'completed'},
 {id:'session-008',title:'إتقان مخارج الحروف',student:'خالد سمير',studentId:'s5',students:['يوسف محمد','عمر خالد','خالد سمير'],studentIds:['s1','s3','s5'],teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(4),time:'19:00',duration:60,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',status:'planned'},
 {id:'session-009',title:'مراجعة وتثبيت الحفظ',student:'سارة محمود',studentId:'s4',students:['يوسف محمد','سارة محمود','مريم علي'],studentIds:['s1','s4','s2'],teacher:'الشيخ حسن علي',teacherId:'t3',groupId:'group-itqan',groupName:'حلقة الإتقان',date:seedDate(6),time:'16:00',duration:60,academyTimezone:'Africa/Cairo',mode:'in_person',meetingUrl:'',status:'planned'}
];
export const seedTimestamp=(offset:number,time='19:05')=>new Date(seedDate(offset)+'T'+time+':00+02:00').toISOString();
export const initialAttendance:AttendanceRecord[]=[
 {id:'att-001',sessionId:'session-006',student:'يوسف محمد',studentId:'s1',status:'present',markedAt:seedTimestamp(-2)},
 {id:'att-002',sessionId:'session-006',student:'عمر خالد',studentId:'s3',status:'present',markedAt:seedTimestamp(-2)},
 {id:'att-003',sessionId:'session-007',student:'مريم علي',studentId:'s2',status:'present',markedAt:seedTimestamp(-3,'17:35')},
 {id:'att-004',sessionId:'session-007',student:'سارة محمود',studentId:'s4',status:'late',markedAt:seedTimestamp(-3,'17:40')}
];
export const initialAssessments:TeacherAssessment[]=[
 {id:'assessment-001',student:'يوسف محمد',studentId:'s1',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',sessionId:'session-006',sessionTitle:'مراجعة سورة الفاتحة وأوائل البقرة',score:'ممتاز',memorization:5,tajweed:4,fluency:5,focus:5,note:'حفظ متقن مع ملاحظة بسيطة في أحكام المد.',homework:'مراجعة الآيات 1–5 من سورة البقرة.',date:seedDate(-2)},
 {id:'assessment-002',student:'مريم علي',studentId:'s2',teacher:'الأستاذة مريم خالد',teacherId:'t2',sessionId:'session-007',sessionTitle:'تسميع جزء تبارك',score:'جيد جدًا',memorization:4,tajweed:5,fluency:4,focus:5,note:'تحسن واضح في مخارج الحروف والوقف.',homework:'مراجعة سورة الملك.',date:seedDate(-3)}
];
export const initialTeacherReviews:TeacherReview[]=[
 {id:'review-001',student:'يوسف محمد',studentId:'s1',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',sessionId:'session-006',sessionTitle:'مراجعة سورة الفاتحة وأوائل البقرة',rating:5,comment:'شرح واضح ومتابعة ممتازة.',date:seedDate(-2)},
 {id:'review-002',student:'مريم علي',studentId:'s2',teacher:'الأستاذة مريم خالد',teacherId:'t2',sessionId:'session-007',sessionTitle:'تسميع جزء تبارك',rating:5,comment:'حصة مفيدة وتشجيع مستمر.',date:seedDate(-3)}
];
export const initialWirdEntries:WirdEntry[]=[
 {id:'wird-demo-1',student:'يوسف محمد',studentId:'s1',sessionId:'session-006',d:seedDate(-2),s:'سورة البقرة',r:'الآيات 1 – 5',v:'ممتاز',n:'أداء ثابت مع مراجعة المدود في الآية الرابعة.',h:'مراجعة الآيات 1 – 5.'},
 {id:'wird-demo-2',student:'يوسف محمد',studentId:'s1',sessionId:'session-006',d:seedDate(-4),s:'سورة البقرة',r:'الآيات 6 – 10',v:'جيد جدًا',n:'تحسن ملحوظ في ضبط أواخر الآيات.',h:'تثبيت الآيات بالتكرار.'},
 {id:'wird-demo-3',student:'يوسف محمد',studentId:'s1',sessionId:'session-006',d:seedDate(-6),s:'سورة الفاتحة',r:'السورة كاملة',v:'ممتاز',n:'تم تحسين مخارج الحروف والوقف.',h:'الاستمرار على المراجعة اليومية.'}
];
export type ChatSenderRole='student'|'teacher'|'unknown';
export function decodeChatMessage(raw:string){
 const current=raw.match(/^\[\[chat:v2\|(student|teacher)\|([^|]+)\|(read|unread)\|([^\]]+)\]\](.*)$/s);
 if(current){try{return {role:current[1] as ChatSenderRole,sender:decodeURIComponent(current[2]),read:current[3]==='read',id:current[4],text:current[5]}}catch{return {role:'unknown' as ChatSenderRole,sender:'مرسل غير محدد',read:false,id:'',text:raw}}}
 const legacy=raw.match(/^\[\[chat:v1\|(student|teacher)\|([^\]]+)\]\](.*)$/s);
 if(!legacy)return {role:'unknown' as ChatSenderRole,sender:'مرسل سابق غير محدد',read:false,id:'',text:raw};
 try{return {role:legacy[1] as ChatSenderRole,sender:decodeURIComponent(legacy[2]),read:false,id:'',text:legacy[3]}}catch{return {role:'unknown' as ChatSenderRole,sender:'مرسل غير محدد',read:false,id:'',text:raw}}
}
