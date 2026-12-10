-- Seed demo academies + OS-180 isolation evidence (idempotent by fixed UUIDs)
insert into quran_academy.tenants(id,type,name) values
 ('11111111-1111-1111-1111-111111111111','academy','أكاديمية أ'),
 ('22222222-2222-2222-2222-222222222222','academy','أكاديمية ب')
on conflict (id) do nothing;
insert into quran_academy.branches(id,tenant_id,name) values
 ('11111111-1111-1111-1111-111111111112','11111111-1111-1111-1111-111111111111','فرع أ1'),
 ('22222222-2222-2222-2222-222222222223','22222222-2222-2222-2222-222222222222','فرع ب1')
on conflict (id) do nothing;
insert into quran_academy.persons(id,display_name) values
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1','الشيخ محمود حسن'),
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2','يوسف أحمد'),
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3','مريم خالد'),
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4','ولي أمر تجريبي')
on conflict (id) do nothing;
insert into quran_academy.user_accounts(person_id,auth_user_id) values
 ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1','bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1')
on conflict (person_id) do nothing;
insert into quran_academy.tenant_memberships(id,tenant_id,person_id,role,branch_scope_id) values
 ('cccccccc-cccc-cccc-cccc-ccccccccccc1','11111111-1111-1111-1111-111111111111','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1','teacher','11111111-1111-1111-1111-111111111112'),
 ('cccccccc-cccc-cccc-cccc-ccccccccccc2','22222222-2222-2222-2222-222222222222','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1','teacher',null),
 ('cccccccc-cccc-cccc-cccc-ccccccccccc3','11111111-1111-1111-1111-111111111111','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2','student',null),
 ('cccccccc-cccc-cccc-cccc-ccccccccccc4','22222222-2222-2222-2222-222222222222','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3','student',null)
on conflict (id) do nothing;
insert into quran_academy.teacher_profiles(id,tenant_id,membership_id,person_id) values
 ('dddddddd-dddd-dddd-dddd-ddddddddddd1','11111111-1111-1111-1111-111111111111','cccccccc-cccc-cccc-cccc-ccccccccccc1','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1')
on conflict (id) do nothing;
insert into quran_academy.student_profiles(id,tenant_id,membership_id,person_id,plan) values
 ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee1','11111111-1111-1111-1111-111111111111','cccccccc-cccc-cccc-cccc-ccccccccccc3','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2','الملك ١-١٥'),
 ('eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2','22222222-2222-2222-2222-222222222222','cccccccc-cccc-cccc-cccc-ccccccccccc4','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3','النبأ ١-٢٠')
on conflict (id) do nothing;
insert into quran_academy.halaqat(id,tenant_id,branch_id,teacher_profile_id,name,surah) values
 ('ffffffff-ffff-ffff-ffff-fffffffffff1','11111111-1111-1111-1111-111111111111','11111111-1111-1111-1111-111111111112','dddddddd-dddd-dddd-dddd-ddddddddddd1','حلقة الفجر','سورة الملك')
on conflict (id) do nothing;

-- Forgery test: student profile with wrong person_id must be rejected by FK
do $$
begin
  begin
    insert into quran_academy.student_profiles(tenant_id,membership_id,person_id)
    values ('11111111-1111-1111-1111-111111111111','cccccccc-cccc-cccc-cccc-ccccccccccc3','aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3');
    raise exception 'FORGERY_NOT_REJECTED';
  exception when foreign_key_violation then
    raise notice 'forgery rejected by FK as required';
  end;
end $$;

select
 (select count(*) from quran_academy.tenants) tenants,
 (select count(*) from quran_academy.tenant_memberships where person_id='aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1') teacher_memberships,
 (select count(*) from quran_academy.student_profiles) students,
 'forgery_rejected' forgery_test;
