function localize(ar:string,en:string):string{return typeof localStorage!=='undefined'&&localStorage.getItem('ward-language-v1')==='en'?en:ar}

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
