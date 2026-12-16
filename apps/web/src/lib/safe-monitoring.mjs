const ALLOWED_KINDS=new Set(['client_error','unhandled_rejection','health_check','deployment']);
const SAFE_SEGMENTS=new Set(['admin','teacher','student','login','learning','sessions','session','profile','home','settings','reports','finance','groups','users','members','calendar','messages','notifications','library','plans','requests','operations']);
const recent=[];
const MAX_EVENTS=30;
function safeRole(pathname){const first=String(pathname||'/').split('/').filter(Boolean)[0]||'public';return ['student','teacher','admin'].includes(first)?first:'public'}
export function createSafeMonitoringEvent({kind,pathname='/',release='unknown',now=Date.now()}){
 if(!ALLOWED_KINDS.has(kind))throw new TypeError('Unsupported monitoring event kind');
 const path=String(pathname||'/').split(/[?#]/,1)[0];
 const parts=path.split('/').filter(Boolean);
 const safePath='/'+parts.map((part,index)=>index===0&&SAFE_SEGMENTS.has(part)?part:SAFE_SEGMENTS.has(part)?part:':id').join('/');
 return Object.freeze({kind,release:String(release||'unknown').slice(0,80),route:safePath.slice(0,160),role:safeRole(path),at:new Date(now).toISOString()});
}
export function recordSafeMonitoringEvent(input){const event=createSafeMonitoringEvent(input);recent.push(event);if(recent.length>MAX_EVENTS)recent.shift();return event}
export function readRecentSafeMonitoringEvents(){return recent.slice()}
