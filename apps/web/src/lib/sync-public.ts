import { getClient, localized, readConfig, waitForAcademyAuthSession } from './sync'

export type PublicInquiry={id:string;requestType:'placement'|'contact';fullName:string;contact:string;requestedLevel:'beginner'|'intermediate'|'advanced'|null;message:string;status:'pending'|'contacted'|'reviewed'|'closed';reviewedBy:string|null;reviewedAt:string|null;createdAt:string};
export type PublicHomeDailyEvent={eventDate:string;eventKey:'home_view'|'login_cta'|'placement_start'|'placement_submit'|'contact_submit'|'faq_open'|'plan_interaction';eventCount:number};

export async function submitPublicInquiry(input:{requestType:'placement'|'contact';fullName:string;contact:string;requestedLevel?:'beginner'|'intermediate'|'advanced';message?:string}):Promise<string>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const {data,error}=await getClient(config).rpc('submit_public_inquiry',{p_academy_id:config.academyId,p_request_type:input.requestType,p_full_name:input.fullName.trim(),p_contact:input.contact.trim(),p_requested_level:input.requestedLevel??null,p_message:input.message??''});
 if(error)throw new Error(error.message);
 if(typeof data!=='string')throw new Error('The inquiry service returned no request identifier.');
 return data;
}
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
export async function recordPublicHomeEvent(eventKey:PublicHomeDailyEvent['eventKey']):Promise<void>{
 if(import.meta.env.VITE_PUBLIC_HOME_ANALYTICS_ENABLED!=='true')return;
 const config=readConfig();if(!config)return;
 const {error}=await getClient(config).rpc('record_public_home_event',{p_academy_id:config.academyId,p_event_key:eventKey});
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

export type AcademyPlan = {id:string;name:string;description:string;billingMode:'monthly'|'per_session';price:number;currency:string;sessionsIncluded:number|null;durationDays:number;services:string[];features:string[];isActive:boolean;isFeatured:boolean;sortOrder:number};
const PUBLIC_PLANS_CACHE_PREFIX='wird:public-plans:v1:';
const PUBLIC_PLANS_CACHE_MAX_AGE_MS=24*60*60*1000;
type PublicPlansCacheSnapshot={plans:AcademyPlan[];savedAt:number};
function isCachedPublicPlan(value:any):value is AcademyPlan{
 return Boolean(value&&typeof value.id==='string'&&typeof value.name==='string'&&Number.isFinite(value.price)&&value.price>0&&typeof value.currency==='string'&&/^[A-Z]{3}$/.test(value.currency)&&Number.isFinite(value.durationDays)&&Array.isArray(value.services)&&Array.isArray(value.features));
}
export function readCachedPublicPlansSnapshot(academyId?:string):PublicPlansCacheSnapshot{
 const id=academyId||readConfig()?.academyId;
 if(!id||typeof window==='undefined')return {plans:[],savedAt:0};
 const key=PUBLIC_PLANS_CACHE_PREFIX+id;
 try{
  const raw=window.localStorage.getItem(key);if(!raw)return {plans:[],savedAt:0};
  const parsed=JSON.parse(raw),savedAt=Number(parsed?.savedAt);
  if(!Number.isFinite(savedAt)||savedAt<=0||savedAt>Date.now()+60000||Date.now()-savedAt>PUBLIC_PLANS_CACHE_MAX_AGE_MS||!Array.isArray(parsed?.plans)){
   window.localStorage.removeItem(key);return {plans:[],savedAt:0};
  }
  return {plans:parsed.plans.filter(isCachedPublicPlan),savedAt};
 }catch{return {plans:[],savedAt:0}}
}
export function readCachedPublicPlans(academyId?:string):AcademyPlan[]{return readCachedPublicPlansSnapshot(academyId).plans}
function writeCachedPublicPlans(academyId:string,plans:AcademyPlan[]):void{
 if(typeof window==='undefined')return;
 try{
  const previous=readCachedPublicPlansSnapshot(academyId).savedAt;
  window.localStorage.setItem(PUBLIC_PLANS_CACHE_PREFIX+academyId,JSON.stringify({savedAt:Math.max(Date.now(),previous+1),plans}));
 }catch{}
}
async function plansRpc(c:ReturnType<typeof getClient>){
 const retryDelays=[500];
 for(let attempt=0;;attempt++){
  const result=await c.rpc('public_academy_plans',{p_academy_slug:'wird-academy'});
  if(!result.error||result.error.code!=='57014'||attempt>=retryDelays.length)return result;
  await new Promise(resolve=>setTimeout(resolve,retryDelays[attempt]));
 }
}
export async function loadAcademyPlans(activeOnly=false):Promise<AcademyPlan[]>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);
 let data:any[]|null=null;
 if(activeOnly){
  let result:any;
  try{result=await plansRpc(client)}
  catch(error){
   const cached=readCachedPublicPlansSnapshot(config.academyId).plans;
   if(cached.length)return cached;
   throw error;
  }
  if(result.error){
   const cached=readCachedPublicPlansSnapshot(config.academyId).plans;
   if(cached.length)return cached;
   throw new Error(result.error.message);
  }
  data=result.data||[];
 }else{
  await waitForAcademyAuthSession();
  const {data:authData,error:authError}=await client.auth.getUser();
  if(authError||!authData.user)throw new Error(localized('سجّل الدخول لإدارة الباقات.','Sign in to manage academy plans.'));
  const result=await client.from('plans').select('id,name,description,billing_mode,price,currency,sessions_included,duration_days,services,features,is_active,is_featured,sort_order').eq('academy_id',config.academyId).order('sort_order').order('created_at');
  if(result.error)throw new Error(result.error.message);
  data=result.data||[];
 }
 const plans:AcademyPlan[]=(data||[]).map((p:any)=>({id:p.id,name:p.name,description:p.description||'',billingMode:p.billing_mode||'per_session',price:Number(p.price),currency:p.currency||'EGP',sessionsIncluded:p.sessions_included,durationDays:p.duration_days||30,services:Array.isArray(p.services)?p.services:[],features:Array.isArray(p.features)?p.features:[],isActive:p.is_active===undefined?true:Boolean(p.is_active),isFeatured:Boolean(p.is_featured),sortOrder:Number(p.sort_order||0)}));
 // A zero price is the unconfigured admin draft default, never a public promise of free service.
 if(activeOnly){
  const publicPlans=plans.filter(plan=>plan.price>0&&/^[A-Z]{3}$/.test(plan.currency));
  writeCachedPublicPlans(config.academyId,publicPlans);
  return publicPlans;
 }
 return plans;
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
