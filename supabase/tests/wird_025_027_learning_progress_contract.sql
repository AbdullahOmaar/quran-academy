-- WIRD-025..027: plan/session links, lesson-linked error recording and role-scoped halaqa progress.
-- Runs after os207_operation_authorization.sql has seeded the two students, two teachers and admin.
begin;

-- Move student B to the second teacher's group and remove any stale cross-assignment session.
insert into quran_academy.halaqat(id,academy_id,name,teacher_id,is_active)
values ('82000000-0000-4000-8000-000000000003','51000000-0000-4000-8000-000000000001',
  'WIRD-027 second teacher group','71000000-0000-4000-8000-000000000017',true)
on conflict (id) do nothing;
-- Student A is enrolled in teacher A's halaqa; student B is moved to teacher B below.
insert into quran_academy.enrollments(id,academy_id,student_id,halaqa_id,starts_on,status)
values ('75000000-0000-4000-8000-000000000031','51000000-0000-4000-8000-000000000001',
 '59000000-0000-4000-8000-000000000009','73000000-0000-4000-8000-000000000019',current_date,'active')
on conflict (id) do update set halaqa_id=excluded.halaqa_id,status='active';
update quran_academy.enrollments
set halaqa_id='82000000-0000-4000-8000-000000000003'
where academy_id='51000000-0000-4000-8000-000000000001'
  and student_id='7c000000-0000-4000-8000-000000000028';
delete from quran_academy.sessions
where academy_id='51000000-0000-4000-8000-000000000001'
  and student_id='7c000000-0000-4000-8000-000000000028'
  and teacher_id='56000000-0000-4000-8000-000000000006';

-- Ensure the second learner has a session with their own assigned teacher.
insert into quran_academy.sessions(
 id,academy_id,halaqa_id,student_id,teacher_id,title,mode,status,starts_at,ends_at,created_by
) values (
 '72000000-0000-4000-8000-000000000018','51000000-0000-4000-8000-000000000001',
 '82000000-0000-4000-8000-000000000003','7c000000-0000-4000-8000-000000000028',
 '71000000-0000-4000-8000-000000000017','WIRD-027 second student lesson','online','completed',
 now()-interval '2 days',now()-interval '2 days' + interval '30 minutes',
 '6e000000-0000-4000-8000-000000000014'
 ) on conflict (id) do update set
  halaqa_id=excluded.halaqa_id,student_id=excluded.student_id,teacher_id=excluded.teacher_id,
  title=excluded.title,mode=excluded.mode,status=excluded.status,starts_at=excluded.starts_at,ends_at=excluded.ends_at;

insert into quran_academy.quran_surahs(id,name_ar,ayah_count)
values (2,'البقرة',286) on conflict (id) do nothing;
insert into quran_academy.quran_ayahs(surah_id,ayah_number)
select 2,n from generate_series(1,5) n on conflict do nothing;

insert into quran_academy.student_learning_plans(
 id,academy_id,student_id,teacher_id,learning_path,daily_target_amount,daily_target_unit,starts_on,created_by
) values
 ('91000000-0000-4000-8000-000000000001','51000000-0000-4000-8000-000000000001','59000000-0000-4000-8000-000000000009','56000000-0000-4000-8000-000000000006','memorization',2,'ayah',current_date,'54000000-0000-4000-8000-000000000004'),
 ('91000000-0000-4000-8000-000000000002','51000000-0000-4000-8000-000000000001','7c000000-0000-4000-8000-000000000028','71000000-0000-4000-8000-000000000017','revision',3,'ayah',current_date,'6e000000-0000-4000-8000-000000000014')
on conflict (id) do nothing;

insert into quran_academy.learning_plan_days(
 academy_id,plan_id,plan_date,planned_amount,completed_amount,status,updated_by,session_id
) values
 ('51000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000001',current_date,2,1,'planned','54000000-0000-4000-8000-000000000004','63000000-0000-4000-8000-000000000013'),
 ('51000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000002',current_date,3,3,'completed','6e000000-0000-4000-8000-000000000014','72000000-0000-4000-8000-000000000018')
on conflict (academy_id,plan_id,plan_date) do update set session_id=excluded.session_id;
insert into quran_academy.learning_plan_days(
 academy_id,plan_id,plan_date,planned_amount,completed_amount,status,updated_by
) values (
 '51000000-0000-4000-8000-000000000001','91000000-0000-4000-8000-000000000001',
 current_date+1,2,0,'planned','54000000-0000-4000-8000-000000000004'
) on conflict (academy_id,plan_id,plan_date) do nothing;

-- A teacher cannot record an ayah outside the selected surah.
set local role authenticated;
select set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000004',true);
select set_config('request.jwt.claims','{"sub":"54000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
do $wird026ayah$
begin
  begin
    perform quran_academy.record_session_recitation_error(
      '51000000-0000-4000-8000-000000000001','63000000-0000-4000-8000-000000000013',
      2::smallint,287::smallint,'other','Invalid ayah test',1,null,null,null);
    raise exception 'WIRD-026 accepted an ayah outside its surah';
  exception when invalid_parameter_value then null;
  end;
end
$wird026ayah$;
reset role;

-- A valid teacher can record an error from their own lesson; the transaction creates
-- a session-linked learning record, assessment and learner-safe error row.
set local role authenticated;
select set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000004',true);
select set_config('request.jwt.claims','{"sub":"54000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
select quran_academy.record_session_recitation_error(
 '51000000-0000-4000-8000-000000000001','63000000-0000-4000-8000-000000000013',
 2::smallint,1::smallint,'forgetting','Fixture note for learner A',2,'Repeat the passage','Review the passage','Private teacher-only note A'
);
reset role;

set local role authenticated;
select set_config('request.jwt.claim.sub','6e000000-0000-4000-8000-000000000014',true);
select set_config('request.jwt.claims','{"sub":"6e000000-0000-4000-8000-000000000014","role":"authenticated"}',true);
select quran_academy.record_session_recitation_error(
 '51000000-0000-4000-8000-000000000001','72000000-0000-4000-8000-000000000018',
 2::smallint,2::smallint,'tajweed','Fixture note for learner B',1,null,'Review tajweed','Private teacher-only note B'
);
reset role;

update quran_academy.learning_plan_days d
set assessment_id=ra.id
from quran_academy.recitation_assessments ra
join quran_academy.learning_records lr on lr.academy_id=ra.academy_id and lr.id=ra.learning_record_id
where d.academy_id=ra.academy_id and d.session_id=lr.session_id;

set local role authenticated;

do $wird025027$
declare v_count integer; v_rows integer; v_planned bigint; v_completed bigint;
begin
  -- Student A sees only their own plan, plan day, error and progress row.

  perform set_config('request.jwt.claim.sub','57000000-0000-4000-8000-000000000007',true);
  perform set_config('request.jwt.claims','{"sub":"57000000-0000-4000-8000-000000000007","role":"authenticated"}',true);
  select count(*) into v_count from quran_academy.student_learning_plans;
  if v_count<>1 then raise exception 'WIRD-025 student A must see exactly their own plan, saw %',v_count; end if;
  select count(*) into v_count from quran_academy.student_learning_plans where id='91000000-0000-4000-8000-000000000002';
  if v_count<>0 then raise exception 'WIRD-025 student A read student B plan'; end if;
  select count(*) into v_count from quran_academy.learning_plan_days d
    join quran_academy.student_learning_plans p on p.id=d.plan_id and p.academy_id=d.academy_id
    where p.student_id='7c000000-0000-4000-8000-000000000028';
  if v_count<>0 then raise exception 'WIRD-025 student A read student B plan days'; end if;
  update quran_academy.student_learning_plans set daily_target_amount=99
    where id='91000000-0000-4000-8000-000000000002';
  get diagnostics v_rows=row_count;
  if v_rows<>0 then raise exception 'WIRD-025 student A modified student B plan'; end if;
  update quran_academy.learning_plan_days set completed_amount=99 where plan_id='91000000-0000-4000-8000-000000000002';
  get diagnostics v_rows=row_count;
  if v_rows<>0 then raise exception 'WIRD-025 student A modified student B plan day'; end if;
  begin
    perform quran_academy.record_session_recitation_error('51000000-0000-4000-8000-000000000001','63000000-0000-4000-8000-000000000013',2::smallint,4::smallint,'other','student forbidden attempt',1,null,null,null);
    raise exception 'WIRD-026 student recorded a recitation error';
  exception when insufficient_privilege then null;
  end;
  select count(*) into v_count from quran_academy.assessment_errors er
    join quran_academy.recitation_assessments ra on ra.id=er.assessment_id and ra.academy_id=er.academy_id
    where ra.student_id='7c000000-0000-4000-8000-000000000028';
  if v_count<>0 then raise exception 'WIRD-026 student A read student B recitation errors'; end if;
  select count(*) into v_count from quran_academy.assessment_errors er
    join quran_academy.recitation_assessments ra on ra.id=er.assessment_id and ra.academy_id=er.academy_id
    where ra.student_id='59000000-0000-4000-8000-000000000009';
  if v_count<>1 then raise exception 'WIRD-026 student A must see their learner-safe error row, saw %',v_count; end if;
  select count(*) into v_count from quran_academy.assessment_error_private_notes;
  if v_count<>0 then raise exception 'WIRD-026 student A read private teacher notes'; end if;
  select count(*) into v_count from quran_academy.halaqa_learning_progress();
  if v_count<>1 then raise exception 'WIRD-027 student A must see only their own progress row, saw %',v_count; end if;
  select planned_wird_days,completed_wird_days into v_planned,v_completed
    from quran_academy.halaqa_learning_progress()
    where student_id='59000000-0000-4000-8000-000000000009';
  if v_planned<>2 or v_completed<>0 then
    raise exception 'WIRD-027 plan progress must include unlinked daily Wird days, got planned %, completed %',v_planned,v_completed;
  end if;

  -- Teacher A sees their own assigned learner only and cannot write to learner B.

  perform set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000004',true);
  perform set_config('request.jwt.claims','{"sub":"54000000-0000-4000-8000-000000000004","role":"authenticated"}',true);
  select count(*) into v_count from quran_academy.student_learning_plans;
  if v_count<>1 then raise exception 'WIRD-025 teacher A must see only assigned plans, saw %',v_count; end if;
  select count(*) into v_count from quran_academy.halaqa_learning_progress();
  if v_count<>1 then raise exception 'WIRD-027 teacher A must see only assigned progress rows, saw %',v_count; end if;
  update quran_academy.learning_plan_days d set completed_amount=0
    where d.plan_id='91000000-0000-4000-8000-000000000002';
  get diagnostics v_rows=row_count;
  if v_rows<>0 then raise exception 'WIRD-025 teacher A modified an unassigned plan day'; end if;
  update quran_academy.student_learning_plans set daily_target_amount=99 where id='91000000-0000-4000-8000-000000000002';
  get diagnostics v_rows=row_count;
  if v_rows<>0 then raise exception 'WIRD-025 teacher A modified an unassigned plan'; end if;
  select count(*) into v_count from quran_academy.assessment_errors er
    join quran_academy.recitation_assessments ra on ra.id=er.assessment_id and ra.academy_id=er.academy_id
    where ra.student_id='7c000000-0000-4000-8000-000000000028';
  if v_count<>0 then raise exception 'WIRD-026 teacher A read an unassigned student error'; end if;
  select count(*) into v_count from quran_academy.assessment_error_private_notes;
  if v_count<>1 then raise exception 'WIRD-026 assigned teacher A must see only their private note, saw %',v_count; end if;
  select count(*) into v_count from quran_academy.assessment_error_private_notes
    where note='Private teacher-only note B';
  if v_count<>0 then raise exception 'WIRD-026 teacher A read another teacher private note'; end if;
  begin
    perform quran_academy.record_session_recitation_error(
      '51000000-0000-4000-8000-000000000001','72000000-0000-4000-8000-000000000018',
      2::smallint,3::smallint,'other','forbidden attempt',1,null,null,null);
    raise exception 'WIRD-026 unassigned teacher recorded an error';
  exception when insufficient_privilege then null;
  end;

  -- Admin sees both students' plans, errors and progress.

  perform set_config('request.jwt.claim.sub','6d000000-0000-4000-8000-000000000013',true);
  perform set_config('request.jwt.claims','{"sub":"6d000000-0000-4000-8000-000000000013","role":"authenticated"}',true);
  select count(*) into v_count from quran_academy.student_learning_plans;
  if v_count<>2 then raise exception 'WIRD-025 admin must see both plans, saw %',v_count; end if;
  select count(*) into v_count from quran_academy.assessment_errors;
  if v_count<>2 then raise exception 'WIRD-026 admin must see both errors, saw %',v_count; end if;
  select count(*) into v_count from quran_academy.assessment_error_private_notes;
  if v_count<>2 then raise exception 'WIRD-026 admin must see both teacher-private notes, saw %',v_count; end if;
  select count(*) into v_count from quran_academy.learning_plan_days where assessment_id is not null;
  if v_count<>2 then raise exception 'WIRD-025 admin must see both lesson-linked assessment references, saw %',v_count; end if;
  select count(*) into v_count from quran_academy.halaqa_learning_progress();
  if v_count<>2 then raise exception 'WIRD-027 admin must see both progress rows, saw %',v_count; end if;

end
$wird025027$;

rollback;
