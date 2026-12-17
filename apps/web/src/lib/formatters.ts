/**
 * Shared presentation formatters extracted from the academy application shell.
 * Keep these helpers pure so role pages and tests use identical formatting rules.
 */
function toWestern(value:string){return value.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))}

export function dateKey(date:Date){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`}

export function formatDigits(value:string|number){return String(value).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)])}

const currentNumberLanguage=(): 'ar'|'en'=>typeof document!=='undefined'&&document.documentElement.lang==='en'?'en':'ar'
export function formatLocaleDigits(value:string|number,language:'ar'|'en'=currentNumberLanguage()){
 const normalized=String(value).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
 return language==='ar'?formatDigits(normalized):formatScoreDigits(normalized)
}

export function formatPendingCount(value:number){return formatLocaleDigits(value)}

export function formatScoreDigits(value:number|string){return String(value).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))}

export function personInitial(name:string){const clean=name.replace(/^(?:الشيخ|الأستاذة|الأستاذ|الدكتور|الدكتورة|المعلم|المعلمة)\s+/,'').trim();return clean.slice(0,1)||name.slice(0,1)}

export function normalizeVerseRange(value:string,language:'ar'|'en'='ar'){if(language==='en'){const english=value.replace(/الآيات\s+من\s+([٠-٩0-9]+)\s+إلى\s+([٠-٩0-9]+)/g,(_m,a,b)=>`Verses ${toWestern(a)}–${toWestern(b)}`).replace(/الآيات\s+([٠-٩0-9]+)\s*[–-]\s*([٠-٩0-9]+)/g,(_m,a,b)=>`Verses ${toWestern(a)}–${toWestern(b)}`);return english}const localized=value.replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)]).replace(/[۰-۹]/g,d=>'٠١٢٣٤٥٦٧٨٩'['۰۱۲۳۴۵۶۷۸۹'.indexOf(d)]);const match=localized.match(/^(.*?)([٠-٩]+)\s*[-–—]\s*([٠-٩]+)(.*)$/);if(!match)return localized;const toNumber=(digits:string)=>Number(digits.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));const first=toNumber(match[2]),last=toNumber(match[3]);return `${match[1]}من ${formatDigits(Math.min(first,last))} إلى ${formatDigits(Math.max(first,last))}${match[4]}`}

export function normalizeJournalText(value:string,language:'ar'|'en'='ar'){if(language==='en'){return value.replace(/مراجعة\s+الآيات\s+([٠-٩0-9]+)\s*[–-]\s*([٠-٩0-9]+)/g,(_m,a,b)=>`Review verses ${toWestern(a)}–${toWestern(b)}`).replace(/الآيات\s+من\s+([٠-٩0-9]+)\s+إلى\s+([٠-٩0-9]+)/g,(_m,a,b)=>`Verses ${toWestern(a)}–${toWestern(b)}`).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))}return value.replace(/(من\s*)?([٠-٩0-9]+)\s*[-–—]\s*([٠-٩0-9]+)/g,(_all,prefix,left,right)=>{const toNumber=(digits:string)=>Number(digits.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));return (prefix||'من ')+formatDigits(Math.min(toNumber(left),toNumber(right)))+' إلى '+formatDigits(Math.max(toNumber(left),toNumber(right)))}).replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[Number(d)])}

export function formatTime(value:string){return formatLocaleDigits(value)}

export function journalDateLabel(value:string,language:'ar'|'en'='ar'){const normalized=value.replace(/[\u200e\u200f\u202a-\u202e]/g,'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));let year=0,month=0,day=0;const iso=normalized.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);const local=normalized.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/);const arabic=normalized.match(/^(\d{1,2})\s+([ء-ي]+)\s+(\d{4})$/);const months:Record<string,number>={'يناير':1,'فبراير':2,'مارس':3,'أبريل':4,'ابريل':4,'مايو':5,'يونيو':6,'يوليو':7,'أغسطس':8,'اغسطس':8,'سبتمبر':9,'أكتوبر':10,'اكتوبر':10,'نوفمبر':11,'ديسمبر':12};if(iso){year=Number(iso[1]);month=Number(iso[2]);day=Number(iso[3])}else if(local){day=Number(local[1]);month=Number(local[2]);year=Number(local[3])}else if(arabic&&months[arabic[2]]){day=Number(arabic[1]);month=months[arabic[2]];year=Number(arabic[3])}else return value;const date=new Date(year,month-1,day,12);if(date.getFullYear()!==year||date.getMonth()!==month-1||date.getDate()!==day)return value;return language==='en'?new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric'}).format(date):`${formatDigits(String(day).padStart(2,'0'))}/${formatDigits(String(month).padStart(2,'0'))}/${formatDigits(String(year))}`}


/** Locale-aware date formatting shared by public and authenticated views. */
export function formatIntlDate(value:Date|string,language:'ar'|'en'='ar'){
  const date=value instanceof Date?value:/^\d{4}-\d{2}-\d{2}$/.test(value)?new Date(value+'T12:00:00Z'):new Date(value)
  if(!Number.isFinite(date.getTime()))return typeof value==='string'?value:''
  return new Intl.DateTimeFormat(language==='ar'?'ar-EG':'en-US',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(date)
}

/** Locale-aware number formatting; keep numeric values unlocalized in storage. */
export function formatIntlNumber(value:number,language:'ar'|'en'='ar'){
  return new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US',{maximumFractionDigits:2}).format(value)
}

/** Locale-aware currency formatting; the caller supplies the academy-managed currency code. */
export function formatIntlCurrency(value:number,currency:string,language:'ar'|'en'='ar'){
  return new Intl.NumberFormat(language==='ar'?'ar-EG':'en-US',{style:'currency',currency}).format(value)
}
