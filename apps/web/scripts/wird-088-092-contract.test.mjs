import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const compile=async(source,replacements=[])=>{
 let executable=source;
 for(const [from,to] of replacements){assert.ok(executable.includes(from),'Expected runtime stub target: '+from);executable=executable.replace(from,to)}
 const js=ts.transpile(executable,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext});
 return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
};
const sessionSource=read('../src/lib/session-utils.ts');
const sessions=await compile(sessionSource,[
 ["import { readLanguage } from '../i18n'","const readLanguage=()=>'en'"],
 ["import { formatTime } from './formatters'","const formatTime=value=>value"],
 ["import { academyLocalDateTimeToUtc, parseStrictPersistedInstant } from './timezone'","const academyLocalDateTimeToUtc=value=>new Date(value+':00Z').toISOString();const parseStrictPersistedInstant=value=>typeof value==='string'&&/(?:Z|[+-]\\d{2}:\\d{2})$/.test(value)?Date.parse(value):null"],

]);
const timezone=await compile(read('../src/lib/timezone.ts'),[
 ["import { readLanguage } from '../i18n'","const readLanguage=()=>'en'"]
]);
const badge=await compile(read('../src/lib/notification-badge.ts'));
const assessment=await compile(read('../src/lib/placement-assessment.ts'));

test('WIRD-088 planned sessions stay visible throughout their booked window',()=>{
 const start=Date.parse('2026-12-18T09:00:00.000Z'),end=start+60*60*1000;
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,start-1),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,start),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,start+1),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,end-1),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,end),false);
});

test('WIRD-088 active sessions remain visible through end-minus-one but not at the exact end',()=>{
 const start=100000,end=160000;
 assert.equal(sessions.isUpcomingSessionAt({status:'active'},start,end,start-1),false);
 assert.equal(sessions.isUpcomingSessionAt({status:'active'},start,end,start),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'active'},start,end,end-1),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'active'},start,end,end),false);
 assert.equal(sessions.isUpcomingSessionAt({status:'active'},start,end,end+1),false);
 assert.equal(sessions.isUpcomingSessionAt({status:'completed'},start,end,start+1),false);
 assert.equal(sessions.isUpcomingSessionAt({status:'cancelled'},start,end,start+1),false);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,start-1),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,start,start-1),false);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},NaN,end,start-1),false);
});

test('WIRD-088 start boundary is derived from the academy timezone, not the viewer timezone',()=>{
 const academyStart=timezone.academyLocalDateTimeToUtc('2026-12-18T00:30','Africa/Cairo');
 assert.equal(academyStart,'2026-12-17T22:30:00.000Z');
 const start=Date.parse(academyStart),end=start+60*60*1000;
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,start-1),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,start),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,end-1),true);
 assert.equal(sessions.isUpcomingSessionAt({status:'planned'},start,end,end),false);
});

test('WIRD-089 notification badge is zero for empty, all-read, irrelevant, and not-ready states',()=>{
 const user={id:'student-1',email:'student@example.com'};
 assert.equal(badge.countUnreadNotifications([],user,true),0);
 assert.equal(badge.countUnreadNotifications([{recipientId:'student-1',readBy:['student-1']}],user,true),0);
 assert.equal(badge.countUnreadNotifications([{recipientId:'other@example.com',readBy:[]}],user,true),0);
 assert.equal(badge.countUnreadNotifications([{recipientId:'student-1',readBy:[]}],user,false),0);
});

test('WIRD-089 badge counts only actual unread notifications for the current account',()=>{
 const user={id:'student-1',email:'student@example.com'};
 const rows=[
  {recipientId:'student-1',readBy:[]},
  {recipientId:'all',readBy:[]},
  {recipientId:'student@example.com',readBy:[]},
  {recipientId:'student-1',readBy:['student-1']},
  {recipientId:'other@example.com',readBy:[]}
 ];
 assert.equal(badge.countUnreadNotifications(rows,user,true),3);
});

test('WIRD-090 assessment requires four answers and maps score bands to an initial level',()=>{
 assert.equal(assessment.calculatePlacementAssessment({reading:2,recitation:2,memorization:2}),null);
 assert.equal(assessment.calculatePlacementAssessment({reading:0,recitation:0,memorization:0,tajweed:0}).level,'beginner');
 assert.equal(assessment.calculatePlacementAssessment({reading:1,recitation:1,memorization:1,tajweed:1}).level,'intermediate');
 assert.equal(assessment.calculatePlacementAssessment({reading:2,recitation:2,memorization:1,tajweed:1}).level,'advanced');
 assert.throws(()=>assessment.calculatePlacementAssessment({reading:3,recitation:0,memorization:0,tajweed:0}),/Invalid placement answer/);
});

test('WIRD-090 saved inquiry message contains the computed result and all four answers within 500 chars',()=>{
 const result=assessment.calculatePlacementAssessment({reading:2,recitation:1,memorization:1,tajweed:2});
 const message=assessment.serializePlacementAssessment(result,'ar');
 assert.match(message,/متقدم/);
 assert.match(message,/6\/8/);
 for(const answer of ['قراءة الحروف: أقرأ العربية بطلاقة','قراءة الآيات: أقرأ الآيات ببطء وأحتاج تصحيحًا','الحفظ: أحفظ سورًا وأجزاء متفرقة','التجويد: أطبق معظم الأحكام أثناء التلاوة'])assert.ok(message.includes(answer),answer);
 assert.ok(message.length<=500);
 assert.ok(assessment.serializePlacementAssessment(result,'en').length<=500);
});

test('WIRD-090 UI submits a question result through the existing inquiry contract in a scrollable bottom sheet',()=>{
 const ui=read('../src/PublicSiteSections.tsx');
 const sync=read('../src/lib/sync-public.ts');
 const migration=read('../../../supabase/migrations/20261216120000_wird_040_public_inquiries_and_home_metrics.sql');
 const sheetStyles=read('../src/bottom-sheet-standard.css');
 assert.match(ui,/calculatePlacementAssessment\(answers\)/);
 assert.match(ui,/serializePlacementAssessment\(result,language\)/);
 assert.match(ui,/requestedLevel:result\.level/);
 assert.match(ui,/إرسال النتيجة وحفظ الطلب/);
 assert.match(ui,/role="dialog" aria-modal="true"/);
 assert.match(ui,/profile-edit-bottom-sheet public-assessment-sheet/);
 assert.match(sync,/p_message:input\.message\?\?''/);
 assert.match(migration,/message text not null default '' check\(char_length\(message\)<=500\)/);
 assert.match(sheetStyles,/\.profile-edit-bottom-sheet(?:,\.lesson-bottom-sheet\[open\])?\{[^}]*overflow-y:auto/);
});

test('WIRD-089 App renders a badge only when the shared actual unread count is positive',()=>{
 const app=read('../src/App.tsx');
 assert.match(app,/countUnreadNotifications\(notifications,user,notificationSyncReady\)/);
 assert.match(app,/unreadNotificationCount>0&&/);
});

test('WIRD-091 repeatable quick-access proof covers student, teacher, and admin at 390px',()=>{
 const script=read('./wird-091-quick-access-390.mjs');
 for(const role of ['student','teacher','admin'])assert.ok(script.includes(role),role);
 assert.match(script,/width:390/);
 assert.match(script,/document\.documentElement\.scrollWidth/);
 assert.match(script,/page\.screenshot/);
});

test('WIRD-088 demo title translations stay in the lazy fixture chunk and register before hydration',()=>{
 const app=read('../src/App.tsx');
 const demo=read('../src/lib/academy-demo-data.ts');
 assert.match(demo,/export const demoSessionTitleTranslations:Record<string,string>/);
 assert.match(sessionSource,/export const sessionTextEnglish:Record<string,string>/);
 assert.match(demo,/import \{ sessionTextEnglish \} from '.\/session-utils'/);
 assert.match(demo,/Object\.assign\(sessionTextEnglish,demoSessionTitleTranslations\)/);
 assert.match(app,/import\('\.\/lib\/academy-demo-data'\)/);
 assert.doesNotMatch(app,/setDemoSessionTextTranslations/);
 for(const title of ['مراجعة سورة البقرة وإتقان المدود','تسميع ومراجعة الورد اليومي','نور البيان وتأسيس القراءة','حفظ سورة آل عمران','مراجعة الحروف والكلمات','تسميع سورة الفاتحة وأوائل البقرة','مراجعة سورة الملك','تأسيس القراءة — الحروف المتشابهة'])assert.ok(demo.includes(title),title);
});

test('WIRD-088 teacher calendar fallback proof selects the localized student name',()=>{
 const calendar=read('./teacher-calendar-metadata.mjs');
 assert.match(calendar,/const student = language === 'ar' \? 'مريم علي' : 'Mariam Ali'/);
 assert.match(calendar,/text\.includes\(student\) && text\.includes\(title\)/);
});

test('WIRD-088 preview calendar renders seeded demo lesson titles in English',()=>{
 const calendar=read('./teacher-calendar-metadata.mjs');
 assert.match(calendar,/Daily wird recitation & review/);
 assert.match(calendar,/Aal-Imran memorization/);
 assert.match(calendar,/missingSeededTranslations/);
 assert.match(calendar,/PASS English seeded demo session titles/);
});

test('WIRD-088 English session summaries translate known Arabic titles and names',()=>{
 assert.equal(sessions.safeSessionText('حفظ ومراجعة سورة البقرة','Untitled class'),'Memorization and review of Surah Al-Baqarah');
 assert.equal(sessions.safeSessionText('مريم علي','Unknown student'),'Mariam Ali');
 assert.equal(sessions.safeSessionText('حفظ ومراجعة سورة البقرة — 123e4567-e89b-12d3-a456-426614174000','Untitled class'),'Memorization and review of Surah Al-Baqarah');
 Object.assign(sessions.sessionTextEnglish,{
  'مراجعة سورة البقرة وإتقان المدود':'Al-Baqarah review & madd',
  'تسميع ومراجعة الورد اليومي':'Daily wird recitation & review',
  'نور البيان وتأسيس القراءة':'Noor Al-Bayan reading',
  'حفظ سورة آل عمران':'Aal-Imran memorization',
  'مراجعة الحروف والكلمات':'Letters and words review',
  'تسميع سورة الفاتحة وأوائل البقرة':'Al-Fatihah & Al-Baqarah recitation',
  'مراجعة سورة الملك':'Al-Mulk review',
  'تأسيس القراءة — الحروف المتشابهة':'Similar-letter reading'
 });
 const seededTitles=[
  ['مراجعة سورة البقرة وإتقان المدود','Al-Baqarah review & madd'],
  ['تسميع ومراجعة الورد اليومي','Daily wird recitation & review'],
  ['نور البيان وتأسيس القراءة','Noor Al-Bayan reading'],
  ['حفظ سورة آل عمران','Aal-Imran memorization'],
  ['مراجعة الحروف والكلمات','Letters and words review'],
  ['تسميع سورة الفاتحة وأوائل البقرة','Al-Fatihah & Al-Baqarah recitation'],
  ['مراجعة سورة الملك','Al-Mulk review'],
  ['تأسيس القراءة — الحروف المتشابهة','Similar-letter reading']
 ];
 for(const [arabic,english] of seededTitles)assert.equal(sessions.safeSessionText(arabic,'Untitled class'),english,arabic);
 assert.equal(sessions.safeSessionText('عنوان عربي غير موجود في القاموس','Untitled class'),'عنوان عربي غير موجود في القاموس');
});
