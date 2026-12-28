import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
import { filterAndPrioritizePostponements } from '../src/lib/teacher-postponement-triage.mjs'

const workspaceSync=readFileSync(new URL('../src/lib/sync.tsx',import.meta.url),'utf8')
const sessionSource=readFileSync(new URL('../src/lib/session-utils.ts',import.meta.url),'utf8')
let executable=sessionSource
for(const [from,to] of [
 ["import { readLanguage } from '../i18n'","const readLanguage=()=>'en'"],
 ["import { formatTime } from './formatters'","const formatTime=value=>value"],
 ["import { academyLocalDateTimeToUtc } from './timezone'","const academyLocalDateTimeToUtc=value=>new Date(value+':00Z').toISOString()"]
]){assert.ok(executable.includes(from),'Expected session-utils runtime stub: '+from);executable=executable.replace(from,to)}
const sessionJs=ts.transpile(executable,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext})
const sessionUtils=await import('data:text/javascript;base64,'+Buffer.from(sessionJs).toString('base64'))
const dedupePostponementRequests=sessionUtils.dedupePostponementRequests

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
  request({id:'blank-student-b',sessionId:'session-2',student:'   ',studentId:'',createdAt:'2026-12-20T09:00:00.000Z'}),
  request({id:'missing-session-a',sessionId:'',studentId:'student-2'}),
  request({id:'missing-session-b',sessionId:'',studentId:'student-2'}),
  request({id:'name-newer',sessionId:'session-3',student:' مريم علي ',studentId:'',createdAt:'2026-12-21T08:00:00.000Z'}),
  request({id:'name-older',sessionId:'session-3',student:'مريم علي',studentId:'',createdAt:'2026-12-20T08:00:00.000Z'}),
  request({id:'other-session',sessionId:'session-4',studentId:'student-1'})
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

test('dedupe sorts valid timestamps first and preserves malformed timestamp ties and input immutability',()=>{
 const rows=[
  request({id:'numeric-invalid',sessionId:'invalid-a',createdAt:42}),
  request({id:'valid-new',sessionId:'valid-new',createdAt:'2026-12-27T10:00:00.000Z'}),
  request({id:'null-invalid',sessionId:'invalid-b',createdAt:null}),
  request({id:'string-invalid',sessionId:'invalid-c',createdAt:'not-a-date'}),
  request({id:'valid-old',sessionId:'valid-old',createdAt:'2026-12-20T10:00:00.000Z'})
 ]
 const before=JSON.stringify(rows)
 assert.deepEqual(dedupePostponementRequests(rows).map(row=>row.id),[
  'valid-new','valid-old','numeric-invalid','null-invalid','string-invalid'
 ])
 assert.equal(JSON.stringify(rows),before)
})

test('request-ID and pending identity namespaces cannot collide',()=>{
 const rows=[
  request({id:'pending:["session-1","student-1"]',sessionId:'session-other',studentId:'student-other'}),
  request({id:'different-id',sessionId:'session-1',studentId:'student-1'})
 ]
 assert.deepEqual(dedupePostponementRequests(rows).map(row=>row.id),[
  'pending:["session-1","student-1"]','different-id'
 ])
})
