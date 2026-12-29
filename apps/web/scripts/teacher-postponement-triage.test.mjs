import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { filterAndPrioritizePostponements, formatPostponementDate } from '../src/lib/teacher-postponement-triage.mjs'

const workspaceSync=readFileSync(new URL('../src/lib/sync.tsx',import.meta.url),'utf8')
const dedupePostponementRequests = (await import('../src/lib/postponement-dedupe.mjs')).default

const request=(overrides={})=>({
 id:'r1',sessionId:'s1',student:'أحمد محمد',sessionTitle:'حفظ سورة البقرة',
 originalDate:'2026-12-20',originalTime:'18:00',proposedDate:'2026-12-21',proposedTime:'19:00',
 reason:'ظرف عائلي',status:'pending',reviewNote:'',createdAt:'2026-12-20T10:00:00.000Z',...overrides
})

test('search normalizes Arabic alef variants and diacritics',()=>{
 const rows=[request({student:'إِبْرَاهِيمُ عَلِيٌّ'})]
 assert.deepEqual(filterAndPrioritizePostponements(rows,'all','ابراهيم'),rows)
})

test('search covers student, session title, reason and review note',()=>{
 const rows=[
  request({id:'student',student:'مريم'}),
  request({id:'session',sessionTitle:'تجويد سورة يس'}),
  request({id:'reason',reason:'موعد طبي'}),
  request({id:'note',reviewNote:'تأكيد من الإدارة'})
 ]
 for(const [needle,id] of [['مريم','student'],['يس','session'],['طبي','reason'],['الإدارة','note']]){
  assert.deepEqual(filterAndPrioritizePostponements(rows,'all',needle).map(row=>row.id),[id])
 }
})

test('pending requests lead the inbox and oldest pending comes first',()=>{
 const rows=[
  request({id:'approved',status:'approved',createdAt:'2026-12-27T10:00:00.000Z'}),
  request({id:'new-pending',createdAt:'2026-12-26T10:00:00.000Z'}),
  request({id:'old-pending',createdAt:'2026-12-22T10:00:00.000Z'}),
  request({id:'rejected',status:'rejected',createdAt:'2026-12-24T10:00:00.000Z'})
 ]
 assert.deepEqual(filterAndPrioritizePostponements(rows).map(row=>row.id),['old-pending','new-pending','approved','rejected'])
})

test('status and search filters compose without mutating the source list',()=>{
 const rows=[request({id:'older',createdAt:'2026-12-20T10:00:00.000Z'}),request({id:'approved',status:'approved',student:'مريم'})]
 const before=rows.slice()
 assert.deepEqual(filterAndPrioritizePostponements(rows,'pending','أحمد').map(row=>row.id),['older'])
 assert.deepEqual(rows,before)
})

test('unknown or blank search preserves the status-filtered list',()=>{
 const rows=[request({id:'pending'}),request({id:'approved',status:'approved'})]
 assert.deepEqual(filterAndPrioritizePostponements(rows,'approved','   ').map(row=>row.id),['approved'])
})


test('malformed postponement timestamps sort last without reversing stable ties',()=>{
 const rows=[
  request({id:'invalid-pending-first',createdAt:'not-a-date'}),
  request({id:'new-pending',createdAt:'2026-12-26T10:00:00.000Z'}),
  request({id:'old-pending',createdAt:'2026-12-22T10:00:00.000Z'}),
  request({id:'invalid-reviewed-first',status:'approved',createdAt:null}),
  request({id:'reviewed-new',status:'approved',createdAt:'2026-12-27T10:00:00.000Z'}),
  request({id:'reviewed-old',status:'approved',createdAt:'2026-12-24T10:00:00.000Z'}),
  request({id:'invalid-reviewed-second',status:'rejected',createdAt:42})
 ]
 assert.deepEqual(filterAndPrioritizePostponements(rows).map(row=>row.id),[
  'old-pending','new-pending','invalid-pending-first',
  'reviewed-new','reviewed-old','invalid-reviewed-first','invalid-reviewed-second'
 ])
})

test('pending deduplication requires a known session and student identity',()=>{
 const rows=[
  request({id:'same-person-new',sessionId:'session-1',studentId:'student-1',createdAt:'2026-12-21T10:00:00.000Z'}),
  request({id:'same-person-old',sessionId:'session-1',studentId:'student-1',createdAt:'2026-12-20T10:00:00.000Z'}),
  request({id:'blank-student-a',sessionId:'session-2',student:'',studentId:'',createdAt:'2026-12-21T09:00:00.000Z'}),
  request({id:'name-newer',sessionId:'session-3',student:' مريم علي ',studentId:'',createdAt:'2026-12-21T08:00:00.000Z'}),
  request({id:'name-older',sessionId:'session-3',student:'مريم علي',studentId:'',createdAt:'2026-12-20T08:00:00.000Z'}),
  request({id:'missing-session-a',sessionId:'',studentId:'student-2'}),
  request({id:'missing-session-b',sessionId:'',studentId:'student-2'}),
  request({id:'other-session',sessionId:'session-4',studentId:'student-1'}),
  request({id:'blank-student-b',sessionId:'session-2',student:'   ',studentId:'',createdAt:'2026-12-20T09:00:00.000Z'})
 ]
 const before=JSON.stringify(rows)
 assert.deepEqual(dedupePostponementRequests(rows).map(row=>row.id),[
  'same-person-new','blank-student-a','name-newer','missing-session-a','missing-session-b','other-session','blank-student-b'
 ])
 assert.equal(JSON.stringify(rows),before)
})

test('deduplication drops repeated non-empty request IDs but keeps independent incomplete rows',()=>{
 const rows=[
  request({id:'same-id',sessionId:'session-a',studentId:'student-a',createdAt:'2026-12-20T10:00:00.000Z'}),
  request({id:'same-id',sessionId:'session-b',studentId:'student-b',createdAt:'2026-12-21T10:00:00.000Z'}),
  request({id:'',sessionId:'session-c',student:'',studentId:'',createdAt:'invalid'}),
  request({id:' ',sessionId:'session-c',student:'',studentId:'',createdAt:'invalid'})
 ]
 assert.deepEqual(dedupePostponementRequests(rows).map(row=>row.id),['same-id','',' '])
})

test('dedupe safely handles request IDs that resemble object prototype keys',()=>{
 const rows=[request({id:'constructor',status:'approved'}),request({id:'toString',status:'approved'}),request({id:'__proto__',status:'approved'})]
 assert.deepEqual(dedupePostponementRequests(rows).map(row=>row.id),['constructor','toString','__proto__'])
})

test('workspace snapshot orders postponements newest-first before display deduplication',()=>{
 assert.ok(workspaceSync.includes("const postponements=await q('postponement_requests','id,session_id,requested_by,proposed_starts_at,reason,status,decision_note,created_at').order('created_at',{ascending:false});"))
})

test('dedupe preserves query order and input immutability when timestamp metadata is malformed',()=>{
 const rows=[
  request({id:'numeric-invalid',sessionId:'invalid-a',createdAt:42}),
  request({id:'valid-new',sessionId:'valid-new',createdAt:'2026-12-27T10:00:00.000Z'}),
  request({id:'null-invalid',sessionId:'invalid-b',createdAt:null}),
  request({id:'string-invalid',sessionId:'invalid-c',createdAt:'not-a-date'}),
  request({id:'valid-old',sessionId:'valid-old',createdAt:'2026-12-20T10:00:00.000Z'})
 ]
 const before=JSON.stringify(rows)
 assert.deepEqual(dedupePostponementRequests(rows).map(row=>row.id),[
  'numeric-invalid','valid-new','null-invalid','string-invalid','valid-old'
 ])
 assert.equal(JSON.stringify(rows),before)
})

test('request-ID and pending identity namespaces cannot collide',()=>{
 const rows=[
  request({id:'-session:student',status:'approved',sessionId:'reviewed-session',studentId:'reviewed-student'}),
  request({id:'pending-request',sessionId:'i-session',studentId:'student'})
 ]
 assert.deepEqual(dedupePostponementRequests(rows).map(row=>row.id),[
  '-session:student','pending-request'
 ])
})

test('postponement date formatting is locale-aware and timezone-stable',()=>{
 const english=formatPostponementDate('2024-02-29','en')
 const arabic=formatPostponementDate('2024-02-29','ar')
 assert.match(english,/February/)
 assert.match(english,/29/)
 assert.ok(arabic.length>0)
 assert.notEqual(arabic,'التاريخ غير متاح')
 assert.doesNotMatch(english,/Invalid Date/)
 assert.doesNotMatch(arabic,/Invalid Date/)
})

test('malformed, impossible, blank and non-string postponement dates use a safe localized fallback',()=>{
 const invalid=[null,undefined,42,'',' ','not-a-date','2026-02-30','2026-13-01','2025-02-29','28-12-2026','2026-2-3']
 for(const value of invalid){
  assert.equal(formatPostponementDate(value,'ar'),'التاريخ غير متاح')
  assert.equal(formatPostponementDate(value,'en'),'Date unavailable')
 }
})

test('leap-day validation accepts only real Gregorian leap dates',()=>{
 assert.notEqual(formatPostponementDate('2024-02-29','en'),'Date unavailable')
 assert.equal(formatPostponementDate('2025-02-29','en'),'Date unavailable')
})

test('postponement date labels are invariant across extreme process timezones',()=>{
 const formatterUrl=new URL('../src/lib/teacher-postponement-triage.mjs',import.meta.url).href
 const script=`const {formatPostponementDate}=await import(${JSON.stringify(formatterUrl)}); console.log(JSON.stringify(['2026-12-29','2024-02-29','2026-02-30'].map(value=>[formatPostponementDate(value,'en'),formatPostponementDate(value,'ar')])))`
 const render=timezone=>execFileSync(process.execPath,['--input-type=module','-e',script],{
  encoding:'utf8',
  env:{...process.env,TZ:timezone}
 }).trim()
 const cairoOffset=render('Pacific/Kiritimati')
 const pacificOffset=render('America/Los_Angeles')
 assert.equal(cairoOffset,pacificOffset)
 const labels=JSON.parse(cairoOffset)
 assert.match(labels[0][0],/December/)
 assert.equal(labels[2][0],'Date unavailable')
 assert.equal(labels[2][1],'التاريخ غير متاح')
})


test('impossible calendar dates and clock fields are rejected before timestamp ordering',()=>{
 const rows=[
  request({id:'invalid-february-day',createdAt:'2026-02-30T10:00:00.000Z'}),
  request({id:'valid-earlier',createdAt:'2026-02-28T10:00:00.000Z'}),
  request({id:'invalid-april-day',createdAt:'2026-04-31T10:00:00+02:00'}),
  request({id:'valid-offset',createdAt:'2026-03-01T12:00:00+02:00'}),
  request({id:'invalid-hour',createdAt:'2026-03-01T25:00:00Z'}),
  request({id:'invalid-minute',createdAt:'2026-03-01T10:60:00Z'}),
  request({id:'invalid-second',createdAt:'2026-03-01T10:00:60Z'}),
  request({id:'invalid-offset',createdAt:'2026-03-01T10:00:00+25:00'}),
  request({id:'invalid-second-stable',createdAt:'2026-02-30T10:00:00Z'})
 ]
 assert.deepEqual(filterAndPrioritizePostponements(rows).map(row=>row.id),[
  'valid-earlier','valid-offset',
  'invalid-february-day','invalid-april-day','invalid-hour','invalid-minute','invalid-second','invalid-offset','invalid-second-stable'
 ])
})

test('timestamp calendar validation accepts year zero and real leap days',()=>{
 const rows=[
  request({id:'year-zero',createdAt:'0000-01-01T00:00:00Z'}),
  request({id:'leap-day',createdAt:'2024-02-29T12:00:00Z'}),
  request({id:'non-leap-invalid',createdAt:'2025-02-29T12:00:00Z'})
 ]
 assert.deepEqual(filterAndPrioritizePostponements(rows).map(row=>row.id),['year-zero','leap-day','non-leap-invalid'])
})

test('timezone-less postponement timestamps are stable and sort after explicit offsets',()=>{
 const helperUrl=new URL('../src/lib/teacher-postponement-triage.mjs',import.meta.url).href
 const script=`const {filterAndPrioritizePostponements}=await import(${JSON.stringify(helperUrl)}); const rows=[
  {id:'timezone-less',status:'pending',createdAt:'2026-12-20T10:00:00'},
  {id:'date-only',status:'pending',createdAt:'2026-12-19'},
  {id:'explicit-z',status:'pending',createdAt:'2026-12-20T10:30:00.000Z'},
  {id:'explicit-offset',status:'pending',createdAt:'2026-12-20T12:00:00+02:00'}
 ]; console.log(JSON.stringify(filterAndPrioritizePostponements(rows).map(row=>row.id)))`
 const render=timezone=>execFileSync(process.execPath,['--input-type=module','-e',script],{
  encoding:'utf8',
  env:{...process.env,TZ:timezone}
 }).trim()
 const cairoOffset=render('Pacific/Kiritimati')
 const pacificOffset=render('America/Los_Angeles')
 assert.equal(cairoOffset,pacificOffset)
 assert.deepEqual(JSON.parse(cairoOffset),['explicit-offset','explicit-z','timezone-less','date-only'])
})
