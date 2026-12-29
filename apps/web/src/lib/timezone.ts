import { readLanguage } from '../i18n'

// The current single-academy production tenant operates in Egypt; use Cairo only when its row has no timezone.
export const DEFAULT_ACADEMY_TIMEZONE='Africa/Cairo'

function localize(ar:string,en:string):string{return readLanguage()==='en'?en:ar}

export type AcademyUtcDateRange={startInclusiveUtc:string;endExclusiveUtc:string}

function validateDateOnly(value:string):Date{
 const match=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
 if(!match)throw new Error(localize('أدخل تاريخًا صحيحًا.','Enter a valid calendar date.'))
 const date=new Date(value+'T12:00:00Z')
 if(!Number.isFinite(date.getTime())||date.toISOString().slice(0,10)!==value)
  throw new Error(localize('أدخل تاريخًا صحيحًا.','Enter a valid calendar date.'))
 return date
}

/** Parse a persisted instant only when its calendar, clock and explicit zone are valid. */
export function parseStrictPersistedInstant(value:unknown):number|null{
 if(typeof value!=='string')return null
 const match=/^(\d{4}-\d{2}-\d{2})T((?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d)(?:\.\d+)?(Z|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/.exec(value)
 if(!match||match[3]==='-00:00')return null
 try{validateDateOnly(match[1])}catch{return null}
 const epoch=Date.parse(value)
 return Number.isFinite(epoch)?epoch:null
}

export function addAcademyCalendarDays(value:string,days:number):string{
 const date=validateDateOnly(value)
 if(!Number.isInteger(days))throw new Error(localize('عدد الأيام غير صالح.','The day offset is invalid.'))
 date.setUTCDate(date.getUTCDate()+days)
 return date.toISOString().slice(0,10)
}

export function academyDateKey(instant:Date,timeZone:string):string{
 if(!Number.isFinite(instant.getTime()))throw new Error(localize('التاريخ الحالي غير صالح.','The current date is invalid.'))
 try{
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(instant)
  const value=(type:Intl.DateTimeFormatPartTypes)=>parts.find(part=>part.type===type)?.value||''
  return value('year')+'-'+value('month')+'-'+value('day')
 }catch{
  throw new Error(localize('المنطقة الزمنية للأكاديمية غير صالحة.','The academy timezone is invalid.'))
 }
}

export function academyLocalDateTimeToUtc(value:string,timeZone:string):string{
 const match=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
 if(!match)throw new Error(localize('أدخل تاريخ ووقت تسليم صالحين.','Enter a valid homework due date and time.'));
 const year=Number(match[1]),month=Number(match[2]),day=Number(match[3]),hour=Number(match[4]),minute=Number(match[5]);
 const target={year,month,day,hour,minute,second:0};
 const targetMs=Date.UTC(year,month-1,day,hour,minute,0);
 const normalized=new Date(targetMs);
 if(normalized.getUTCFullYear()!==year||normalized.getUTCMonth()+1!==month||normalized.getUTCDate()!==day||hour>23||minute>59)
  throw new Error(localize('أدخل تاريخ ووقت تسليم صالحين.','Enter a valid homework due date and time.'));
 let formatter:Intl.DateTimeFormat;
 try{formatter=new Intl.DateTimeFormat('en-GB',{timeZone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})}
 catch{throw new Error(localize('المنطقة الزمنية للأكاديمية غير صالحة.','The academy timezone is invalid.'))}
 const partsAt=(instant:number)=>{const parts=formatter.formatToParts(new Date(instant));const value=(type:Intl.DateTimeFormatPartTypes)=>Number(parts.find(part=>part.type===type)?.value);return {year:value('year'),month:value('month'),day:value('day'),hour:value('hour'),minute:value('minute'),second:value('second')}}
 const offsets=new Set<number>();
 for(const deltaHours of [-36,-24,-12,0,12,24,36]){
  const instant=targetMs+deltaHours*60*60*1000;const local=partsAt(instant);
  offsets.add(Date.UTC(local.year,local.month-1,local.day,local.hour,local.minute,local.second)-instant);
 }
 const matches=[...offsets].map(offset=>targetMs-offset).filter(instant=>{const local=partsAt(instant);return local.year===target.year&&local.month===target.month&&local.day===target.day&&local.hour===target.hour&&local.minute===target.minute&&local.second===0});
 if(!matches.length)throw new Error(localize('الوقت المختار غير موجود في توقيت الأكاديمية بسبب تغيير التوقيت الصيفي. اختر وقتًا آخر.','That local time does not exist in the academy timezone because of a daylight-saving change. Choose another time.'));
 return new Date(Math.min(...matches)).toISOString();
}

/** First valid instant belonging to a local calendar day, even when DST skips midnight. */
function academyLocalDayStartUtc(date:string,timeZone:string):string{
 validateDateOnly(date)
 try{new Intl.DateTimeFormat('en-US',{timeZone}).format(new Date())}
 catch{throw new Error(localize('المنطقة الزمنية للأكاديمية غير صالحة.','The academy timezone is invalid.'))}
 for(let minute=0;minute<360;minute++){
  const hour=String(Math.floor(minute/60)).padStart(2,'0')
  const part=String(minute%60).padStart(2,'0')
  try{return academyLocalDateTimeToUtc(date+'T'+hour+':'+part,timeZone)}
  catch{/* A local midnight can be skipped by a daylight-saving transition. Try the next minute. */}
 }
 throw new Error(localize('تعذر تحديد بداية هذا اليوم في توقيت الأكاديمية.','Could not resolve the start of this academy-local day.'))
}

/** Convert inclusive date-picker values to a UTC [start, end) interval in academy time. */
export function academyLocalDateRangeToUtc(startDate:string,endDate:string,timeZone:string):AcademyUtcDateRange{
 validateDateOnly(startDate);validateDateOnly(endDate)
 if(endDate<startDate)throw new Error(localize('تاريخ نهاية الفترة يسبق بدايتها.','The report end date is before its start date.'))
 return {
  startInclusiveUtc:academyLocalDayStartUtc(startDate,timeZone),
  endExclusiveUtc:academyLocalDayStartUtc(addAcademyCalendarDays(endDate,1),timeZone)
 }
}

/** Format a persisted instant in the academy timezone, never the viewer's implicit local zone. */
export function academyDateTimeLabel(value:string,timeZone:string|undefined,language:'ar'|'en'=readLanguage()):string{
 if(!timeZone)return localize('التوقيت غير مهيأ.','Timezone not configured.')
 const instant=new Date(value)
 if(!Number.isFinite(instant.getTime()))return localize('التاريخ غير متاح.','Date unavailable.')
 try{
  return new Intl.DateTimeFormat(language==='en'?'en-US':'ar-EG',{dateStyle:'medium',timeStyle:'short',timeZone}).format(instant)
 }catch{
  return localize('التوقيت غير متاح.','Timezone unavailable.')
 }
}


/** Format an instant as an academy-local calendar date without using the viewer's timezone. */
export function academyDateLabel(value:string,timeZone:string|undefined,language:'ar'|'en'=readLanguage(),includeWeekday=false):string{
 if(!timeZone)return localize('التوقيت غير مهيأ.','Timezone not configured.')
 const instant=new Date(value)
 if(!Number.isFinite(instant.getTime()))return localize('التاريخ غير متاح.','Date unavailable.')
 try{
  return new Intl.DateTimeFormat(language==='en'?'en-US':'ar-EG',{...(includeWeekday?{weekday:'long'}:{}),day:'numeric',month:includeWeekday?'long':'short',year:'numeric',timeZone}).format(instant)
 }catch{
  return localize('التوقيت غير متاح.','Timezone unavailable.')
 }
}
