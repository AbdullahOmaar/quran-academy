begin;
grant usage on schema quran_academy to anon;

create table if not exists quran_academy.public_inquiries (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 request_type text not null check(request_type in ('placement','contact')),
 full_name text not null check(char_length(btrim(full_name)) between 2 and 100),
 contact text not null check(char_length(btrim(contact)) between 6 and 120),
 requested_level text check(requested_level is null or requested_level in ('beginner','intermediate','advanced')),
 message text not null default '' check(char_length(message)<=500),
 status text not null default 'pending' check(status in ('pending','contacted','reviewed','closed')),
 reviewed_by uuid references quran_academy.profiles(id),
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 check((request_type='placement' and requested_level is not null) or request_type='contact'),
 check(request_type<>'contact' or char_length(btrim(message))>=3)
);
create index if not exists public_inquiries_admin_queue_idx
 on quran_academy.public_inquiries(academy_id,status,created_at desc);
create index if not exists public_inquiries_rate_limit_idx
 on quran_academy.public_inquiries(academy_id,lower(contact),created_at desc);
alter table quran_academy.public_inquiries enable row level security;
revoke all on quran_academy.public_inquiries from public,anon,authenticated;
grant select on quran_academy.public_inquiries to authenticated;
grant update(status,reviewed_by,reviewed_at) on quran_academy.public_inquiries to authenticated;
create policy public_inquiries_admin_read on quran_academy.public_inquiries
 for select to authenticated using(private.is_academy_admin(academy_id));
create policy public_inquiries_admin_review on quran_academy.public_inquiries
 for update to authenticated using(private.is_academy_admin(academy_id))
 with check(private.is_academy_admin(academy_id));

create or replace function quran_academy.submit_public_inquiry(
 p_academy_id uuid,
 p_request_type text,
 p_full_name text,
 p_contact text,
 p_requested_level text default null,
 p_message text default ''
) returns uuid
language plpgsql
security definer
set search_path=''
as $$
declare v_id uuid;
begin
 if p_request_type not in ('placement','contact') then
  raise exception using errcode='22023',message='invalid request type';
 end if;
 if length(btrim(coalesce(p_full_name,''))) not between 2 and 100
   or length(btrim(coalesce(p_contact,''))) not between 6 and 120
   or length(coalesce(p_message,''))>500 then
  raise exception using errcode='22023',message='invalid inquiry fields';
 end if;
 if p_request_type='placement' and p_requested_level not in ('beginner','intermediate','advanced') then
  raise exception using errcode='22023',message='invalid requested level';
 end if;
 if p_request_type='contact' and length(btrim(coalesce(p_message,'')))<3 then
  raise exception using errcode='22023',message='message is required';
 end if;
 if not exists(select 1 from quran_academy.academies a where a.id=p_academy_id) then
  raise exception using errcode='22023',message='academy not found';
 end if;
 if (select count(*) from quran_academy.public_inquiries i
     where i.academy_id=p_academy_id and lower(i.contact)=lower(btrim(p_contact))
       and i.created_at>now()-interval '24 hours')>=3 then
  raise exception using errcode='42900',message='inquiry rate limit reached';
 end if;
 insert into quran_academy.public_inquiries(academy_id,request_type,full_name,contact,requested_level,message)
 values(p_academy_id,p_request_type,btrim(p_full_name),btrim(p_contact),
   case when p_request_type='placement' then p_requested_level else null end,btrim(coalesce(p_message,'')))
 returning id into v_id;
 return v_id;
end;
$$;
revoke all on function quran_academy.submit_public_inquiry(uuid,text,text,text,text,text) from public;
grant execute on function quran_academy.submit_public_inquiry(uuid,text,text,text,text,text) to anon,authenticated;

create table if not exists quran_academy.public_home_daily_events (
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 event_date date not null default current_date,
 event_key text not null check(event_key in ('home_view','login_cta','placement_start','placement_submit','contact_submit','faq_open','plan_interaction')),
 event_count bigint not null default 0 check(event_count>=0),
 updated_at timestamptz not null default now(),
 primary key(academy_id,event_date,event_key)
);
alter table quran_academy.public_home_daily_events enable row level security;
revoke all on quran_academy.public_home_daily_events from public,anon,authenticated;
grant select on quran_academy.public_home_daily_events to authenticated;
create policy public_home_events_admin_read on quran_academy.public_home_daily_events
 for select to authenticated using(private.is_academy_admin(academy_id));

create or replace function quran_academy.record_public_home_event(p_academy_id uuid,p_event_key text)
returns void
language plpgsql
security definer
set search_path=''
as $$
begin
 if p_event_key not in ('home_view','login_cta','placement_start','placement_submit','contact_submit','faq_open','plan_interaction') then
  raise exception using errcode='22023',message='invalid event';
 end if;
 if not exists(select 1 from quran_academy.academies a where a.id=p_academy_id) then
  raise exception using errcode='22023',message='academy not found';
 end if;
 insert into quran_academy.public_home_daily_events(academy_id,event_date,event_key,event_count,updated_at)
 values(p_academy_id,current_date,p_event_key,1,now())
 on conflict(academy_id,event_date,event_key)
 do update set event_count=quran_academy.public_home_daily_events.event_count+1,updated_at=now();
end;
$$;
revoke all on function quran_academy.record_public_home_event(uuid,text) from public;
grant execute on function quran_academy.record_public_home_event(uuid,text) to anon,authenticated;

commit;


create or replace function quran_academy.public_academy_plans(p_academy_id uuid)
returns table(id uuid,name text,description text,price numeric,currency text,sessions_included integer,duration_days integer,services jsonb,features jsonb,is_featured boolean,sort_order integer)
language sql stable security definer set search_path=''
as $$
 select p.id,p.name,p.description,p.price,p.currency,p.sessions_included,p.duration_days,p.services,p.features,p.is_featured,p.sort_order
 from quran_academy.plans p
 where p.academy_id=p_academy_id and p.is_active
 order by p.sort_order,p.created_at;
$$;
revoke all on function quran_academy.public_academy_plans(uuid) from public;
grant execute on function quran_academy.public_academy_plans(uuid) to anon,authenticated;
