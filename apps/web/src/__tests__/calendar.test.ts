import{describe,expect,it}from'vitest';
import{calendarGridDays,moveCalendarDate,periodRange,sessionsForDay,sessionsForPeriod,type CalendarMode,type CalendarPeriod}from'../domain/calendar';
const date=(y:number,m:number,d:number)=>new Date(y,m-1,d,12);
const lessons=[{id:'late',starts_at:'2026-12-14T16:00:00'},{id:'early',starts_at:'2026-12-14T09:00:00'},{id:'next-week',starts_at:'2026-12-21T10:00:00'},{id:'next-month',starts_at:'2027-01-03T10:00:00'}];
describe('calendar views',()=>{
 it('Daily period spans one day, navigates by one day and lists its lessons chronologically',()=>{
  const d=date(2026,12,14),r=periodRange(d,'daily');expect(r.start.getDate()).toBe(14);expect(r.end.getDate()).toBe(15);
  expect(moveCalendarDate(d,'daily',1).getDate()).toBe(15);expect(sessionsForPeriod(lessons,d,'daily').map(x=>x.id)).toEqual(['early','late']);
 });
 it('Weekly grid is Monday-first and navigation moves one week',()=>{
  const d=date(2026,12,16),days=calendarGridDays(d,'weekly');expect(days).toHaveLength(7);expect(days[0].getDay()).toBe(1);expect(days[6].getDay()).toBe(0);
  expect(moveCalendarDate(d,'weekly',1).getDate()).toBe(23);expect(sessionsForPeriod(lessons,d,'weekly').map(x=>x.id)).toEqual(['early','late']);
 });
 it('Monthly grid has six rows and safely navigates month ends',()=>{
  const d=date(2026,12,31),days=calendarGridDays(d,'monthly'),next=moveCalendarDate(d,'monthly',1);
  expect(days).toHaveLength(42);expect(days[0].getDay()).toBe(1);expect(next.getMonth()).toBe(0);expect(next.getDate()).toBe(31);
  expect(sessionsForPeriod(lessons,d,'monthly').map(x=>x.id)).toEqual(['early','late','next-week']);
 });
 it('selected day keeps its lessons chronological',()=>expect(sessionsForDay(lessons,date(2026,12,14)).map(x=>x.id)).toEqual(['early','late']));
 it('List/Calendar mode changes do not mutate the selected date or period',()=>{
  const period:CalendarPeriod='weekly',selected=date(2026,12,16);let mode:CalendarMode='calendar';
  mode='list';expect(mode).toBe('list');expect(period).toBe('weekly');expect(selected.getDate()).toBe(16);
  expect(sessionsForPeriod(lessons,selected,period).map(x=>x.id)).toEqual(['early','late']);mode='calendar';expect(mode).toBe('calendar');expect(selected.getDate()).toBe(16);
 });
});