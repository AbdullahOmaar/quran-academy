export type CalendarPeriod = 'daily' | 'weekly' | 'monthly';
export type CalendarMode = 'calendar' | 'list';
export function dateKey(date: Date): string { return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`; }
export function sameCalendarDay(a: Date, b: Date): boolean { return dateKey(a) === dateKey(b); }
export function periodRange(anchor: Date, period: CalendarPeriod): { start: Date; end: Date } {
 const start=new Date(anchor); start.setHours(0,0,0,0);
 if(period==='daily'){const end=new Date(start);end.setDate(end.getDate()+1);return{start,end};}
 if(period==='weekly')start.setDate(start.getDate()-((start.getDay()+6)%7));else start.setDate(1);
 const end=new Date(start);if(period==='weekly')end.setDate(end.getDate()+7);else end.setMonth(end.getMonth()+1);return{start,end};
}
export function calendarGridDays(anchor:Date,period:'weekly'|'monthly'):Date[]{
 const range=periodRange(anchor,period),first=new Date(range.start);
 if(period==='monthly')first.setDate(first.getDate()-((first.getDay()+6)%7));
 return Array.from({length:period==='weekly'?7:42},(_,i)=>{const d=new Date(first);d.setDate(d.getDate()+i);return d;});
}
export function moveCalendarDate(anchor:Date,period:CalendarPeriod,amount:number):Date{
 const next=new Date(anchor);
 if(period==='daily')next.setDate(next.getDate()+amount);
 else if(period==='weekly')next.setDate(next.getDate()+7*amount);
 else{const day=next.getDate();next.setDate(1);next.setMonth(next.getMonth()+amount);next.setDate(Math.min(day,new Date(next.getFullYear(),next.getMonth()+1,0).getDate()));}
 return next;
}
export function sessionsForPeriod<T extends {starts_at:string}>(sessions:T[],anchor:Date,period:CalendarPeriod):T[]{
 const{start,end}=periodRange(anchor,period);
 return sessions.filter(s=>{const d=new Date(s.starts_at);return d>=start&&d<end;}).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
}
export function sessionsForDay<T extends {starts_at:string}>(sessions:T[],day:Date):T[]{
 return sessions.filter(s=>sameCalendarDay(new Date(s.starts_at),day)).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
}