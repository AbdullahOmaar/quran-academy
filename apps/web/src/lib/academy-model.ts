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

export type SessionRecord = {id:string;syncSessionIds?:Record<string,string>;title:string;student:string;studentId?:string;students?:string[];studentIds?:string[];teacher:string;teacherId?:string;groupId?:string;groupName?:string;date:string;time:string;startsAt?:string;endsAt?:string;duration:number;academyTimezone?:string;mode:'online'|'in_person'|'hybrid';meetingUrl:string;meetingProvider?:'zoom'|'meet';status:'planned'|'active'|'completed'|'cancelled'};
export type AcademyGroup = {id:string;name:string;teacher:string;teacherId?:string;students:string[];studentIds?:string[];capacity?:number;mode:'online'|'in_person'|'hybrid';days:string[];time:string;duration:number;meetingUrl:string;meetingProvider?:'zoom'|'meet';status:'active'|'paused'};

export type TeacherAssessment = {id:string;student:string;studentId?:string;teacher:string;teacherId?:string;sessionId?:string;sessionTitle?:string;score:string;memorization:number;tajweed:number;fluency:number;focus:number;note:string;homework:string;date:string};
export type TeacherReview = {id:string;student:string;studentId?:string;teacher:string;teacherId?:string;sessionId:string;sessionTitle:string;rating:number;comment:string;date:string;isVisible?:boolean};
export type PostponementRequest = {id:string;sessionId:string;student:string;studentId?:string;sessionTitle:string;originalDate:string;originalTime:string;proposedDate:string;proposedTime:string;reason:string;status:'pending'|'approved'|'rejected';reviewNote:string;createdAt:string};
export type WirdEntry = {id:string;student:string;studentId?:string;sessionId?:string;d:string;s:string;r:string;v:string;n:string;h:string;approvalStatus?:'pending'|'approved'|'rejected'};
export type AttendanceRecord = {id:string;sessionId:string;student:string;studentId?:string;status:'present'|'absent'|'late'|'excused';markedAt:string};
export type AcademyNotification = {id:string;recipientId:string;title:string;body:string;createdAt:string;readBy:string[];href?:string};
export type AcademyInvoice = {id:string;student:string;studentId?:string;amount:number;currency?:string;dueDate:string;status:'unpaid'|'pending'|'paid'|'partially_paid';method:string;reference:string;createdAt:string};
export type AcademyCertificate = {id:string;student:string;studentId?:string;title:string;issuedAt:string;code:string};
export type AcademyPerson = {id:string;authUserId?:string;name:string;username?:string;role:'طالب'|'معلم';email:string;phone?:string;active?:boolean};
export function academyRoleLabel(role:AcademyPerson['role']){return readLanguage()==='en'?(role==='طالب'?'Student':'Teacher'):role}
export function uniquePersonId(name:string,role:AcademyPerson['role'],people:AcademyPerson[]){const matches=people.filter(person=>person.name===name&&person.role===role);return matches.length===1?matches[0].id:undefined}
export function personReferenceMatches(name:string,id:string|undefined,targetId:string,role:AcademyPerson['role'],people:AcademyPerson[]){if(id)return id===targetId||people.some(person=>person.id===id&&person.role===role&&person.authUserId===targetId);const matches=people.filter(person=>person.name===name&&person.role===role);return matches.length===1&&(matches[0].id===targetId||matches[0].authUserId===targetId)}
export function sessionStudentPeople(session:SessionRecord,people:AcademyPerson[]){const names=session.students?.length?session.students:[session.student];return names.map((name,index)=>{const id=session.studentIds?.[index]||(names.length===1?session.studentId:undefined)||uniquePersonId(name,'طالب',people);return id?people.find(person=>person.id===id):undefined}).filter((person):person is AcademyPerson=>Boolean(person))}
export const initialPeople:AcademyPerson[]=[
{id:'s1',name:'يوسف محمد',username:'youssef.m',role:'طالب',email:'youssef@ward.demo'},
{id:'s2',name:'مريم علي',username:'maryam.a',role:'طالب',email:'maryam@ward.demo'},
{id:'s3',name:'عمر خالد',username:'omar.k',role:'طالب',email:'omar@ward.demo'},
{id:'s4',name:'سارة محمود',username:'sara.m',role:'طالب',email:'sara@ward.demo'},
{id:'s5',name:'خالد سمير',username:'khaled.s',role:'طالب',email:'khaled@ward.demo'},
{id:'s6',name:'ليلى أحمد',username:'layla.a',role:'طالب',email:'layla@ward.demo'},
{id:'t1',name:'الشيخ أحمد عبد الرحمن',username:'ahmed.hafs',role:'معلم',email:'ahmed@ward.demo'},
{id:'t2',name:'الأستاذة نورهان محمود',username:'nour.bayan',role:'معلم',email:'nour@ward.demo'}
];
export function loadInitialChatThreads():Record<string,string[]>{
 const messages:Record<string,string[]>={s1:['السلام عليكم، راجعت الآيات المحددة. هل أركز على المد أم الوقف؟','وعليكم السلام، راجع المدود أولًا ثم طبّق مواضع الوقف.'],s2:['أرسلت تسميع سورة الملك.','وصل التسميع، بارك الله فيك. انتبهي للغنة في الموضعين المحددين.'],s3:['هل يمكن تأكيد موعد حلقة اليوم؟','الموعد ثابت، وسيظهر رابط اللقاء عندما يصبح متاحًا قبل البداية.'],s4:['أكملت واجب نور البيان.','أحسنتِ، تابعي قراءة الكلمات بالحركات القصيرة.'],s5:['سأراجع الجزء المقرر قبل الحصة.','ممتاز، ابدأ بمراجعة المواضع التي أخطأت فيها الأسبوع الماضي.'],s6:['هل أرسل تسجيل القراءة هنا؟','نعم، أرسليه في المحادثة وسأراجعه قبل الحصة القادمة.']};
 try{const saved=localStorage.getItem('ward-chat-threads-v2');if(saved){const parsed=JSON.parse(saved);if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))return {...messages,...parsed}}}catch{}return messages;
}

export const initialGroups:AcademyGroup[]=[
{id:'group-noor',name:'حلقة النور',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',students:['يوسف محمد','عمر خالد','خالد سمير'],studentIds:['s1','s3','s5'],mode:'online',days:['الأحد','الثلاثاء','الخميس'],time:'17:00',duration:60,meetingUrl:'',meetingProvider:'meet',status:'active'},
{id:'group-bayan',name:'مسار نور البيان',teacher:'الأستاذة نورهان محمود',teacherId:'t2',students:['مريم علي','سارة محمود','ليلى أحمد'],studentIds:['s2','s4','s6'],mode:'online',days:['الإثنين','الأربعاء','السبت'],time:'20:00',duration:60,meetingUrl:'',meetingProvider:'zoom',status:'active'}
];
const cairoDateParts=()=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Africa/Cairo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());const value=(type:string)=>parts.find(part=>part.type===type)?.value||'01';return {year:Number(value('year')),month:Number(value('month')),day:Number(value('day'))}}
export const seedDate=(offset:number)=>{const p=cairoDateParts();return new Date(Date.UTC(p.year,p.month-1,p.day+offset,12)).toISOString().slice(0,10)};
export const initialSessions:SessionRecord[]=[
{id:'session-today-done',title:'مراجعة سورة البقرة وإتقان المدود',student:'يوسف محمد',studentId:'s1',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(0),time:'09:00',duration:45,academyTimezone:'Africa/Cairo',mode:'in_person',meetingUrl:'',status:'completed'},
{id:'session-today-near',title:'تسميع ومراجعة الورد اليومي',student:'عمر خالد',studentId:'s3',students:['يوسف محمد','عمر خالد','خالد سمير'],studentIds:['s1','s3','s5'],teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(0),time:'23:59',duration:60,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',meetingProvider:'meet',status:'planned'},
{id:'session-today-evening',title:'نور البيان وتأسيس القراءة',student:'مريم علي',studentId:'s2',students:['مريم علي','سارة محمود','ليلى أحمد'],studentIds:['s2','s4','s6'],teacher:'الأستاذة نورهان محمود',teacherId:'t2',groupId:'group-bayan',groupName:'مسار نور البيان',date:seedDate(0),time:'23:59',duration:60,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',meetingProvider:'zoom',status:'planned'},
{id:'session-tomorrow-am',title:'حفظ سورة آل عمران',student:'يوسف محمد',studentId:'s1',students:['يوسف محمد','عمر خالد','خالد سمير'],studentIds:['s1','s3','s5'],teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(1),time:'10:00',duration:60,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',meetingProvider:'meet',status:'planned'},
{id:'session-tomorrow-pm',title:'مراجعة الحروف والكلمات',student:'سارة محمود',studentId:'s4',students:['مريم علي','سارة محمود','ليلى أحمد'],studentIds:['s2','s4','s6'],teacher:'الأستاذة نورهان محمود',teacherId:'t2',groupId:'group-bayan',groupName:'مسار نور البيان',date:seedDate(1),time:'18:00',duration:60,academyTimezone:'Africa/Cairo',mode:'online',meetingUrl:'',meetingProvider:'zoom',status:'planned'},
{id:'session-lastweek-1',title:'تسميع سورة الفاتحة وأوائل البقرة',student:'يوسف محمد',studentId:'s1',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(-7),time:'17:00',duration:60,academyTimezone:'Africa/Cairo',mode:'in_person',meetingUrl:'',status:'completed'},
{id:'session-lastweek-2',title:'تسميع جزء عمّ',student:'مريم علي',studentId:'s2',teacher:'الأستاذة نورهان محمود',teacherId:'t2',groupId:'group-bayan',groupName:'مسار نور البيان',date:seedDate(-6),time:'20:00',duration:60,academyTimezone:'Africa/Cairo',mode:'in_person',meetingUrl:'',status:'completed'},
{id:'session-lastweek-3',title:'مراجعة سورة الملك',student:'عمر خالد',studentId:'s3',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',groupId:'group-noor',groupName:'حلقة النور',date:seedDate(-5),time:'17:00',duration:60,academyTimezone:'Africa/Cairo',mode:'in_person',meetingUrl:'',status:'completed'},
{id:'session-lastweek-4',title:'تأسيس القراءة — الحروف المتشابهة',student:'ليلى أحمد',studentId:'s6',teacher:'الأستاذة نورهان محمود',teacherId:'t2',groupId:'group-bayan',groupName:'مسار نور البيان',date:seedDate(-4),time:'20:00',duration:60,academyTimezone:'Africa/Cairo',mode:'in_person',meetingUrl:'',status:'completed'}
];
export const seedTimestamp=(offset:number,time='19:05')=>new Date(seedDate(offset)+'T'+time+':00+02:00').toISOString();
export const initialAttendance:AttendanceRecord[]=[
{id:'att-today-1',sessionId:'session-today-done',student:'يوسف محمد',studentId:'s1',status:'present',markedAt:seedTimestamp(0,'10:00')},
{id:'att-week-1a',sessionId:'session-lastweek-1',student:'يوسف محمد',studentId:'s1',status:'present',markedAt:seedTimestamp(-7,'18:00')},
{id:'att-week-2a',sessionId:'session-lastweek-2',student:'مريم علي',studentId:'s2',status:'present',markedAt:seedTimestamp(-6,'21:00')},
{id:'att-week-3a',sessionId:'session-lastweek-3',student:'عمر خالد',studentId:'s3',status:'present',markedAt:seedTimestamp(-5,'18:00')},
{id:'att-week-4a',sessionId:'session-lastweek-4',student:'ليلى أحمد',studentId:'s6',status:'present',markedAt:seedTimestamp(-4,'21:00')}
];
export const initialAssessments:TeacherAssessment[]=[
{id:'assessment-today-1',student:'يوسف محمد',studentId:'s1',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',sessionId:'session-today-done',sessionTitle:'مراجعة سورة البقرة وإتقان المدود',score:'ممتاز',memorization:5,tajweed:4,fluency:5,focus:5,note:'أداء متقن وتسلسل جيد. يحتاج إلى تثبيت مقدار المد في موضعين.',homework:'مراجعة الآيات ١–٥ مع تسجيل موضعي المد.',date:seedDate(0)},
{id:'assessment-week-1',student:'يوسف محمد',studentId:'s1',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',sessionId:'session-lastweek-1',sessionTitle:'تسميع سورة الفاتحة وأوائل البقرة',score:'ممتاز',memorization:5,tajweed:4,fluency:5,focus:5,note:'حفظ ثابت، مع تنبيه على الغنة في موضع واحد.',homework:'تكرار الآيات ١–٥ ثلاث مرات.',date:seedDate(-7)},
{id:'assessment-week-2',student:'مريم علي',studentId:'s2',teacher:'الأستاذة نورهان محمود',teacherId:'t2',sessionId:'session-lastweek-2',sessionTitle:'تسميع جزء عمّ',score:'جيد جدًا',memorization:4,tajweed:5,fluency:4,focus:5,note:'تحسن واضح في الوقف والابتداء، مع مراجعة مخارج القاف والكاف.',homework:'مراجعة سورة النبأ وتحديد مواضع الوقف.',date:seedDate(-6)},
{id:'assessment-week-3',student:'عمر خالد',studentId:'s3',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',sessionId:'session-lastweek-3',sessionTitle:'مراجعة سورة الملك',score:'جيد جدًا',memorization:4,tajweed:4,fluency:4,focus:5,note:'الربط بين الآيات جيد؛ يحتاج إلى تثبيت خواتيم الآيات.',homework:'مراجعة آخر خمس آيات من سورة الملك.',date:seedDate(-5)},
{id:'assessment-week-4',student:'ليلى أحمد',studentId:'s6',teacher:'الأستاذة نورهان محمود',teacherId:'t2',sessionId:'session-lastweek-4',sessionTitle:'تأسيس القراءة — الحروف المتشابهة',score:'جيد',memorization:4,tajweed:3,fluency:4,focus:5,note:'تمييز الحروف يتحسن بالتدريج؛ نعيد تدريب الضاد والظاء.',homework:'قراءة الكلمات المحددة عشر دقائق يوميًا.',date:seedDate(-4)}
];
export const initialTeacherReviews:TeacherReview[]=[
{id:'review-today-1',student:'يوسف محمد',studentId:'s1',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',sessionId:'session-today-done',sessionTitle:'مراجعة سورة البقرة وإتقان المدود',rating:5,comment:'شرح واضح وتصحيح دقيق مع تشجيع مستمر.',date:seedDate(0),isVisible:true},
{id:'review-week-1',student:'يوسف محمد',studentId:'s1',teacher:'الشيخ أحمد عبد الرحمن',teacherId:'t1',sessionId:'session-lastweek-1',sessionTitle:'تسميع سورة الفاتحة وأوائل البقرة',rating:5,comment:'متابعة ممتازة وخطة مراجعة واضحة.',date:seedDate(-7),isVisible:true},
{id:'review-week-2',student:'مريم علي',studentId:'s2',teacher:'الأستاذة نورهان محمود',teacherId:'t2',sessionId:'session-lastweek-2',sessionTitle:'تسميع جزء عمّ',rating:5,comment:'أسلوب هادئ وتدرج مناسب في نور البيان.',date:seedDate(-6),isVisible:true}
];
export const initialPostponements:PostponementRequest[]=[
{id:'postpone-pending-1',sessionId:'session-today-evening',student:'مريم علي',studentId:'s2',sessionTitle:'نور البيان وتأسيس القراءة',originalDate:seedDate(0),originalTime:'23:59',proposedDate:seedDate(1),proposedTime:'19:00',reason:'لدي ارتباط عائلي طارئ، وأستطيع حضور الموعد المقترح غدًا.',status:'pending',reviewNote:'',createdAt:seedTimestamp(0,'12:30')}
];
export const initialNotifications:AcademyNotification[]=[
{id:'notice-admin-1',recipientId:'a1',title:'طلب تأجيل يحتاج إلى مراجعة',body:'مريم علي أرسلت طلب تأجيل لحصة نور البيان. الطلب بانتظار قرار الإدارة.',createdAt:seedTimestamp(0,'12:35'),readBy:[],href:'/admin?tab=postponements'},
{id:'notice-teacher-1',recipientId:'t1',title:'موعد حلقة النور اليوم',body:'موعد الحلقة اليوم الساعة ٥:٠٠ مساءً.',createdAt:seedTimestamp(0,'08:00'),readBy:[],href:'/teacher'},
{id:'notice-teacher-2',recipientId:'t2',title:'تذكير بمسار نور البيان',body:'موعد المسار اليوم الساعة ٨:٠٠ مساءً.',createdAt:seedTimestamp(0,'08:05'),readBy:[],href:'/teacher'},
{id:'notice-student-1',recipientId:'s1',title:'تم تسجيل تقييم حصتك',body:'أضاف الشيخ أحمد ملاحظات المراجعة والواجب التالي.',createdAt:seedTimestamp(0,'10:10'),readBy:[],href:'/student?tab=evaluations'},
{id:'notice-student-2',recipientId:'s2',title:'طلب التأجيل قيد المراجعة',body:'وصل طلبك إلى إدارة الأكاديمية، وستظهر النتيجة هنا.',createdAt:seedTimestamp(0,'12:40'),readBy:[],href:'/student'},
{id:'notice-student-3',recipientId:'s6',title:'واجب القراءة الجديد',body:'راجعي الحروف المتشابهة والتمرين المرسل في المحادثة.',createdAt:seedTimestamp(-1,'19:00'),readBy:[],href:'/student/learning'}
];
export const initialWirdEntries:WirdEntry[]=[
{id:'wird-1',student:'يوسف محمد',studentId:'s1',sessionId:'session-today-done',d:seedDate(0),s:'سورة البقرة',r:'الآيات ١–٥',v:'ممتاز',n:'تلاوة مستقرة مع ضبط أحكام المد.',h:'مراجعة الآيات ٦–١٠.'},
{id:'wird-2',student:'يوسف محمد',studentId:'s1',sessionId:'session-lastweek-1',d:seedDate(-7),s:'سورة الفاتحة',r:'السورة كاملة',v:'ممتاز',n:'تحسن في مخارج الحروف والوقف.',h:'تثبيت مواضع المد.'},
{id:'wird-3',student:'مريم علي',studentId:'s2',sessionId:'session-lastweek-2',d:seedDate(-6),s:'جزء عمّ',r:'سورة النبأ',v:'جيد جدًا',n:'قراءة واضحة مع مراجعة الغنة.',h:'إعادة تسميع آخر عشر آيات.'},
{id:'wird-4',student:'عمر خالد',studentId:'s3',sessionId:'session-lastweek-3',d:seedDate(-5),s:'سورة الملك',r:'الآيات ١–١٠',v:'جيد جدًا',n:'يحتاج إلى ربط خواتيم الآيات.',h:'مراجعة الآيات ٦–١٠.'},
{id:'wird-5',student:'ليلى أحمد',studentId:'s6',sessionId:'session-lastweek-4',d:seedDate(-4),s:'نور البيان',r:'الحروف المتشابهة',v:'جيد',n:'تحسن تدريجي في التمييز بين الضاد والظاء.',h:'تدريب قراءة يومي لمدة عشر دقائق.'}
];
export type ChatSenderRole='student'|'teacher'|'unknown';
export function decodeChatMessage(raw:string){
 const current=raw.match(/^\[\[chat:v2\|(student|teacher)\|([^|]+)\|(read|unread)\|([^\]]+)\]\](.*)$/s);
 if(current){try{return {role:current[1] as ChatSenderRole,sender:decodeURIComponent(current[2]),read:current[3]==='read',id:current[4],text:current[5]}}catch{return {role:'unknown' as ChatSenderRole,sender:'مرسل غير محدد',read:false,id:'',text:raw}}}
 const legacy=raw.match(/^\[\[chat:v1\|(student|teacher)\|([^\]]+)\]\](.*)$/s);
 if(!legacy)return {role:'unknown' as ChatSenderRole,sender:'مرسل سابق غير محدد',read:false,id:'',text:raw};
 try{return {role:legacy[1] as ChatSenderRole,sender:decodeURIComponent(legacy[2]),read:false,id:'',text:legacy[3]}}catch{return {role:'unknown' as ChatSenderRole,sender:'مرسل غير محدد',read:false,id:'',text:raw}}
}
