const ISO_INSTANT=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

function isLeapYear(year){return year%4===0&&(year%100!==0||year%400===0)}
function daysInMonth(year,month){
  if(month===2)return isLeapYear(year)?29:28;
  return [4,6,9,11].includes(month)?30:31;
}

/**
 * Parse a persisted ISO-8601 instant only when its calendar and explicit zone
 * are unambiguous. Invalid values return null so callers can use academy-local
 * schedule metadata rather than the viewer's implicit timezone.
 */
export function parseStrictPersistedInstant(value){
  if(typeof value!=='string')return null;
  const match=ISO_INSTANT.exec(value);
  if(!match)return null;

  const year=Number(match[1]);
  const month=Number(match[2]);
  const day=Number(match[3]);
  const hour=Number(match[4]);
  const minute=Number(match[5]);
  const second=Number(match[6]);
  const zone=match[8];

  if(month<1||month>12||day<1||day>daysInMonth(year,month))return null;
  if(hour>23||minute>59||second>59)return null;
  if(zone!=='Z'){
    const offsetHour=Number(zone.slice(1,3));
    const offsetMinute=Number(zone.slice(4,6));
    // RFC 3339's -00:00 denotes an unknown local offset, not a known instant.
    if(zone==="-00:00"||offsetHour>23||offsetMinute>59)return null;
  }

  const epoch=Date.parse(value);
  return Number.isFinite(epoch)?epoch:null;
}
