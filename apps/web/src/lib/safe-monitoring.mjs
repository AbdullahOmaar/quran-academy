const ALLOWED_KINDS=new Set(['client_error','unhandled_rejection','health_check','deployment']);
const recent=[];
const MAX_EVENTS=30;
function safeRole(pathname){const first=String(pathname||'/').split('/').filter(Boolean)[0]||'public';return ['student','teacher','admin'].includes(first)?first:'public'}
export function createSafeMonitoringEvent({kind,pathname='/',release='unknown',now=Date.now()}){
 if(!ALLOWED_KINDS.has(kind))throw new TypeError('Unsupported monitoring event kind');
 const path=String(pathname||'/').split(/[?#]/,1)[0];
 const safePath=path.split('/').map((part,index)=>index===0?'':(/^\d+$/.test(part)||/^[0-9a-f-]{16,}$/i.test(part)?':id':part)).join('/')||'/';
 return Object.freeze({kind,release:String(release||'unknown').slice(0,80),route:safePath.slice(0,160),role:safeRole(path),at:new Date(now).toISOString()});
}
export function recordSafeMonitoringEvent(input){const event=createSafeMonitoringEvent(input);recent.push(event);if(recent.length>MAX_EVENTS)recent.shift();return event}
export function readRecentSafeMonitoringEvents(){return recent.slice()}
