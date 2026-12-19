-- LOOP-1304 / OS-217..219 homework contract. Run only on disposable PostgreSQL after ordered migrations.
-- Covers server-derived overdue state, late submission, versioned immutable reviews,
-- idempotent writes, current-teacher scoping, and in-app notification privacy.
begin;

create temporary table homework_contract_ids(
  submission_id uuid,
  late_submission_id uuid
) on commit drop;
grant all on homework_contract_ids to authenticated;

insert into quran_academy.academies(id,name,slug)
values ('a1000000-0000-4000-8000-000000000001','LOOP-1304 test academy','loop1304-homework-contract')
on conflict (id) do nothing;

insert into auth.users(id,email) values
 ('a2000000-0000-4000-8000-000000000001','admin@loop1304.test'),
 ('a3000000-0000-4000-8000-000000000001','teacher@loop1304.test'),
 ('a4000000-0000-4000-8000-000000000001','unassigned@loop1304.test'),
 ('a5000000-0000-4000-8000-000000000001','student@loop1304.test'),
 ('a6000000-0000-4000-8000-000000000001','other-student@loop1304.test')
on conflict (id) do update set email=excluded.email;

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
values
 ('a7000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','c3000000-0000-4000-8000-000000000001','Assigned homework','Read and recite the assigned verses.',now()+interval '2 days','assigned'),
 ('a7000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','c3000000-0000-4000-8000-000000000001','Late homework','Submit after the due time.',now()-interval '1 day','assigned'),
 ('a7000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000001','d6000000-0000-4000-8000-000000000001','c3000000-0000-4000-8000-000000000001','Other student homework','Private storage isolation fixture.',now()+interval '2 days','assigned')
on conflict (id) do nothing;

-- Storage objects are seeded by the database owner; authenticated roles below must
-- see only the assignment/student scope permitted by the bucket policies.
insert into storage.objects(bucket_id,name,owner_id) values
 ('homework-private','a1000000-0000-4000-8000-000000000001/d5000000-0000-4000-8000-000000000001/a7000000-0000-4000-8000-000000000001/answer.pdf','a5000000-0000-4000-8000-000000000001'),
 ('homework-private','a1000000-0000-4000-8000-000000000001/d6000000-0000-4000-8000-000000000001/a7000000-0000-4000-8000-000000000005/answer.pdf','a6000000-0000-4000-8000-000000000001')
on conflict do nothing;

insert into quran_academy.memorization_contests(id,academy_id,title,starts_at,ends_at,created_by,status)
values
 ('a9000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','Published contest',now()+interval '1 day',now()+interval '2 days','a2000000-0000-4000-8000-000000000001','published'),
 ('a9000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','Draft contest',now()+interval '3 days',now()+interval '4 days','a2000000-0000-4000-8000-000000000001','draft')
on conflict (id) do nothing;

insert into quran_academy.memorization_contests(id,academy_id,title,starts_at,ends_at,created_by,status)
values ('a9000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000001','Closed review contest',now()-interval '3 days',now()-interval '1 day','a2000000-0000-4000-8000-000000000001','published')
on conflict (id) do nothing;

insert into quran_academy.memorization_contest_entries(id,academy_id,contest_id,student_id,teacher_note)
values
 ('ac000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000003','d5000000-0000-4000-8000-000000000001','STAFF ONLY: teacher review'),
 ('ac000000-0000-4000-8000-000000000005','a1000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000003','d6000000-0000-4000-8000-000000000001','STAFF ONLY: admin review')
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

-- Seed both contest entries as the migration-test owner; authenticated joins use the RPC.
insert into quran_academy.memorization_contest_entries(id,academy_id,contest_id,student_id,teacher_note)
values
 ('ac000000-0000-4000-8000-000000000001','a1000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','STAFF ONLY: assigned teacher note'),
 ('ac000000-0000-4000-8000-000000000003','a1000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000001','d6000000-0000-4000-8000-000000000001','STAFF ONLY: second student note')
on conflict (id) do nothing;

do $$
begin
 if has_column_privilege('authenticated','quran_academy.memorization_contest_entries','teacher_note','SELECT') then
  raise exception 'Authenticated users must not read internal contest teacher_note from the base table';
 end if;
 if not has_table_privilege('authenticated','quran_academy.memorization_contest_entries_safe','SELECT') then
  raise exception 'Authenticated users must read contest entries through the role-safe view';
 end if;
end $$;

-- Student submission is server-validated and idempotent. A past-due assignment remains submit-able.
set local role authenticated;
select set_config('request.jwt.claim.sub','a5000000-0000-4000-8000-000000000001',true);
do $$
declare
 v_submission_id uuid;
 v_repeat_id uuid;
 v_late_submission_id uuid;
 v_state text;
 v_late boolean;
begin
 if (select count(*) from quran_academy.homework_assignments where id='a7000000-0000-4000-8000-000000000001') <> 1 then
  raise exception 'Assigned student cannot read their homework assignment';
 end if;
 if (select count(*) from storage.objects where bucket_id='homework-private') <> 1 then
  raise exception 'Student A must read only their own homework-private attachment';
 end if;
 insert into storage.objects(bucket_id,name,owner_id)
 values ('homework-private','a1000000-0000-4000-8000-000000000001/d5000000-0000-4000-8000-000000000001/a7000000-0000-4000-8000-000000000001/student-upload.pdf','a5000000-0000-4000-8000-000000000001');
 begin
  insert into storage.objects(bucket_id,name,owner_id)
  values ('homework-private','a1000000-0000-4000-8000-000000000001/d6000000-0000-4000-8000-000000000001/a7000000-0000-4000-8000-000000000005/forged.pdf','a5000000-0000-4000-8000-000000000001');
  raise exception 'Student A uploaded an attachment into another student homework folder';
 exception when insufficient_privilege then null;
 end;
 delete from storage.objects
  where bucket_id='homework-private'
    and name='a1000000-0000-4000-8000-000000000001/d6000000-0000-4000-8000-000000000001/a7000000-0000-4000-8000-000000000005/answer.pdf';
 get diagnostics v_rows=row_count;
 if v_rows<>0 then raise exception 'Student A deleted another student homework attachment'; end if;
 select submission_id into v_submission_id
 from quran_academy.submit_homework_assignment(
  'a7000000-0000-4000-8000-000000000001','I completed the recitation.',null,
  'b8000000-0000-4000-8000-000000000001'
 );
 select submission_id into v_repeat_id
 from quran_academy.submit_homework_assignment(
  'a7000000-0000-4000-8000-000000000001','I completed the recitation.',null,
  'b8000000-0000-4000-8000-000000000001'
 );
 if v_repeat_id <> v_submission_id then raise exception 'Submission retry did not return the original submission'; end if;
 select lifecycle_status into v_state from quran_academy.homework_assignments_with_state where id='a7000000-0000-4000-8000-000000000003';
 if v_state <> 'overdue' then raise exception 'Overdue state must be derived by the database clock'; end if;
 select submission_id into v_late_submission_id
 from quran_academy.submit_homework_assignment(
  'a7000000-0000-4000-8000-000000000003','Late but accepted submission.',null,
  'b8000000-0000-4000-8000-000000000002'
 );
 select lifecycle_status,is_late into v_state,v_late from quran_academy.homework_assignments_with_state where id='a7000000-0000-4000-8000-000000000003';
 if v_state <> 'submitted' or not v_late then raise exception 'Late submissions must remain reviewable and be marked late'; end if;
 insert into pg_temp.homework_contract_ids values(v_submission_id,v_late_submission_id);
 if (select count(*) from quran_academy.academy_notifications where notification_type='homework_assigned') <> 2 then
  raise exception 'Student should receive one in-app notification per assigned homework';
 end if;
 if (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000002') <> 0 then
  raise exception 'Student published contest visibility is not scoped correctly';
 end if;
 if (select count(*) from quran_academy.recitation_audio where id='aa000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.recitation_audio where id='aa000000-0000-4000-8000-000000000002') <> 0 then
  raise exception 'Student recitation audio visibility must exclude unpublished records';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000001') <> 1 then
  raise exception 'Student cannot read their own contest entry';
 end if;
 if (select teacher_note from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000001') is not null then
  raise exception 'Student must never receive the internal teacher contest note';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000003') <> 0 then
  raise exception 'Student can read another student contest entry by direct identifier';
 end if;
end $$;
reset role;

-- Another student cannot see the assignment/submission or forge a submission.
set local role authenticated;
select set_config('request.jwt.claim.sub','a6000000-0000-4000-8000-000000000001',true);
do $$
declare v_rows integer;
begin
 select count(*) into v_rows from quran_academy.homework_assignments where id='a7000000-0000-4000-8000-000000000001';
 if v_rows <> 0 then raise exception 'Unrelated student can read another student homework'; end if;
 if (select count(*) from storage.objects where bucket_id='homework-private') <> 1 then
  raise exception 'Student B must read only their own homework-private attachment';
 end if;
 select count(*) into v_rows from quran_academy.homework_submissions where id=(select submission_id from pg_temp.homework_contract_ids);
 if v_rows <> 0 then raise exception 'Unrelated student can read another student submission'; end if;
 if (select count(*) from quran_academy.periodic_student_reports where id='ab000000-0000-4000-8000-000000000001') <> 0 then
  raise exception 'Unrelated student can read another student periodic report';
 end if;
 if (select count(*) from quran_academy.periodic_student_reports where id='ab000000-0000-4000-8000-000000000002') <> 1 then
  raise exception 'Student cannot read their own periodic report';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000001') <> 0
   or (select count(*) from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000003') <> 1 then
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
 exception when insufficient_privilege then null;
 end;
 update quran_academy.periodic_student_reports set summary='{"changed_by":"student"}'::jsonb
 where id='ab000000-0000-4000-8000-000000000002';
 get diagnostics v_rows = row_count;
 if v_rows <> 0 then raise exception 'Student updated a staff-generated periodic report'; end if;
 begin
  insert into quran_academy.homework_submissions(id,academy_id,assignment_id,student_id,submission_text)
  values ('a8000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','a7000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','Forged submission');
  raise exception 'Unrelated student inserted a submission for another student';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;

-- The currently assigned teacher can read and review; review history snapshots the exact version.
set local role authenticated;
select set_config('request.jwt.claim.sub','a3000000-0000-4000-8000-000000000001',true);
do $$
declare v_rows integer; v_event_id uuid; v_repeat_event_id uuid;
begin
 select count(*) into v_rows from quran_academy.homework_assignments where id='a7000000-0000-4000-8000-000000000001';
 if v_rows <> 1 then raise exception 'Assigned teacher cannot read their student homework'; end if;
 select count(*) into v_rows from quran_academy.homework_submissions where id=(select submission_id from pg_temp.homework_contract_ids);
 if v_rows <> 1 then raise exception 'Assigned teacher cannot read their student submission'; end if;
 if (select count(*) from storage.objects where bucket_id='homework-private') <> 2 then
  raise exception 'Assigned teacher must read only the assigned student homework attachments';
 end if;
 begin
  insert into storage.objects(bucket_id,name,owner_id)
  values ('homework-private','a1000000-0000-4000-8000-000000000001/d5000000-0000-4000-8000-000000000001/a7000000-0000-4000-8000-000000000001/teacher-upload.pdf','a3000000-0000-4000-8000-000000000001');
  raise exception 'Teacher inserted a student-only homework attachment';
 exception when insufficient_privilege then null;
 end;
 insert into quran_academy.homework_assignments(id,academy_id,student_id,teacher_id,title,due_at,status)
 values ('a7000000-0000-4000-8000-000000000002','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','c3000000-0000-4000-8000-000000000001','Teacher-created homework',now()+interval '3 days','assigned');
 v_event_id:=quran_academy.review_homework_submission(
  (select submission_id from pg_temp.homework_contract_ids),
  'needs_revision','Please repeat the last passage and send it again.',
  'b9000000-0000-4000-8000-000000000001'
 );
 v_repeat_event_id:=quran_academy.review_homework_submission(
  (select submission_id from pg_temp.homework_contract_ids),
  'needs_revision','Please repeat the last passage and send it again.',
  'b9000000-0000-4000-8000-000000000001'
 );
 if v_event_id <> v_repeat_event_id then raise exception 'Review retry did not return the original review event'; end if;
 if (select count(*) from quran_academy.homework_review_events where submission_id=(select submission_id from pg_temp.homework_contract_ids) and submission_version=1 and decision='needs_revision') <> 1 then
  raise exception 'Review history must preserve the reviewed submission version';
 end if;
 if (select count(*) from quran_academy.academy_notifications where notification_type='homework_submitted') <> 2 then
  raise exception 'Assigned teacher should receive in-app submission notifications';
 end if;
 if (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.memorization_contests where id='a9000000-0000-4000-8000-000000000002') <> 0 then
  raise exception 'Assigned teacher contest visibility is not scoped correctly';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000001') <> 1
   or (select count(*) from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000003') <> 0 then
  raise exception 'Assigned teacher contest entries are not scoped to assigned students';
 end if;
 if (select teacher_note from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000001') <> 'STAFF ONLY: assigned teacher note' then
  raise exception 'Assigned teacher must receive the internal note for their student';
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
  perform quran_academy.review_memorization_contest_entry('ac000000-0000-4000-8000-000000000004'::uuid,95,'Teacher review');
  if (select count(*) from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000004' and score=95 and teacher_note='Teacher review' and reviewed_at is not null) <> 1 then
   raise exception 'Assigned teacher could not review contest entry through the trusted RPC';
  end if;
  begin
   update quran_academy.memorization_contest_entries set score=94 where id='ac000000-0000-4000-8000-000000000004';
   raise exception 'Assigned teacher bypassed the trusted contest review RPC';
  exception when insufficient_privilege then null;
  end;
  begin
   perform quran_academy.review_memorization_contest_entry('ac000000-0000-4000-8000-000000000005'::uuid,80,'Wrong student');
   raise exception 'Assigned teacher reviewed an unassigned student contest entry';
  exception when insufficient_privilege then null;
  end;
end $$;
reset role;

-- An unassigned teacher cannot read or review another teacher's submission.
set local role authenticated;
select set_config('request.jwt.claim.sub','a4000000-0000-4000-8000-000000000001',true);
do $$
declare v_rows integer;
begin
 select count(*) into v_rows from quran_academy.homework_assignments where id='a7000000-0000-4000-8000-000000000001';
 if v_rows <> 0 then raise exception 'Unassigned teacher can read another teacher homework'; end if;
 if (select count(*) from storage.objects where bucket_id='homework-private') <> 0 then
  raise exception 'Unassigned teacher can read homework-private attachments outside their roster';
 end if;
 begin
  perform quran_academy.review_homework_submission(
   (select submission_id from pg_temp.homework_contract_ids),
   'needs_revision','Unassigned teacher must not review.',
   'b9000000-0000-4000-8000-000000000002'
  );
  raise exception 'Unassigned teacher reviewed another teacher submission';
 exception when insufficient_privilege then null;
 end;
 if (select count(*) from quran_academy.memorization_contest_entries_safe where id in ('ac000000-0000-4000-8000-000000000001','ac000000-0000-4000-8000-000000000003')) <> 0 then
  raise exception 'Unassigned teacher can read a contest entry outside their roster';
 end if;
  begin
   perform quran_academy.review_memorization_contest_entry('ac000000-0000-4000-8000-000000000005'::uuid,80,'Unauthorized');
   raise exception 'Unassigned teacher reviewed a contest entry';
  exception when insufficient_privilege then null;
  end;
 if (select count(*) from quran_academy.periodic_student_reports where id='ab000000-0000-4000-8000-000000000001') <> 0 then
  raise exception 'Unassigned teacher can read another teacher periodic report';
 end if;
 update quran_academy.periodic_student_reports set summary='{"changed_by":"unassigned_teacher"}'::jsonb
 where id='ab000000-0000-4000-8000-000000000001';
 get diagnostics v_rows = row_count;
 if v_rows <> 0 then raise exception 'Unassigned teacher updated another teacher periodic report'; end if;
 begin
  insert into quran_academy.homework_assignments(id,academy_id,student_id,teacher_id,title,due_at,status)
  values ('a7000000-0000-4000-8000-000000000004','a1000000-0000-4000-8000-000000000001','d5000000-0000-4000-8000-000000000001','c4000000-0000-4000-8000-000000000001','Forbidden homework',now()+interval '4 days','assigned');
  raise exception 'Unassigned teacher created homework for another teacher student';
 exception when insufficient_privilege then null;
 end;
end $$;
reset role;

-- Student resubmission creates version 2; the first review and its snapshot remain immutable.
set local role authenticated;
select set_config('request.jwt.claim.sub','a5000000-0000-4000-8000-000000000001',true);
do $$
declare v_submission_id uuid; v_version integer; v_rows integer;
begin
 select submission_id into v_submission_id
 from quran_academy.submit_homework_assignment(
  'a7000000-0000-4000-8000-000000000001','I repeated the last passage.',null,
  'b8000000-0000-4000-8000-000000000003'
 );
 select submission_version into v_version from quran_academy.homework_submissions where id=v_submission_id;
 if v_version <> 2 then raise exception 'Resubmission did not increment the version'; end if;
 select count(*) into v_rows from quran_academy.homework_review_events
 where submission_id=v_submission_id and submission_version=1 and submission_text_snapshot='I completed the recitation.';
 if v_rows <> 1 then raise exception 'Prior review no longer points to the original submission snapshot'; end if;
 if (select count(*) from quran_academy.academy_notifications where notification_type='homework_revision_requested') <> 1 then
  raise exception 'Student should receive a revision notification';
 end if;
 if (select count(*) from quran_academy.academy_notifications where notification_type='homework_submitted') <> 0 then
  raise exception 'Student must not read teacher-directed submission notifications';
 end if;
 if (select count(*) from quran_academy.academy_notifications where notification_type='homework_assigned') <> 3 then
  raise exception 'Student should see all current homework assignment notifications';
 end if;
end $$;
reset role;

-- Assigned teacher reviews version 2; admin remains read-only and cannot submit a review.
set local role authenticated;
select set_config('request.jwt.claim.sub','a3000000-0000-4000-8000-000000000001',true);
do $$
declare v_submission_id uuid; v_rows integer;
begin
 select submission_id into v_submission_id from pg_temp.homework_contract_ids;
 perform quran_academy.review_homework_submission(
  v_submission_id,'reviewed','The revised recitation is clear.',
  'b9000000-0000-4000-8000-000000000003'
 );
 select count(*) into v_rows from quran_academy.homework_review_events
 where submission_id=v_submission_id and submission_version in (1,2);
 if v_rows <> 2 then raise exception 'Review history must retain both submission versions'; end if;
 if (select count(*) from quran_academy.academy_notifications where notification_type='homework_submitted') <> 3 then
  raise exception 'Teacher should receive a notification for the resubmission';
 end if;
end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','a5000000-0000-4000-8000-000000000001',true);
do $$
begin
 if (select count(*) from quran_academy.academy_notifications where notification_type='homework_reviewed') <> 1 then
  raise exception 'Student should receive the final review notification';
 end if;
end $$;
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','a2000000-0000-4000-8000-000000000001',true);
do $$
declare v_rows integer; v_report record;
begin
 select count(*) into v_rows from quran_academy.homework_assignments where id in (
  'a7000000-0000-4000-8000-000000000001','a7000000-0000-4000-8000-000000000002','a7000000-0000-4000-8000-000000000003'
 );
 if v_rows <> 3 then raise exception 'Academy admin cannot read all academy homework assignments'; end if;
 if (select count(*) from storage.objects where bucket_id='homework-private') <> 3 then
  raise exception 'Academy admin must read both students homework-private attachments and the student upload';
 end if;
 select count(*) into v_rows from quran_academy.homework_submissions where id=(select submission_id from pg_temp.homework_contract_ids);
 if v_rows <> 1 then raise exception 'Academy admin cannot read homework submissions'; end if;
 select count(*) into v_rows from quran_academy.homework_review_events where submission_id=(select submission_id from pg_temp.homework_contract_ids);
 if v_rows <> 2 then raise exception 'Academy admin cannot read immutable review history'; end if;
 select * into v_report from quran_academy.academy_report_snapshot('a1000000-0000-4000-8000-000000000001');
 if v_report.student_count <> 2 or v_report.teacher_count <> 2 or v_report.completed_sessions <> 0 then raise exception 'Report snapshot must count active memberships and completed sessions only'; end if;
 if v_report.homework_assigned <> 3 or v_report.homework_submitted <> 2 or v_report.homework_awaiting_review <> 1 or v_report.homework_reviewed <> 1 then raise exception 'Report snapshot homework lifecycle counts are inconsistent'; end if;
 if v_report.attendance_rate is not null or v_report.attendance_rate_state <> 'empty' then raise exception 'Report attendance rate must be explicitly empty when denominator is zero'; end if;
 if v_report.period_label <> 'All time' or v_report.source_mode <> 'authenticated_cloud' or v_report.freshness_state <> 'not_available' or v_report.academy_timezone <> 'Africa/Cairo' then raise exception 'Report provenance metadata is incomplete'; end if;
 begin
  perform quran_academy.review_homework_submission(
   (select submission_id from pg_temp.homework_contract_ids),
   'reviewed','Admin must not review homework.',
   'b9000000-0000-4000-8000-000000000004'
  );
  raise exception 'Academy admin submitted a teacher review';
 exception when insufficient_privilege then null;
 end;
 if (select count(*) from quran_academy.academy_notifications) <> 8 then
  raise exception 'Academy admin should be able to inspect all in-app homework event notifications';
 end if;
 if (select count(*) from quran_academy.memorization_contests where id in ('a9000000-0000-4000-8000-000000000001','a9000000-0000-4000-8000-000000000002')) <> 2 then
  raise exception 'Academy admin cannot read draft and published contests';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries_safe where id in ('ac000000-0000-4000-8000-000000000001','ac000000-0000-4000-8000-000000000003')) <> 2 then
  raise exception 'Academy admin cannot read all academy contest entries';
 end if;
 if (select count(*) from quran_academy.memorization_contest_entries_safe where teacher_note is not null and id in ('ac000000-0000-4000-8000-000000000001','ac000000-0000-4000-8000-000000000003')) <> 2 then
  raise exception 'Academy admin must receive internal notes for all academy contest entries';
 end if;
 if (select count(*) from quran_academy.recitation_audio where id in ('aa000000-0000-4000-8000-000000000001','aa000000-0000-4000-8000-000000000002')) <> 2 then
  raise exception 'Academy admin cannot read published and unpublished recitation audio';
 end if;
 if (select count(*) from quran_academy.periodic_student_reports where id in ('ab000000-0000-4000-8000-000000000001','ab000000-0000-4000-8000-000000000002')) <> 2 then
  raise exception 'Academy admin cannot read academy periodic reports';
 end if;

  perform quran_academy.review_memorization_contest_entry('ac000000-0000-4000-8000-000000000005'::uuid,90,'Admin review');
  if (select count(*) from quran_academy.memorization_contest_entries_safe where id='ac000000-0000-4000-8000-000000000005' and score=90 and teacher_note='Admin review' and reviewed_at is not null) <> 1 then
   raise exception 'Academy admin could not review contest entry through the trusted RPC';
  end if;
end $$;
reset role;

rollback;
