import { describe, expect, it } from 'vitest';
import { calendarGridDays, moveCalendarDate, periodRange, sessionsForDay, sessionsForPeriod } from './calendar';
const date=(y:number,m:number,d:number)=>new Date(y,m-1,d,12);
const sessions=[{id:'b',starts_at:'2026-12-14T16:00:00'},{id:'a',starts_at:'2026-12-14T09:00:00'},{id:'c',starts_at:'2026-12-21T10:00:00'}];
describe('calendar domain',()=>{
 it('moves daily and weekly ranges',()=>{const d=date(2026,12,14);expect(periodRange(d,'daily').end.getDate()).toBe(15);expect(moveCalendarDate(d,'daily',1).getDate()).toBe(15);expect(moveCalendarDate(d,'weekly',1).getDate()).toBe(21);});
 it('moves monthly dates without overflowing month ends',()=>{expect(moveCalendarDate(date(2026,12,31),'monthly',1).toISOString().slice(0,10)).toBe('2027-01-31');expect(moveCalendarDate(date(2027,1,31),'monthly',1).getDate()).toBe(28);});
 it('builds Monday-first grids and sorts sessions chronologically',()=>{const days=calendarGridDays(date(2026,12,16),'monthly');expect(days).toHaveLength(42);expect(days[0].getDay()).toBe(1);expect(sessionsForDay(sessions,date(2026,12,14)).map(s=>s.id)).toEqual(['a','b']);expect(sessionsForPeriod(sessions,date(2026,12,16),'weekly').map(s=>s.id)).toEqual(['a','b']);});
});
