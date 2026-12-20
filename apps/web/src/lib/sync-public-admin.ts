import { getClient, localized, readConfig, waitForAcademyAuthSession } from './sync'
import type { AcademyPlan } from './sync-public'

export type PublicInquiry={id:string;requestType:'placement'|'contact';fullName:string;contact:string;requestedLevel:'beginner'|'intermediate'|'advanced'|null;message:string;status:'pending'|'contacted'|'reviewed'|'closed';reviewedBy:string|null;reviewedAt:string|null;createdAt:string};
export type PublicHomeDailyEvent={eventDate:string;eventKey:'home_view'|'login_cta'|'placement_start'|'placement_submit'|'contact_submit'|'faq_open'|'plan_interaction';eventCount:number};

export async function loadPublicInquiries():Promise<PublicInquiry[]>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error('Admin sign-in required.');
 const {data,error}=await client.from('public_inquiries').select('id,request_type,full_name,contact,requested_level,message,status,reviewed_by,reviewed_at,created_at').eq('academy_id',config.academyId).order('created_at',{ascending:false}).limit(100);
 if(error)throw new Error(error.message);
 return (data||[]).map((row:any)=>({id:row.id,requestType:row.request_type,fullName:row.full_name,contact:row.contact,requestedLevel:row.requested_level,message:row.message||'',status:row.status,reviewedBy:row.reviewed_by,reviewedAt:row.reviewed_at,createdAt:row.created_at}));
}
export async function reviewPublicInquiry(id:string,status:PublicInquiry['status']):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);const {data:{user},error:authError}=await client.auth.getUser();
 if(authError||!user)throw new Error('Admin sign-in required.');
 const {error}=await client.from('public_inquiries').update({status,reviewed_by:user.id,reviewed_at:new Date().toISOString()}).eq('id',id).eq('academy_id',config.academyId);
 if(error)throw new Error(error.message);
}
export async function loadPublicHomeEvents():Promise<PublicHomeDailyEvent[]>{
 if(import.meta.env.VITE_PUBLIC_HOME_ANALYTICS_ENABLED!=='true')return [];
 const config=readConfig();if(!config)return [];
 const since=new Date(Date.now()-29*24*60*60*1000).toISOString().slice(0,10);
 const {data,error}=await getClient(config).from('public_home_daily_events').select('event_date,event_key,event_count').eq('academy_id',config.academyId).gte('event_date',since).order('event_date',{ascending:false});
 if(error)throw new Error(error.message);
 return (data||[]).map((row:any)=>({eventDate:row.event_date,eventKey:row.event_key,eventCount:Number(row.event_count||0)}));
}

export async function saveAcademyPlan(input:Omit<AcademyPlan,'id'> & {id?:string}):Promise<void>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);await waitForAcademyAuthSession();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول لإدارة الباقات.','Sign in to manage academy plans.'));const row={academy_id:config.academyId,name:input.name.trim(),description:input.description.trim(),billing_mode:input.billingMode,price:input.price,currency:input.currency,sessions_included:input.sessionsIncluded,duration_days:input.durationDays,services:input.services,features:input.features,is_active:input.isActive,is_featured:input.isFeatured,sort_order:input.sortOrder,updated_at:new Date().toISOString()};
 const {error}=input.id?await client.from('plans').update(row).eq('id',input.id).eq('academy_id',config.academyId):await client.from('plans').insert(row);
 if(error)throw new Error(error.message);
}
export async function assignAcademyPlan(studentId:string,planId:string,startsOn?:string):Promise<string>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const {data,error}=await getClient(config).rpc('admin_assign_plan',{p_academy_id:config.academyId,p_student_id:studentId,p_plan_id:planId,p_starts_on:startsOn||new Date().toISOString().slice(0,10)});
 if(error)throw new Error(error.message);return String(data);
}
export async function consumeAcademySession(studentId:string,sessionId?:string):Promise<{subscriptionId:string;sessionsRemaining:number|null}>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const {data,error}=await getClient(config).rpc('admin_consume_subscription_session',{p_academy_id:config.academyId,p_student_id:studentId,p_session_id:sessionId||null,p_reason:'completed session'});
 if(error)throw new Error(error.message);const row=Array.isArray(data)?data[0]:data;return {subscriptionId:String(row.subscription_id),sessionsRemaining:row.sessions_remaining==null?null:Number(row.sessions_remaining)};
}
export async function loadAcademySubscriptions():Promise<Array<{id:string;studentId:string;planId:string;planName:string;studentName:string;status:string;startsOn:string;endsOn:string|null;sessionsRemaining:number|null;sessionsTotal:number|null}>>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);await waitForAcademyAuthSession();const {data:{user},error:authError}=await client.auth.getUser();if(authError||!user)throw new Error(localized('سجّل الدخول لعرض الاشتراكات.','Sign in to view academy subscriptions.'));const [subs,students,plans]=await Promise.all([
  client.from('subscriptions').select('id,student_id,plan_id,status,starts_on,ends_on,sessions_remaining,sessions_total').eq('academy_id',config.academyId).order('created_at',{ascending:false}),
  client.from('students').select('id,membership_id').eq('academy_id',config.academyId),
  client.from('plans').select('id,name').eq('academy_id',config.academyId)
 ]);
 for(const result of [subs,students,plans])if(result.error)throw new Error(result.error.message);
 const studentIds=(students.data||[]).map((s:any)=>s.membership_id);const memberships=studentIds.length?await client.from('academy_memberships').select('id,user_id').in('id',studentIds):{data:[],error:null};if(memberships.error)throw new Error(memberships.error.message);
 const userIds=(memberships.data||[]).map((m:any)=>m.user_id);const profiles=userIds.length?await client.from('profiles').select('id,full_name').in('id',userIds):{data:[],error:null};if(profiles.error)throw new Error(profiles.error.message);
 const names=new Map((profiles.data||[]).map((p:any)=>[p.id,p.full_name]));const users=new Map((memberships.data||[]).map((m:any)=>[m.id,names.get(m.user_id)||'طالب']));const studentsById=new Map((students.data||[]).map((s:any)=>[s.id,users.get(s.membership_id)||'طالب']));const plansById=new Map((plans.data||[]).map((p:any)=>[p.id,p.name]));
 return (subs.data||[]).map((s:any)=>({id:s.id,studentId:s.student_id,planId:s.plan_id,planName:plansById.get(s.plan_id)||'باقة',studentName:studentsById.get(s.student_id)||'طالب',status:s.status,startsOn:s.starts_on,endsOn:s.ends_on,sessionsRemaining:s.sessions_remaining==null?null:Number(s.sessions_remaining),sessionsTotal:s.sessions_total==null?null:Number(s.sessions_total)}));
}
