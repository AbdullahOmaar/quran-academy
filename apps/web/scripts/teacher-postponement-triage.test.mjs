import test from 'node:test'
import assert from 'node:assert/strict'
import { filterAndPrioritizePostponements } from '../src/lib/teacher-postponement-triage.mjs'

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
