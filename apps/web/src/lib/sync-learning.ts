import { academyLocalDateRangeToUtc, academyLocalDateTimeToUtc } from './timezone'
import { getClient, localized, readConfig, waitForAcademyAuthSession } from './sync'

// LOOP-1304 learning modules: all reads/writes stay tenant-scoped and are
// additionally constrained by the database's authenticated RLS policies.
export type LearningContest = {id:string;title:string;description:string|null;startsAt:string;endsAt:string;status:string;scoringRule:string;academyTimezone:string|null;cancelReason:string|null;completedAt:string|null;cancelledAt:string|null};
export type LearningAudio = {id:string;academyId:string;title:string;reciter:string;surahId:number|null;riwayahCode:string|null;audioUrl:string;durationSeconds:number|null;sourceName:string|null;licenseNote:string|null;isPublished:boolean};
export type LearningHomeworkReview = {id:string;submissionVersion:number;decision:'reviewed'|'needs_revision';feedback:string;createdAt:string};
export type LearningHomework = {id:string;studentId:string;teacherId:string;title:string;instructions:string|null;dueAt:string;academyTimezone:string;isLate:boolean;status:string;submission?:{id:string;submissionText:string|null;attachmentUrl:string|null;submittedAt:string;status:string;feedback:string|null;version:number;reviews:LearningHomeworkReview[]}};
export type LearningReport = {id:string;studentId:string;periodStart:string;periodEnd:string;generatedAt:string;attendanceRate:number|null;completedSessions:number;approvedRecords:number;homeworkSubmitted:number;homeworkOverdue:number;summary:Record<string,unknown>};

function getLearningContext():{client:any;academyId:string;user:any}{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة التعليمية غير مهيأة في هذه البيئة.','Learning sync is not configured in this environment.'));
 const client=getClient(config);
 return {client,academyId:config.academyId,user:null};
}
export async function loadLearningContests():Promise<LearningContest[]>{
 const {client,academyId}=getLearningContext();
 const [contests,academy]=await Promise.all([
  client.from('memorization_contests').select('id,title,description,starts_at,ends_at,status,scoring_rule,cancel_reason,completed_at,cancelled_at').eq('academy_id',academyId).order('starts_at',{ascending:false}).limit(100),
  client.from('academies').select('timezone').eq('id',academyId).single()
 ]);
 if(contests.error)throw new Error(contests.error.message);
 if(academy.error)throw new Error(academy.error.message);
 return (contests.data||[]).map((r:any)=>({id:r.id,title:r.title,description:r.description,startsAt:r.starts_at,endsAt:r.ends_at,status:r.status,scoringRule:r.scoring_rule,academyTimezone:academy.data?.timezone||null,cancelReason:r.cancel_reason,completedAt:r.completed_at,cancelledAt:r.cancelled_at}));
}
export async function saveLearningContest(input:{title:string;description:string;startsAtLocal:string;endsAtLocal:string;status:'draft'|'published'}):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {data:academy,error:timezoneError}=await client.from('academies').select('timezone').eq('id',academyId).single();
 if(timezoneError)throw new Error(timezoneError.message);
 if(!academy?.timezone)throw new Error(localized('المنطقة الزمنية للأكاديمية غير مهيأة.','The academy timezone is not configured.'));
 const startsAt=academyLocalDateTimeToUtc(input.startsAtLocal,academy.timezone);
 const endsAt=academyLocalDateTimeToUtc(input.endsAtLocal,academy.timezone);
 if(endsAt<=startsAt)throw new Error(localized('نهاية المسابقة يجب أن تكون بعد بدايتها.','Contest end must be after its start.'));
 const {error}=await client.from('memorization_contests').insert({academy_id:academyId,title:input.title.trim(),description:input.description.trim()||null,starts_at:startsAt,ends_at:endsAt,status:input.status,created_by:user.id});
 if(error)throw new Error(error.message);
}
export async function setLearningContestStatus(id:string,status:'published'|'completed'|'cancelled',cancelReason=''):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('set_memorization_contest_status',{p_contest_id:id,p_status:status,p_cancel_reason:cancelReason.trim()||null});
 if(error)throw new Error(error.message);
}
export async function joinLearningContest(contestId:string):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('join_memorization_contest',{p_contest_id:contestId});
 if(error)throw new Error(error.message);
}
export async function loadLearningContestEntries():Promise<Array<{id:string;contestId:string;studentId:string;score:number|null;teacherNote:string|null;reviewedAt:string|null}>>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('memorization_contest_entries_safe').select('id,contest_id,student_id,score,teacher_note,reviewed_at').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(300);if(error)throw new Error(error.message);return (data||[]).map((r:any)=>({id:r.id,contestId:r.contest_id,studentId:r.student_id,score:r.score===null?null:Number(r.score),teacherNote:r.teacher_note,reviewedAt:r.reviewed_at}));
}
export async function reviewLearningContestEntry(id:string,score:number,note:string):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('review_memorization_contest_entry',{p_entry_id:id,p_score:score,p_teacher_note:note.trim()||null});
 if(error)throw new Error(error.message);
}
export async function loadLearningAudio():Promise<LearningAudio[]>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('recitation_audio').select('id,academy_id,title,reciter,surah_id,riwayah_code,audio_url,duration_seconds,source_name,license_note,is_published').eq('academy_id',academyId).order('created_at',{ascending:false}).limit(200);if(error)throw new Error(error.message);return (data||[]).map((r:any)=>({id:r.id,academyId:r.academy_id,title:r.title,reciter:r.reciter,surahId:r.surah_id,riwayahCode:r.riwayah_code,audioUrl:r.audio_url,durationSeconds:r.duration_seconds,sourceName:r.source_name,licenseNote:r.license_note,isPublished:r.is_published}));
}
export type LearningAudioCatalogOptions={surahs:{id:number;nameAr:string;ayahCount:number}[];riwayat:{code:string;nameAr:string;nameEn:string|null}[]};
export async function loadLearningAudioCatalogOptions():Promise<LearningAudioCatalogOptions>{
 const {client}=getLearningContext();
 const [surahsResult,riwayatResult]=await Promise.all([
  client.from('quran_surahs').select('id,name_ar,ayah_count').order('id',{ascending:true}),
  client.from('riwayat').select('code,name_ar,name_en').eq('is_active',true).order('name_ar',{ascending:true})
 ]);
 if(surahsResult.error)throw new Error(surahsResult.error.message);if(riwayatResult.error)throw new Error(riwayatResult.error.message);
 return {surahs:(surahsResult.data||[]).map((row:any)=>({id:row.id,nameAr:row.name_ar,ayahCount:row.ayah_count})),riwayat:(riwayatResult.data||[]).map((row:any)=>({code:row.code,nameAr:row.name_ar,nameEn:row.name_en}))};
}
export async function saveLearningAudio(input:{title:string;reciter:string;surahId:number|null;riwayahCode:string|null;audioUrl:string;durationSeconds:number|null;sourceName:string;licenseNote:string;isPublished:boolean}):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 let url:URL;try{url=new URL(input.audioUrl)}catch{throw new Error(localized('أدخل رابط صوت صالحًا.','Enter a valid audio URL.'))}if(url.protocol!=='https:')throw new Error(localized('رابط الصوت يجب أن يكون آمنًا (HTTPS).','Audio URL must use HTTPS.'));
 if(!input.sourceName.trim()||!input.licenseNote.trim())throw new Error(localized('أدخل مصدر التلاوة وبيان الإذن أو الترخيص.','Provide the recording source and permission or license details.'));
 if(input.durationSeconds!==null&&(!Number.isInteger(input.durationSeconds)||input.durationSeconds<=0))throw new Error(localized('أدخل مدة صحيحة بالثواني.','Enter a valid duration in seconds.'));
 const {error}=await client.from('recitation_audio').insert({academy_id:academyId,title:input.title.trim(),reciter:input.reciter.trim(),surah_id:input.surahId,riwayah_code:input.riwayahCode,audio_url:url.toString(),duration_seconds:input.durationSeconds,source_name:input.sourceName.trim(),license_note:input.licenseNote.trim(),is_published:input.isPublished,created_by:user.id});if(error)throw new Error(error.message);
}
export async function loadLearningHomework(studentId?:string):Promise<LearningHomework[]>{
 // Resolve and verify the caller's JWT before creating the private PostgREST query.
 // This avoids issuing the view read while Supabase Auth is still restoring the session.
 const config=readConfig();if(!config)throw new Error(localized('المزامنة التعليمية غير مهيأة في هذه البيئة.','Learning sync is not configured in this environment.'));
 const client=getClient(config);
 await waitForAcademyAuthSession();
 const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error(localized('تعذر استعادة حسابك قبل تحميل الواجبات. سجّل الدخول مجددًا.','Your authenticated account could not be restored before loading homework. Sign in again.'));
 const academyId=config.academyId;
 const assignmentsQuery=client.from('homework_assignments_with_state').select('id,student_id,teacher_id,title,instructions,due_at,lifecycle_status,academy_timezone,is_late,submission_id,submission_text,attachment_url,submitted_at,submission_status,submission_feedback,submission_version').eq('academy_id',academyId);
 const scopedAssignmentsQuery=studentId?assignmentsQuery.eq('student_id',studentId):assignmentsQuery;
 const {data:assignments,error:assignmentError}=await scopedAssignmentsQuery.order('due_at',{ascending:true}).limit(300);
 if(assignmentError)throw new Error(assignmentError.message);
 const assignmentIds=(assignments||[]).map((row:any)=>row.id);
 if(!assignmentIds.length)return [];
 // Submission details are returned by the RLS-scoped lifecycle view. Avoid a second
 // base-table read that can fall back to the anonymous PostgREST role during auth restore.
 const submissions=(assignments||[]).filter((row:any)=>row.submission_id).map((row:any)=>({id:row.submission_id,assignment_id:row.id,submission_text:row.submission_text,attachment_url:row.attachment_url,submitted_at:row.submitted_at,status:row.submission_status,feedback:row.submission_feedback,submission_version:row.submission_version}));
 const submissionIds=submissions.map((row:any)=>row.id);
 const {data:reviews,error:reviewError}=submissionIds.length
  ?await client.from('homework_review_events').select('id,submission_id,submission_version,decision,feedback,created_at').eq('academy_id',academyId).in('submission_id',submissionIds).order('created_at',{ascending:false})
  :{data:[],error:null};
 if(reviewError)throw new Error(reviewError.message);
 const reviewsBySubmission=new Map<string,LearningHomeworkReview[]>();
 for(const row of reviews||[]){const list=reviewsBySubmission.get(row.submission_id)||[];list.push({id:row.id,submissionVersion:row.submission_version,decision:row.decision,feedback:row.feedback,createdAt:row.created_at});reviewsBySubmission.set(row.submission_id,list)}
 const submissionByAssignment=new Map<string,any>((submissions||[]).map((row:any)=>[row.assignment_id,row]));
 return (assignments||[]).map((row:any)=>{const submission=submissionByAssignment.get(row.id);return {id:row.id,studentId:row.student_id,teacherId:row.teacher_id,title:row.title,instructions:row.instructions,dueAt:row.due_at,academyTimezone:row.academy_timezone||'UTC',isLate:Boolean(row.is_late),status:row.lifecycle_status,submission:submission?{id:submission.id,submissionText:submission.submission_text,attachmentUrl:submission.attachment_url,submittedAt:submission.submitted_at,status:submission.status,feedback:submission.feedback,version:submission.submission_version,reviews:reviewsBySubmission.get(submission.id)||[]}:undefined}});
}
export async function saveLearningHomework(input:{studentId:string;teacherId:string;title:string;instructions:string;dueAtLocal:string}):Promise<void>{
 const {client,academyId}=getLearningContext();
 const {data:academy,error:timezoneError}=await client.from('academies').select('timezone').eq('id',academyId).single();
 if(timezoneError)throw new Error(timezoneError.message);
 const dueAt=academyLocalDateTimeToUtc(input.dueAtLocal,academy?.timezone||'UTC');
 const {error}=await client.from('homework_assignments').insert({academy_id:academyId,student_id:input.studentId,teacher_id:input.teacherId,title:input.title.trim(),instructions:input.instructions.trim()||null,due_at:dueAt});
 if(error)throw new Error(error.message);
}
export async function submitLearningHomework(input:{assignmentId:string;text:string;attachmentUrl:string;idempotencyKey:string}):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('submit_homework_assignment',{p_assignment_id:input.assignmentId,p_submission_text:input.text.trim()||null,p_attachment_url:input.attachmentUrl.trim()||null,p_idempotency_key:input.idempotencyKey});
 if(error)throw new Error(error.message);
}
export async function reviewLearningHomework(submissionId:string,status:'reviewed'|'needs_revision',feedback:string,idempotencyKey:string):Promise<void>{
 const {client}=getLearningContext();
 const {error}=await client.rpc('review_homework_submission',{p_submission_id:submissionId,p_decision:status,p_feedback:feedback.trim(),p_idempotency_key:idempotencyKey});
 if(error)throw new Error(error.message);
}
export async function loadLearningReports():Promise<LearningReport[]>{
 const {client,academyId}=getLearningContext();const {data,error}=await client.from('periodic_student_reports').select('id,student_id,period_start,period_end,generated_at,attendance_rate,completed_sessions,approved_records,homework_submitted,homework_overdue,summary').eq('academy_id',academyId).order('period_end',{ascending:false}).limit(300);if(error)throw new Error(error.message);
 return (data||[]).map((r:any)=>({id:r.id,studentId:r.student_id,periodStart:r.period_start,periodEnd:r.period_end,generatedAt:r.generated_at,attendanceRate:r.attendance_rate===null?null:Number(r.attendance_rate),completedSessions:r.completed_sessions,approvedRecords:r.approved_records,homeworkSubmitted:r.homework_submitted,homeworkOverdue:r.homework_overdue,summary:r.summary||{}}));
}
export async function generateLearningReport(studentId:string,periodStart:string,periodEnd:string):Promise<void>{
 const {client,academyId}=getLearningContext();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول أولًا.','Sign in first.'));
 const {data:academy,error:timezoneError}=await client.from('academies').select('timezone').eq('id',academyId).single();
 if(timezoneError)throw new Error(timezoneError.message||localized('تعذر تحميل توقيت الأكاديمية.','Could not load the academy timezone.'));
 if(!academy?.timezone)throw new Error(localized('المنطقة الزمنية للأكاديمية غير مهيأة.','The academy timezone is not configured.'));
 const {startInclusiveUtc,endExclusiveUtc}=academyLocalDateRangeToUtc(periodStart,periodEnd,academy.timezone);
 const [{data:sessions,error:sessionError},{data:attendance,error:attendanceError},{data:records,error:recordError},{data:assignments,error:assignmentError},{data:submissions,error:submissionError}]=await Promise.all([
  client.from('sessions').select('id,status').eq('academy_id',academyId).eq('student_id',studentId).gte('starts_at',startInclusiveUtc).lt('starts_at',endExclusiveUtc),
  client.from('attendance').select('session_id,status').eq('academy_id',academyId).eq('student_id',studentId),
  client.from('learning_records').select('id,approval_status').eq('academy_id',academyId).eq('student_id',studentId).gte('created_at',startInclusiveUtc).lt('created_at',endExclusiveUtc),
  client.from('homework_assignments').select('id,due_at,status').eq('academy_id',academyId).eq('student_id',studentId).gte('created_at',startInclusiveUtc).lt('created_at',endExclusiveUtc),
  client.from('homework_submissions').select('id,assignment_id,submitted_at').eq('academy_id',academyId).eq('student_id',studentId).gte('submitted_at',startInclusiveUtc).lt('submitted_at',endExclusiveUtc)
 ]);
 for(const result of [sessionError,attendanceError,recordError,assignmentError,submissionError])if(result)throw new Error(result.message);
 const completed=(sessions||[]).filter((r:any)=>r.status==='completed');const completedIds=new Set(completed.map((r:any)=>r.id));
 const attended=(attendance||[]).filter((r:any)=>completedIds.has(r.session_id));const present=attended.filter((r:any)=>['present','late'].includes(r.status)).length;
 const submittedIds=new Set((submissions||[]).map((r:any)=>r.assignment_id));const overdue=(assignments||[]).filter((r:any)=>r.status==='assigned'&&new Date(r.due_at)<new Date(endExclusiveUtc)&&!submittedIds.has(r.id)).length;
 const payload={academy_id:academyId,student_id:studentId,period_start:periodStart,period_end:periodEnd,generated_by:user.id,summary:{attendanceTotal:attended.length,attendancePresent:present,recordCount:(records||[]).length},attendance_rate:attended.length?Math.round(present/attended.length*10000)/100:null,completed_sessions:completed.length,approved_records:(records||[]).filter((r:any)=>r.approval_status==='approved').length,homework_submitted:(submissions||[]).length,homework_overdue:overdue,generated_at:new Date().toISOString()};
 const {error}=await client.from('periodic_student_reports').upsert(payload,{onConflict:'academy_id,student_id,period_start,period_end'});if(error)throw new Error(error.message);
}


