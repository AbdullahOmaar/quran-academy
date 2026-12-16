-- LOOP-1304 homework role contract. Run only on disposable PostgreSQL after the ordered migrations.
-- Exercises real RLS under authenticated role claims; no hosted project is touched.
begin;

insert into quran_academy.academies(id,name,slug)
values ('a1000000-0000-4000-8000-000000000001','LOOP-1304 test academy','loop1304-homework-contract')
on conflict (id) do nothing;

insert into auth.users(id) values
 ('a2000000-0000-4000-8000-000000000001'), -- admin
 ('a3000000-0000-4000-8000-000000000001'), -- assigned teacher
 ('a4000000-0000-4000-8000-000000000001'), -- unassigned teacher
 ('a5000000-0000-4000-8000-000000000001'), -- assigned student
 ('a6000000-0000-4000-8000-000000000001')  -- unrelated student
on conflict (id) do nothing;

insert into quran_academy.profiles(id,full_name) values
 ('a2000000-0000-4000-8000-000000000001','Contract Admin'),
 ('a3000000-0000-4000-8000-000000000001','Assigned Teacher'),
 ('a4000000-0000-4000-8000-000000000001','Unassigned Teacher'),
 ('a5000000-0000-4000-8000-000000000001','Assigned Student'),
 ('a6000000-0000-4000-8000-000000000001','Unrelated Student')
on conflict (id) do nothing;

insert into quran_academy.academy_memberships(id,academy_id,user_id,role,is_active) values
 ('b2000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a2000000-0000-4000-8000-000000000001','admin',true),
 ('b3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a3000000-0000-4000-8000-000000000001','teacher',true),
 ('b4000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a4000000-0000-4000-8000-000000000001','teacher',true),
 ('b5000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a5000000-0000-4000-8000-000000000001','student',true),
 ('b6000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a6000000-0000-4000-8000-000000000001','student',true)
on conflict (academy_id,user_id) do nothing;

insert into quran_academy.teachers(id,academy_id,membership_id) values
 ('c3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','b3000000-0000-4000-8000-000000000001'),
 ('c4000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','b4000000-0000-4000-8000-000000000001')
on conflict (academy_id,membership_id) do nothing;

insert into quran_academy.students(id,academy_id,membership_id) values
 ('d5000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','b5000000-0000-4000-8000-000000000001'),
 ('d6000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','b6000000-0000-4000-8000-000000000001')
on conflict (academy_id,membership_id) do nothing;

insert into quran_academy.halaqat(id,academy_id,name,teacher_id,is_active)
values ('e3000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','Assigned teacher group','c3000000-0000-4000-8000-000000000001',true)
on conflict (id) do nothing;

insert into quran_academy.enrollments(id,academy_id,student_id,halaqa_id,starts_on,status)
values ('f5000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','e3000000-0000-4000-8000-000000000001',current_date,'active')
on conflict (id) do nothing;

insert into quran_academy.homework_assignments(id,academy_id,student_id,teacher_id,title,instructions,due_at,status)
values ('a7000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','c3000000-0000-4000-8000-000000000001','Assigned homework','Read and recite the assigned verses.',now()+interval '2 days','assigned')
on conflict (id) do nothing;

insert into quran_academy.memorization_contests(id,academy_id,title,starts_at,ends_at,created_by,status)
values
 ('a9000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','Published contest',now()+interval '1 day',now()+interval '2 days','a2000000-0000-4000-8000-000000000001','published'),
 ('a9000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','Draft contest',now()+interval '3 days',now()+interval '4 days','a2000000-0000-4000-8000-000000000001','draft')
on conflict (id) do nothing;

-- Seed a second student's entry so student-self and direct-object isolation are exercised.
insert into quran_academy.memorization_contest_entries(id,academy_id,contest_id,student_id)
values ('ac000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000001','d6000000-0000-4000-8000-000000000001')
on conflict (id) do nothing;

insert into quran_academy.recitation_audio(id,academy_id,title,reciter,audio_url,created_by,is_published)
values
 ('aa000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','Published recitation','Test reciter','https://example.invalid/published.mp3','a2000000-0000-4000-8000-000000000001',true),
 ('aa000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','Unpublished recitation','Test reciter','https://example.invalid/private.mp3','a2000000-0000-4000-8000-000000000001',false)
on conflict (id) do nothing;

insert into quran_academy.periodic_student_reports(id,academy_id,student_id,period_start,period_end,generated_by,summary)
values
 ('ab000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001',current_date-7,current_date,'a2000000-0000-4000-8000-000000000001','{"source":"contract-test"}'::jsonb),
 ('ab000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','d6000000-0000-4000-8000-000000000001',current_date-7,current_date,'a2000000-0000-4000-8000-000000000001','{"source":"contract-test"}'::jsonb)
on conflict (id) do nothing;

-- Assigned student can read their own assignment and submit a response.
set local role authenticated;
select set_config('request.jwt.claim.sub','a5000000-0000-4000-8000-000000000001',true);
do $$
begin
 if (select count(*) from quran_academy.homework_assignments where id='a7000000-0000-4000-8000-000000000001') <> 1 then
  raise exception 'Assigned student cannot read their homework assignment';
 end if;
 insert into quran_academy.homework_submissions(id,academy_id,assignment_id,student_id,submission_text)
 values ('a8000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a7000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','I completed the recitation.');
 if (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000002') <> 0 then
  raise exception 'Student published contest visibility is not scoped correctly';
 end if;
 if (select count(*) from quran_academy.recitation_audio where id='aa000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.recitation_audio where id='aa000000-0000-4000-8000-000000000002') <> 0 then
  raise exception 'Student recitation audio visibility must exclude unpublished records';
 end if;
 insert into quran_academy.memorization_contest_entries(id,academy_id,contest_id,student_id)
 values ('ac000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001');
 if (select count(*) from quran_academy.memorization_contest_entries where id='ac000000-0000-4000-8000-000000000001') <> 1 then
  raise exception 'Student cannot read their own contest entry';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries where id='ac000000-0000-4000-8000-000000000003') <> 0 then
  raise exception 'Student can read another student contest entry by direct identifier';
 end if;
end $$;
reset role;

-- Another student must not see the assignment or the submission and cannot submit for it.
set local role authenticated;
select set_config('request.jwt.claim.sub','a6000000-0000-4000-8000-000000000001',true);
do $$
declare v_rows integer;
begin
 select count(*) into v_rows from quran_academy.homework_assignments where id='a7000000-0000-4000-8000-000000000001';
 if v_rows <> 0 then raise exception 'Unrelated student can read another student homework'; end if;
 select count(*) into v_rows from quran_academy.homework_submissions where id='a8000000-0000-4000-8000-000000000001';
 if v_rows <> 0 then raise exception 'Unrelated student can read another student submission'; end if;
 if (select count(*) from quran_academy.periodic_student_reports where id='ab000000-0000-4000-8000-000000000001') <> 0 then
  raise exception 'Unrelated student can read another student periodic report';
 end if;
 if (select count(*) from quran_academy.periodic_student_reports where id='ab000000-0000-4000-8000-000000000002') <> 1 then
  raise exception 'Student cannot read their own periodic report';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries where id='ac000000-0000-4000-8000-000000000001') <> 0
   or (select count(*) from quran_academy.memorization_contest_entries where id='ac000000-0000-4000-8000-000000000003') <> 1 then
  raise exception 'Student can read another student contest entry or cannot read their own';
 end if;
 if (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000002') <> 0 then
  raise exception 'Published contest visibility is not scoped correctly';
 end if;
 if (select count(*) from quran_academy.recitation_audio where id='aa000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.recitation_audio where id='aa000000-0000-4000-8000-000000000002') <> 0 then
  raise exception 'Recitation audio visibility must exclude unpublished records';
 end if;
 begin
  insert into quran_academy.memorization_contest_entries(id,academy_id,contest_id,student_id)
  values ('ac000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000002','d6000000-0000-4000-8000-000000000001');
  raise exception 'Student entered an unpublished contest';
 exception when insufficient_privilege then
  null;
 end;
 update quran_academy.periodic_student_reports set summary='{"changed_by":"student"}'::jsonb
 where id='ab000000-0000-4000-8000-000000000002';
 get diagnostics v_rows = row_count;
 if v_rows <> 0 then raise exception 'Student updated a staff-generated periodic report'; end if;
 begin
  insert into quran_academy.homework_submissions(id,academy_id,assignment_id,student_id,submission_text)
  values ('a8000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','a7000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','Forged submission');
  raise exception 'Unrelated student inserted a submission for another student';
 exception when insufficient_privilege then
  null;
 end;
end $$;
reset role;

-- Assigned teacher can read/review the submission and create homework for the assigned student.
set local role authenticated;
select set_config('request.jwt.claim.sub','a3000000-0000-4000-8000-000000000001',true);
do $$
declare v_rows integer;
begin
 select count(*) into v_rows from quran_academy.homework_assignments where id='a7000000-0000-4000-8000-000000000001';
 if v_rows <> 1 then raise exception 'Assigned teacher cannot read their student homework'; end if;
 select count(*) into v_rows from quran_academy.homework_submissions where id='a8000000-0000-4000-8000-000000000001';
 if v_rows <> 1 then raise exception 'Assigned teacher cannot read their student submission'; end if;
 insert into quran_academy.homework_assignments(id,academy_id,student_id,teacher_id,title,due_at,status)
 values ('a7000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','c3000000-0000-4000-8000-000000000001','Teacher-created homework',now()+interval '3 days','assigned');
 update quran_academy.homework_submissions
 set status='reviewed',feedback='Good recitation.',reviewed_by='a3000000-0000-4000-8000-000000000001',reviewed_at=now()
 where id='a8000000-0000-4000-8000-000000000001';
 get diagnostics v_rows = row_count;
 if v_rows <> 1 then raise exception 'Assigned teacher could not review homework submission'; end if;
 if (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000002') <> 0 then
  raise exception 'Assigned teacher contest visibility is not scoped correctly';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries where id='ac000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.memorization_contest_entries where id='ac000000-0000-4000-8000-000000000003') <> 0 then
  raise exception 'Assigned teacher contest entries are not scoped to assigned students';
 end if;
 if (select count(*) from quran_academy.recitation_audio where id='aa000000-0000-4000-8000-000000000001') <> 1 then
  raise exception 'Teacher cannot read published recitation audio';
 end if;
 if (select count(*) from quran_academy.periodic_student_reports where id='ab000000-0000-4000-8000-000000000001') <> 1 then
  raise exception 'Assigned teacher cannot read their student periodic report';
 end if;
 update quran_academy.periodic_student_reports set summary='{"reviewed_by":"assigned_teacher"}'::jsonb
 where id='ab000000-0000-4000-8000-000000000001';
 get diagnostics v_rows = row_count;
 if v_rows <> 1 then raise exception 'Assigned teacher cannot update their student periodic report'; end if;
 update quran_academy.memorization_contest_entries
 set score=95,teacher_note='Excellent',reviewed_by='a3000000-0000-4000-8000-000000000001',reviewed_at=now()
 where id='ac000000-0000-4000-8000-000000000001';
 get diagnostics v_rows = row_count;
 if v_rows <> 1 then raise exception 'Assigned teacher cannot review the contest entry'; end if;
end $$;
reset role;

-- Active but unassigned teacher cannot see the assignment, create an assignment for this student, or review the submission.
set local role authenticated;
select set_config('request.jwt.claim.sub','a4000000-0000-4000-8000-000000000001',true);
do $$
declare v_rows integer;
begin
 select count(*) into v_rows from quran_academy.homework_assignments where id='a7000000-0000-4000-8000-000000000001';
 if v_rows <> 0 then raise exception 'Unassigned teacher can read another teacher homework'; end if;
 update quran_academy.homework_submissions set status='needs_revision'
 where id='a8000000-0000-4000-8000-000000000001';
 get diagnostics v_rows = row_count;
 if v_rows <> 0 then raise exception 'Unassigned teacher can review another teacher submission'; end if;
 if (select count(*) from quran_academy.memorization_contest_entries where id in ('ac000000-0000-4000-8000-000000000001','ac000000-0000-4000-8000-000000000003')) <> 0 then
  raise exception 'Unassigned teacher can read a contest entry outside their roster';
 end if;
 if (select count(*) from quran_academy.periodic_student_reports where id='ab000000-0000-4000-8000-000000000001') <> 0 then
  raise exception 'Unassigned teacher can read another teacher periodic report';
 end if;
 update quran_academy.periodic_student_reports set summary='{"changed_by":"unassigned_teacher"}'::jsonb
 where id='ab000000-0000-4000-8000-000000000001';
 get diagnostics v_rows = row_count;
 if v_rows <> 0 then raise exception 'Unassigned teacher updated another teacher periodic report'; end if;
 begin
  insert into quran_academy.homework_assignments(id,academy_id,student_id,teacher_id,title,due_at,status)
  values ('a7000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','c4000000-0000-4000-8000-000000000001','Forbidden homework',now()+interval '4 days','assigned');
  raise exception 'Unassigned teacher created homework for another teacher student';
 exception when insufficient_privilege then
  null;
 end;
end $$;
reset role;

-- Academy admin can read the role-scoped records across the academy.
set local role authenticated;
select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000001',true);
do $$
declare v_rows integer;
begin
 select count(*) into v_rows from quran_academy.homework_assignments where id in (
  'a7000000-0000-4000-8000-000000000001','a7000000-0000-4000-8000-000000000002'
 );
 if v_rows <> 2 then raise exception 'Academy admin cannot read all academy homework assignments'; end if;
 select count(*) into v_rows from quran_academy.homework_submissions where id='a8000000-0000-4000-8000-000000000001';
 if v_rows <> 1 then raise exception 'Academy admin cannot read homework submissions'; end if;
 if (select count(*) from quran_academy.memorization_contests where id in ('a9000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000002')) <> 2 then
  raise exception 'Academy admin cannot read draft and published contests';
 end if;
 if (select count(*) from quran_academy.recitation_audio where id in ('aa000000-0000-4000-8000-000000000001','aa000000-0000-4000-8000-000000000002')) <> 2 then
  raise exception 'Academy admin cannot read published and unpublished recitation audio';
 end if;
 if (select count(*) from quran_academy.periodic_student_reports where id in ('ab000000-0000-4000-8000-000000000001','ab000000-0000-4000-8000-000000000002')) <> 2 then
  raise exception 'Academy admin cannot read academy periodic reports';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries where id in ('ac000000-0000-4000-8000-000000000001','ac000000-0000-4000-8000-000000000003')) <> 2 then
  raise exception 'Academy admin cannot read all academy contest entries';
 end if;
end $$;
reset role;

rollback;
