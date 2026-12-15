begin;
alter table quran_academy.plans
 add column if not exists description text not null default '',
 add column if not exists duration_days integer not null default 30,
 add column if not exists services jsonb not null default '[]'::jsonb,
 add column if not exists features jsonb not null default '[]'::jsonb,
 add column if not exists sort_order integer not null default 0,
 add column if not exists is_featured boolean not null default false,
 add column if not exists updated_at timestamptz not null default now();
alter table quran_academy.plans
 add constraint plans_duration_days_positive check(duration_days>0),
 add constraint plans_services_array check(jsonb_typeof(services)='array'),
 add constraint plans_features_array check(jsonb_typeof(features)='array');
alter table quran_academy.subscriptions
 add column if not exists sessions_remaining integer,
 add column if not exists sessions_total integer,
 add column if not exists assigned_by uuid references quran_academy.profiles(id),
 add column if not exists updated_at timestamptz not null default now();
update quran_academy.subscriptions s set sessions_total=p.sessions_included,sessions_remaining=p.sessions_included
from quran_academy.plans p where p.id=s.plan_id and p.sessions_included is not null and s.sessions_total is null;
create index if not exists plans_public_order_idx on quran_academy.plans(academy_id,is_active,sort_order,created_at);
create index if not exists subscriptions_student_status_idx on quran_academy.subscriptions(academy_id,student_id,status,ends_on);
create or replace function quran_academy.admin_assign_plan(p_academy_id uuid,p_student_id uuid,p_plan_id uuid,p_starts_on date default current_date)
returns uuid language plpgsql security invoker set search_path='' as $$
declare v_plan quran_academy.plans%rowtype; v_subscription uuid; v_end date;
begin
 if not private.is_academy_admin(p_academy_id) then raise exception using errcode='42501',message='academy admin access required'; end if;
 select * into v_plan from quran_academy.plans where id=p_plan_id and academy_id=p_academy_id and is_active;
 if not found then raise exception using errcode='22023',message='active plan not found'; end if;
 if not exists(select 1 from quran_academy.students where id=p_student_id and academy_id=p_academy_id and is_active) then raise exception using errcode='22023',message='active student not found'; end if;
 v_end:=p_starts_on+v_plan.duration_days-1;
 insert into quran_academy.subscriptions(academy_id,student_id,plan_id,starts_on,ends_on,status,sessions_total,sessions_remaining,assigned_by)
 values(p_academy_id,p_student_id,p_plan_id,p_starts_on,v_end,'active',v_plan.sessions_included,v_plan.sessions_included,(select auth.uid()))
 returning id into v_subscription;
 insert into quran_academy.audit_logs(academy_id,actor_id,action,entity_type,entity_id,after_data)
 values(p_academy_id,(select auth.uid()),'subscription.assigned','subscription',v_subscription,jsonb_build_object('student_id',p_student_id,'plan_id',p_plan_id,'sessions_total',v_plan.sessions_included,'ends_on',v_end));
 return v_subscription;
end;$$;
create or replace function quran_academy.admin_consume_subscription_session(p_academy_id uuid,p_student_id uuid,p_session_id uuid default null,p_reason text default 'completed session')
returns table(subscription_id uuid,sessions_remaining integer)
language plpgsql security invoker set search_path='' as $$
declare v_sub quran_academy.subscriptions%rowtype;
begin
 if not private.is_academy_admin(p_academy_id) then raise exception using errcode='42501',message='academy admin access required'; end if;
 if p_session_id is not null and not exists(select 1 from quran_academy.sessions where id=p_session_id and academy_id=p_academy_id and student_id=p_student_id) then
  raise exception using errcode='22023',message='session does not belong to student';
 end if;
 select * into v_sub from quran_academy.subscriptions
 where academy_id=p_academy_id and student_id=p_student_id and status='active'
 and starts_on<=current_date and (ends_on is null or ends_on>=current_date)
 and (sessions_remaining is null or sessions_remaining>0)
 order by ends_on asc nulls last,created_at asc for update limit 1;
 if not found then raise exception using errcode='P0002',message='no active subscription with remaining sessions'; end if;
 if v_sub.sessions_remaining is not null then
  update quran_academy.subscriptions set sessions_remaining=sessions_remaining-1,updated_at=now() where id=v_sub.id returning quran_academy.subscriptions.sessions_remaining into v_sub.sessions_remaining;
  insert into quran_academy.session_credits(academy_id,student_id,session_id,credit_delta,reason,created_by)
  values(p_academy_id,p_student_id,p_session_id,-1,left(coalesce(p_reason,'completed session'),200),(select auth.uid()));
 end if;
 insert into quran_academy.audit_logs(academy_id,actor_id,action,entity_type,entity_id,after_data)
 values(p_academy_id,(select auth.uid()),'subscription.session_consumed','subscription',v_sub.id,jsonb_build_object('student_id',p_student_id,'session_id',p_session_id,'sessions_remaining',v_sub.sessions_remaining));
 return query select v_sub.id,v_sub.sessions_remaining;
end;$$;
revoke all on function quran_academy.admin_assign_plan(uuid,uuid,uuid,date) from public,anon;
revoke all on function quran_academy.admin_consume_subscription_session(uuid,uuid,uuid,text) from public,anon;
grant execute on function quran_academy.admin_assign_plan(uuid,uuid,uuid,date) to authenticated;
grant execute on function quran_academy.admin_consume_subscription_session(uuid,uuid,uuid,text) to authenticated;
commit;