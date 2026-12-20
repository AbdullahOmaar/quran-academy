import { getClient, localized, readConfig, waitForAcademyAuthSession } from './sync'

export async function submitPublicInquiry(input:{requestType:'placement'|'contact';fullName:string;contact:string;requestedLevel?:'beginner'|'intermediate'|'advanced';message?:string}):Promise<string>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const {data,error}=await getClient(config).rpc('submit_public_inquiry',{p_academy_id:config.academyId,p_request_type:input.requestType,p_full_name:input.fullName.trim(),p_contact:input.contact.trim(),p_requested_level:input.requestedLevel??null,p_message:input.message??''});
 if(error)throw new Error(error.message);
 if(typeof data!=='string')throw new Error('The inquiry service returned no request identifier.');
 return data;
}
export async function recordPublicHomeEvent(eventKey:'home_view'|'login_cta'|'placement_start'|'placement_submit'|'contact_submit'|'faq_open'|'plan_interaction'):Promise<void>{
 if(import.meta.env.VITE_PUBLIC_HOME_ANALYTICS_ENABLED!=='true')return;
 const config=readConfig();if(!config)return;
 const {error}=await getClient(config).rpc('record_public_home_event',{p_academy_id:config.academyId,p_event_key:eventKey});
 if(error)throw new Error(error.message);
}
export type AcademyPlan = {id:string;name:string;description:string;billingMode:'monthly'|'per_session';price:number;currency:string;sessionsIncluded:number|null;durationDays:number;services:string[];features:string[];isActive:boolean;isFeatured:boolean;sortOrder:number};
const PUBLIC_PLANS_CACHE_PREFIX='wird:public-plans:v1:';
const PUBLIC_PLANS_CACHE_MAX_AGE_MS=86400000;
export function readCachedPublicPlansSnapshot(academyId=readConfig()?.academyId){
 try{
  const cached=JSON.parse(window.localStorage.getItem(PUBLIC_PLANS_CACHE_PREFIX+academyId)||'{}');
  return cached.savedAt>0&&Date.now()-cached.savedAt<=PUBLIC_PLANS_CACHE_MAX_AGE_MS&&Array.isArray(cached.plans)?cached:{plans:[],savedAt:0};
 }catch{return {plans:[],savedAt:0}}
}
function writeCachedPublicPlans(academyId:string,plans:AcademyPlan[]):void{
 try{window.localStorage.setItem(PUBLIC_PLANS_CACHE_PREFIX+academyId,JSON.stringify({savedAt:Date.now(),plans}))}catch{}
}
async function plansRpc(c:ReturnType<typeof getClient>){
 let r:any;
 for(let i=0;i<3;i++){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
  try{r=await c.rpc('public_academy_plans',{p_academy_slug:'wird-academy'}).abortSignal(controller.signal)}catch(error){r={error:{code:'FETCH_ERROR',name:(error as any).name,message:(error as any).message}}}finally{clearTimeout(timer)}
  const code=String(r?.error?.code||'').toUpperCase(),name=String(r?.error?.name||''),message=String(r?.error?.message||''),status=Number(r?.error?.status??0);
  const transportFailure=status===0||code==='FETCH_ERROR'||name==='AbortError'||name==='FetchError'||/failed to fetch|fetch failed|networkerror|net::err_failed|load failed|aborted/i.test(message);
  if(!r.error||!(code==='57014'||status>=500||transportFailure))return r;
  if(i<2)await new Promise(x=>setTimeout(x,500*(i+1)));
 }
 return r;
}
export async function loadAcademyPlans(activeOnly=false):Promise<AcademyPlan[]>{
 const config=readConfig();if(!config)throw new Error(localized('المزامنة السحابية غير مهيأة.','Cloud sync is not configured.'));
 const client=getClient(config);
 let data:any[]|null=null;
 if(activeOnly){
  const cached=readCachedPublicPlansSnapshot(config.academyId).plans;
  let result:any;
  try{result=await plansRpc(client);if(result.error)throw new Error(result.error.message)}catch(error){if(cached.length)return cached;throw error}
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
