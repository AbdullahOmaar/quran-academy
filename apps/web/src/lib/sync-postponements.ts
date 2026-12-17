import { getClient, localized, readConfig, type AcademyWorkspaceSnapshot } from './sync'
import { academyLocalDateTimeToUtc } from './timezone'
import { assertPostponementRole, assertStudentOwnsPlannedSession, isSamePendingPostponement, postponementFlightKey } from './postponement-guards.mjs'

type CreatedPostponement = { id: string; createdAt: string }
const createFlights = new Map<string, Promise<CreatedPostponement>>()

async function loadActiveMembership(client: ReturnType<typeof getClient>, academyId: string, userId: string) {
 const {data,error}=await client.from('academy_memberships').select('id,role,is_active')
  .eq('academy_id',academyId).eq('user_id',userId).eq('is_active',true).maybeSingle()
 if(error||!data)throw new Error(error?.message||localized('حسابك ليس عضوًا نشطًا في الأكاديمية.','Your account is not an active academy member.'))
 return data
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
 const key=postponementFlightKey(config.academyId,user.id,input.sessionId)
 const inFlight=createFlights.get(key)
 if(inFlight)return inFlight
 const operation=(async()=>{
  const {data:existing,error:existingError}=await client.from('postponement_requests')
   .select('id,created_at,proposed_starts_at,reason').eq('academy_id',config.academyId)
   .eq('session_id',input.sessionId).eq('requested_by',user.id).eq('status','pending')
   .order('created_at',{ascending:false}).limit(1).maybeSingle()
  if(existingError)throw new Error(existingError.message||localized('تعذر التحقق من طلب التأجيل السابق.','Could not check the previous postponement request.'))
  if(existing){
   if(isSamePendingPostponement(existing,proposedStartsAt,reason))return {id:String(existing.id),createdAt:String(existing.created_at)}
   throw new Error(localized('يوجد طلب تأجيل معلق لهذه الحصة بالفعل. انتظر قرار الإدارة أو حدّث الصفحة.','A postponement request is already pending for this class. Wait for the administrator or refresh the page.'))
  }
  const {data,error}=await client.from('postponement_requests').insert({
   academy_id:config.academyId,session_id:input.sessionId,requested_by:user.id,
   proposed_starts_at:proposedStartsAt,reason,
  }).select('id,created_at').single()
  if(error||!data?.id)throw new Error(error?.message||localized('تعذر إرسال طلب التأجيل.','Could not submit the postponement request.'))
  return {id:String(data.id),createdAt:String(data.created_at)}
 })()
 createFlights.set(key,operation)
 try{return await operation}
 finally{if(createFlights.get(key)===operation)createFlights.delete(key)}
}

export async function decideAcademyPostponementRequest(input:{id:string;decision:'approved'|'rejected';note:string}):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول بحساب الإدارة.','Sign in with an administrator account.'));
 const membership=await loadActiveMembership(client,config.academyId,user.id)
 try{assertPostponementRole(membership,'admin')}catch{throw new Error(localized('اعتماد طلبات التأجيل متاح لإدارة الأكاديمية فقط.','Only an active academy administrator can decide postponement requests.'))}
 if(input.decision!=='approved'&&input.decision!=='rejected')throw new Error(localized('قرار التأجيل غير صالح.','Invalid postponement decision.'))
 const {data:request,error:requestReadError}=await client.from('postponement_requests')
  .select('id,session_id,proposed_starts_at,status').eq('academy_id',config.academyId)
  .eq('id',input.id).eq('status','pending').single()
 if(requestReadError||!request)throw new Error(requestReadError?.message||localized('الطلب غير موجود أو تمت مراجعته بالفعل.','The request was not found or has already been reviewed.'))
 let previousSession:{starts_at:string;ends_at:string}|null=null
 let proposedStartsAt=''
 if(input.decision==='approved'){
  if(!request.proposed_starts_at)throw new Error(localized('لا يوجد موعد بديل صالح في الطلب.','The request has no valid proposed time.'))
  const {data:session,error:sessionReadError}=await client.from('sessions').select('starts_at,ends_at')
   .eq('academy_id',config.academyId).eq('id',request.session_id).single()
  if(sessionReadError||!session)throw new Error(sessionReadError?.message||localized('تعذر العثور على الحصة المرتبطة بالطلب.','Could not find the class for this request.'))
  previousSession={starts_at:String(session.starts_at),ends_at:String(session.ends_at)}
  const durationMs=new Date(previousSession.ends_at).getTime()-new Date(previousSession.starts_at).getTime()
  const proposedMs=new Date(request.proposed_starts_at).getTime()
  if(!Number.isFinite(durationMs)||durationMs<=0||!Number.isFinite(proposedMs))throw new Error(localized('بيانات توقيت الحصة غير صالحة.','The class timing data is invalid.'))
  proposedStartsAt=new Date(proposedMs).toISOString()
  const {data:moved,error:moveError}=await client.from('sessions').update({
   starts_at:proposedStartsAt,ends_at:new Date(proposedMs+durationMs).toISOString(),
  }).eq('academy_id',config.academyId).eq('id',request.session_id)
   .eq('starts_at',previousSession.starts_at).select('id').maybeSingle()
  if(moveError||!moved?.id)throw new Error(moveError?.message||localized('تغيّر موعد الحصة أثناء المراجعة. حدّث القائمة وحاول مرة أخرى.','The class schedule changed during review. Refresh the queue and try again.'))
 }
 const {data:updated,error:updateError}=await client.from('postponement_requests').update({
  status:input.decision,reviewed_by:user.id,reviewed_at:new Date().toISOString(),decision_note:input.note.trim()||null,
 }).eq('academy_id',config.academyId).eq('id',input.id).eq('status','pending').select('id').maybeSingle()
 if(updateError||!updated?.id){
  if(previousSession&&proposedStartsAt){
   const {data:rolledBack,error:rollbackError}=await client.from('sessions').update(previousSession)
    .eq('academy_id',config.academyId).eq('id',request.session_id).eq('starts_at',proposedStartsAt)
    .select('id').maybeSingle()
   if(rollbackError||!rolledBack?.id)throw new Error(localized('تعذر حفظ القرار، وتغيّر الموعد بالتزامن؛ حدّث الحصة وراجع حالتها قبل إعادة المحاولة.','The decision was not saved and the class changed concurrently. Refresh and verify the schedule before retrying.'))
  }
  throw new Error(updateError?.message||localized('تعذر حفظ قرار الإدارة. لم يتم اعتماد الطلب.','Could not save the administrator decision.'))
 }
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
