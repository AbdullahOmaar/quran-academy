import { getClient, localized, readConfig, type AcademyWorkspaceSnapshot } from './sync'
import { academyLocalDateTimeToUtc } from './timezone'
import { assertPostponementRole, assertStudentOwnsPlannedSession, postponementFlightKey } from './postponement-guards.mjs'

type CreatedPostponement = { id: string; createdAt: string }
const createFlights = new Map<string, Promise<CreatedPostponement>>()
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

async function loadActiveMembership(client: ReturnType<typeof getClient>, academyId: string, userId: string) {
 const {data,error}=await client.from('academy_memberships').select('id,role,is_active')
  .eq('academy_id',academyId).eq('user_id',userId).eq('is_active',true).maybeSingle()
 if(error||!data)throw new Error(error?.message||localized('حسابك ليس عضوًا نشطًا في الأكاديمية.','Your account is not an active academy member.'))
 return data
}

function requestKeyFor(academyId:string,userId:string,sessionId:string,payload:string):{key:string;storageKey:string}{
 const storageKey='wird-postponement-idempotency-v1:'+academyId+':'+userId+':'+sessionId
 try{
  const raw=localStorage.getItem(storageKey)
  const existing=raw?JSON.parse(raw) as {key?:string;payload?:string}:null
  if(existing?.key&&uuidPattern.test(existing.key)&&existing.payload===payload)return {key:existing.key,storageKey}
  const key=crypto.randomUUID()
  localStorage.setItem(storageKey,JSON.stringify({key,payload}))
  return {key,storageKey}
 }catch{return {key:crypto.randomUUID(),storageKey}}
}

export async function createAcademyPostponementRequest(input:{sessionId:string;proposedDate:string;proposedTime:string;academyTimezone:string;reason:string}):Promise<CreatedPostponement>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const membership=await loadActiveMembership(client,config.academyId,user.id)
 try{assertPostponementRole(membership,'student')}catch{throw new Error(localized('طلب التأجيل متاح لحساب الطالب فقط.','Only an active student account can request a postponement.'))}
 const {data:student,error:studentError}=await client.from('students').select('id')
  .eq('academy_id',config.academyId).eq('membership_id',membership.id).maybeSingle()
 if(studentError||!student?.id)throw new Error(studentError?.message||localized('لم يتم العثور على ملف الطالب النشط.','The active student profile could not be found.'))
 const {data:session,error:sessionError}=await client.from('sessions').select('id,student_id,status')
  .eq('academy_id',config.academyId).eq('id',input.sessionId).maybeSingle()
 if(sessionError||!session)throw new Error(sessionError?.message||localized('الحصة غير موجودة في هذه الأكاديمية.','The class was not found in this academy.'))
 try{assertStudentOwnsPlannedSession(session,student.id)}catch{throw new Error(localized('يمكنك طلب تأجيل حصصك المجدولة فقط.','You can only request a change to your own planned classes.'))}
 const proposedStartsAt=academyLocalDateTimeToUtc(input.proposedDate+'T'+input.proposedTime,input.academyTimezone)
 const reason=input.reason.trim()
 if(!reason)throw new Error(localized('اكتب سبب طلب التأجيل.','Enter a reason for the postponement request.'))
 const flightKey=postponementFlightKey(config.academyId,user.id,input.sessionId)
 const inFlight=createFlights.get(flightKey)
 if(inFlight)return inFlight
 const {key,storageKey}=requestKeyFor(config.academyId,user.id,input.sessionId,JSON.stringify([proposedStartsAt,reason]))
 const operation=(async()=>{
  const {data,error}=await client.rpc('create_postponement_request',{
   p_academy_id:config.academyId,p_session_id:input.sessionId,
   p_proposed_starts_at:proposedStartsAt,p_reason:reason,p_client_request_key:key,
  })
  if(error)throw new Error(error.message||localized('تعذر إرسال طلب التأجيل. حاول مرة أخرى.','Could not submit the postponement request. Please retry.'))
  const row=Array.isArray(data)?data[0]:data
  if(!row?.request_id||!row?.request_created_at)throw new Error(localized('لم يصل تأكيد حفظ الطلب من الخادم. أعد المحاولة.','The server did not confirm the saved request. Please retry.'))
  try{const saved=JSON.parse(localStorage.getItem(storageKey)||'null');if(saved?.key===key)localStorage.removeItem(storageKey)}catch{/* The server-side key remains authoritative if browser storage is unavailable. */}
  return {id:String(row.request_id),createdAt:String(row.request_created_at)}
 })()
 createFlights.set(flightKey,operation)
 try{return await operation}
 finally{if(createFlights.get(flightKey)===operation)createFlights.delete(flightKey)}
}

export async function decideAcademyPostponementRequest(input:{id:string;decision:'approved'|'rejected';note:string}):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول بحساب الإدارة.','Sign in with an administrator account.'));
 const membership=await loadActiveMembership(client,config.academyId,user.id)
 try{assertPostponementRole(membership,'admin')}catch{throw new Error(localized('اعتماد طلبات التأجيل متاح لإدارة الأكاديمية فقط.','Only an active academy administrator can decide postponement requests.'))}
 if(input.decision!=='approved'&&input.decision!=='rejected')throw new Error(localized('قرار التأجيل غير صالح.','Invalid postponement decision.'))
 const {data,error}=await client.rpc('decide_postponement_request',{
  p_academy_id:config.academyId,p_request_id:input.id,p_decision:input.decision,p_note:input.note.trim()||null,
 })
 if(error||data!==input.decision)throw new Error(error?.message||localized('تعذر حفظ قرار الإدارة ذريًا. لم يتم تغيير موعد الحصة.','The administrator decision could not be saved atomically. The class schedule was not changed.'))
}

export async function loadAcademyPostponements(
 sessions:Array<{id:string;studentId?:string;title:string;date:string;time:string}>,
 people:Array<{id:string;authUserId?:string;name:string}>,
 academyTimezone:string
):Promise<AcademyWorkspaceSnapshot['postponements']>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول لعرض طلبات التأجيل.','Sign in to view postponement requests.'));
 const {data,error}=await client.from('postponement_requests')
  .select('id,session_id,requested_by,proposed_starts_at,reason,status,decision_note,created_at')
  .eq('academy_id',config.academyId).order('created_at',{ascending:false});
 if(error)throw new Error(error.message||localized('تعذر تحميل طلبات التأجيل.','Could not load postponement requests.'));
 const sessionsById=new Map(sessions.map(session=>[session.id,session]));
 const peopleByAuthId=new Map(people.filter(person=>person.authUserId).map(person=>[person.authUserId!,person]));
 const academyDateTime=(value:string)=>{
  const instant=new Date(value);if(!Number.isFinite(instant.getTime()))throw new Error(localized('موعد الحصة غير صالح.','The class time is invalid.'));
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:academyTimezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(instant);
  const part=(type:string)=>parts.find(item=>item.type===type)?.value||'';
  return {date:part('year')+'-'+part('month')+'-'+part('day'),time:part('hour')+':'+part('minute')};
 };
 return (data||[]).map((r:any)=>{
  const session=sessionsById.get(r.session_id);
  const student=peopleByAuthId.get(r.requested_by)||people.find(person=>person.id===session?.studentId);
  const proposed=r.proposed_starts_at?academyDateTime(r.proposed_starts_at):{date:session?.date||'',time:session?.time||''};
  return {id:r.id,sessionId:r.session_id,student:student?.name||localized('طالب','Student'),studentId:session?.studentId,sessionTitle:session?.title||localized('حصة','Class'),originalDate:session?.date||'',originalTime:session?.time||'',proposedDate:proposed.date,proposedTime:proposed.time,reason:r.reason||'',status:r.status,reviewNote:r.decision_note||'',createdAt:r.created_at};
 });
}
