import type { AcademyPerson, AcademyGroup, SessionRecord, AttendanceRecord, TeacherAssessment, TeacherReview, PostponementRequest, AcademyNotification, WirdEntry } from './academy-model'
import { seedDate, seedTimestamp } from './academy-model'
import { setDemoSessionTextTranslations } from './session-utils'

// Local-only renewable fixtures are loaded after a development quick-login;
// they are intentionally kept out of the initial production application bundle.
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

export const demoSessionTitleTranslations:Record<string,string>={
 'مراجعة سورة البقرة وإتقان المدود':'Al-Baqarah review & madd',
 'تسميع ومراجعة الورد اليومي':'Daily wird recitation & review',
 'نور البيان وتأسيس القراءة':'Noor Al-Bayan reading',
 'حفظ سورة آل عمران':'Aal-Imran memorization',
 'مراجعة الحروف والكلمات':'Letters and words review',
 'تسميع سورة الفاتحة وأوائل البقرة':'Al-Fatihah & Al-Baqarah recitation',
 'مراجعة سورة الملك':'Al-Mulk review',
 'تأسيس القراءة — الحروف المتشابهة':'Similar-letter reading'
};
setDemoSessionTextTranslations(demoSessionTitleTranslations);
