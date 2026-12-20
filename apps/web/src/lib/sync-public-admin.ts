import { getClient, localized, readConfig } from './sync'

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
