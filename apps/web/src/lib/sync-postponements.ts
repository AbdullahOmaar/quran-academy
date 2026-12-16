import { getClient, localized, readConfig, type AcademyWorkspaceSnapshot } from './sync'
import { academyLocalDateTimeToUtc } from './timezone'

export async function createAcademyPostponementRequest(input:{sessionId:string;proposedDate:string;proposedTime:string;academyTimezone:string;reason:string}):Promise<{id:string;createdAt:string}>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const proposedStartsAt=academyLocalDateTimeToUtc(input.proposedDate+'T'+input.proposedTime,input.academyTimezone);
 const {data,error}=await client.from('postponement_requests').insert({academy_id:config.academyId,session_id:input.sessionId,requested_by:user.id,proposed_starts_at:proposedStartsAt,reason:input.reason.trim()}).select('id,created_at').single();
 if(error||!data?.id)throw new Error(error?.message||localized('تعذر إرسال طلب التأجيل.','Could not submit the postponement request.'));
 return {id:String(data.id),createdAt:String(data.created_at)};
}

export async function decideAcademyPostponementRequest(input:{id:string;decision:'approved'|'rejected';note:string}):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('سجّل الدخول بحساب الإدارة.','Sign in with an administrator account.'));
 const {data:request,error:requestReadError}=await client.from('postponement_requests').select('id,session_id,proposed_starts_at,status').eq('academy_id',config.academyId).eq('id',input.id).eq('status','pending').single();
 if(requestReadError||!request)throw new Error(requestReadError?.message||localized('الطلب غير موجود أو تمت مراجعته بالفعل.','The request was not found or has already been reviewed.'));
 let previousSession:{starts_at:string;ends_at:string}|null=null;
 if(input.decision==='approved'){
  if(!request.proposed_starts_at)throw new Error(localized('لا يوجد موعد بديل صالح في الطلب.','The request has no valid proposed time.'));
  const {data:session,error:sessionReadError}=await client.from('sessions').select('starts_at,ends_at').eq('academy_id',config.academyId).eq('id',request.session_id).single();
  if(sessionReadError||!session)throw new Error(sessionReadError?.message||localized('تعذر العثور على الحصة المرتبطة بالطلب.','Could not find the class for this request.'));
  previousSession={starts_at:String(session.starts_at),ends_at:String(session.ends_at)};
  const durationMs=new Date(previousSession.ends_at).getTime()-new Date(previousSession.starts_at).getTime();
  const proposedMs=new Date(request.proposed_starts_at).getTime();
  if(!Number.isFinite(durationMs)||durationMs<=0||!Number.isFinite(proposedMs))throw new Error(localized('بيانات توقيت الحصة غير صالحة.','The class timing data is invalid.'));
  const {error:moveError}=await client.from('sessions').update({starts_at:new Date(proposedMs).toISOString(),ends_at:new Date(proposedMs+durationMs).toISOString()}).eq('academy_id',config.academyId).eq('id',request.session_id);
  if(moveError)throw new Error(moveError.message||localized('تعذر تحديث موعد الحصة.','Could not update the class time.'));
 }
 const {data:updated,error:updateError}=await client.from('postponement_requests').update({status:input.decision,reviewed_by:user.id,reviewed_at:new Date().toISOString(),decision_note:input.note.trim()||null}).eq('academy_id',config.academyId).eq('id',input.id).eq('status','pending').select('id').maybeSingle();
 if(updateError||!updated?.id){
  if(previousSession)await client.from('sessions').update(previousSession).eq('academy_id',config.academyId).eq('id',request.session_id);
  throw new Error(updateError?.message||localized('تعذر حفظ قرار الإدارة. أُعيد الموعد السابق إن أمكن.','Could not save the administrator decision. The original class time was restored if possible.'));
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
 const {data,error}=await client.from('postponement_requests').select('id,session_id,requested_by,proposed_starts_at,reason,status,decision_note,created_at').eq('academy_id',config.academyId).order('created_at',{ascending:false});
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
