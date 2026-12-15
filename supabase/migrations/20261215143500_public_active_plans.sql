create or replace function quran_academy.public_academy_plans(p_academy_slug text)
returns table(id uuid,name text,description text,price numeric,currency text,sessions_included integer,duration_days integer,services jsonb,features jsonb,is_featured boolean,sort_order integer)
language sql stable security definer set search_path=''
as $$
 select p.id,p.name,p.description,p.price,p.currency,p.sessions_included,p.duration_days,p.services,p.features,p.is_featured,p.sort_order
 from quran_academy.plans p join quran_academy.academies a on a.id=p.academy_id
 where a.slug=p_academy_slug and p.is_active order by p.sort_order,p.created_at;
$$;
revoke all on function quran_academy.public_academy_plans(text) from public;
grant execute on function quran_academy.public_academy_plans(text) to anon,authenticated;