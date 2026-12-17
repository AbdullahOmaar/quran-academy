-- WIRD-090: adversarial isolation for Quran.ws Mushaf channels and checkpoints.
-- Uses the disposable two-student/two-teacher identities seeded by OS-207.
begin;

insert into quran_academy.halaqat(id,academy_id,name,teacher_id,is_active)
values ('82000000-0000-4000-8000-000000000003','51000000-0000-4000-8000-000000000001',
  'Quran reader isolated group','71000000-0000-4000-8000-000000000017',true)
on conflict (id) do nothing;
update quran_academy.enrollments
set halaqa_id='82000000-0000-4000-8000-000000000003'
where academy_id='51000000-0000-4000-8000-000000000001'
  and student_id='7c000000-0000-4000-8000-000000000028';
delete from quran_academy.sessions
where academy_id='51000000-0000-4000-8000-000000000001'
  and student_id='7c000000-0000-4000-8000-000000000028'
  and teacher_id='56000000-0000-4000-8000-000000000006';
insert into quran_academy.sessions(
  id,academy_id,halaqa_id,student_id,teacher_id,title,mode,status,starts_at,ends_at,created_by
) values (
  '82000000-0000-4000-8000-000000000005','51000000-0000-4000-8000-000000000001',
  '82000000-0000-4000-8000-000000000003','7c000000-0000-4000-8000-000000000028',
  '71000000-0000-4000-8000-000000000017','Quran reader second student lesson','online','active',
  now()-interval '5 minutes',now()+interval '25 minutes',
  '6e000000-0000-4000-8000-000000000014'
) on conflict (id) do update set
  halaqa_id=excluded.halaqa_id,student_id=excluded.student_id,teacher_id=excluded.teacher_id,
  status=excluded.status,starts_at=excluded.starts_at,ends_at=excluded.ends_at;

insert into quran_academy.mushaf_position_checkpoints(
  academy_id,session_id,teacher_id,surah_id,ayah_number,page_number,word_id,riwayah_code,
  sequence_number,is_visible,updated_by
) values
 ('51000000-0000-4000-8000-000000000001','63000000-0000-4000-8000-000000000013',
  '56000000-0000-4000-8000-000000000006',2,1,2,'hafs:2:1:1','hafs',1,true,'54000000-0000-4000-8000-000000000004'),
 ('51000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000005',
  '71000000-0000-4000-8000-000000000017',2,1,2,'hafs:2:1:1','hafs',1,true,'6e000000-0000-4000-8000-000000000014')
on conflict (academy_id,session_id) do update set
  page_number=excluded.page_number,word_id=excluded.word_id,riwayah_code=excluded.riwayah_code,
  sequence_number=excluded.sequence_number,is_visible=excluded.is_visible,updated_by=excluded.updated_by;

do $quran090_policies$
declare
  v_count integer;
begin
  select count(*) into v_count from pg_policies
  where schemaname='realtime' and tablename='messages'
    and policyname='wird_quran_mushaf_channel_read' and cmd='SELECT'
    and coalesce(qual,'') like '%quran_mushaf_topic_access%';
  if v_count<>1 then raise exception 'private Realtime read policy is missing or not session-authorized'; end if;
  select count(*) into v_count from pg_policies
  where schemaname='realtime' and tablename='messages'
    and policyname='wird_quran_mushaf_channel_teacher_publish' and cmd='INSERT'
    and coalesce(with_check,'') like '%quran_mushaf_topic_access%';
  if v_count<>1 then raise exception 'teacher-only Realtime publish policy is missing or not session-authorized'; end if;
end
$quran090_policies$;

do $quran090_word_range$
begin
  begin
    update quran_academy.mushaf_position_checkpoints
    set word_id='hafs:115:1:1'
    where session_id='63000000-0000-4000-8000-000000000013';
    raise exception 'out-of-range surah ID was accepted in a Quran word reference';
  exception when check_violation then null; end;
end
$quran090_word_range$;

set local role authenticated;
do $quran090$
declare
  v_count integer;
begin
  -- Student A: own channel is readable, B's channel is not, and neither channel is writable.
  perform set_config('request.jwt.claim.sub','57000000-0000-4000-8000-000000000007',true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub','57000000-0000-4000-8000-000000000007','role','authenticated')::text,true);
  begin
    insert into quran_academy.mushaf_position_checkpoints(academy_id,session_id,teacher_id,surah_id,ayah_number,page_number,word_id,riwayah_code,sequence_number,is_visible,updated_by)
    values ('51000000-0000-4000-8000-000000000001','82000000-0000-4000-8000-000000000005','71000000-0000-4000-8000-000000000017',2,1,2,'hafs:2:1:1','hafs',2,true,'57000000-0000-4000-8000-000000000007');
    raise exception 'student A inserted a teacher-owned checkpoint';
  exception when insufficient_privilege then null; end;
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='63000000-0000-4000-8000-000000000013';
  if v_count<>1 then raise exception 'student A cannot read own checkpoint'; end if;
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='82000000-0000-4000-8000-000000000005';
  if v_count<>0 then raise exception 'student A read student B checkpoint'; end if;
  update quran_academy.mushaf_position_checkpoints set sequence_number=2 where session_id='63000000-0000-4000-8000-000000000013';
  get diagnostics v_count = row_count;
  if v_count<>0 then raise exception 'student A modified a teacher-owned checkpoint'; end if;

  -- Student B: the inverse relationship is enforced; guessing A's session ID grants nothing.
  perform set_config('request.jwt.claim.sub','7a000000-0000-4000-8000-000000000026',true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub','7a000000-0000-4000-8000-000000000026','role','authenticated')::text,true);
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='82000000-0000-4000-8000-000000000005';
  if v_count<>1 then raise exception 'student B cannot read own checkpoint'; end if;
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='63000000-0000-4000-8000-000000000013';
  if v_count<>0 then raise exception 'student B read student A checkpoint'; end if;
  update quran_academy.mushaf_position_checkpoints set sequence_number=3 where session_id='82000000-0000-4000-8000-000000000005';
  get diagnostics v_count = row_count;
  if v_count<>0 then raise exception 'student B modified a teacher-owned checkpoint'; end if;

  -- Guardian access is intentionally excluded from the teacher/student reading channel.
  perform set_config('request.jwt.claim.sub','60000000-0000-4000-8000-000000000010',true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub','60000000-0000-4000-8000-000000000010','role','authenticated')::text,true);
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='63000000-0000-4000-8000-000000000013';
  if v_count<>0 then raise exception 'guardian read student A checkpoint'; end if;
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='82000000-0000-4000-8000-000000000005';
  if v_count<>0 then raise exception 'guardian read student B checkpoint'; end if;

  -- Teacher A can publish only to A's session and cannot inspect B's checkpoint.
  perform set_config('request.jwt.claim.sub','54000000-0000-4000-8000-000000000004',true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub','54000000-0000-4000-8000-000000000004','role','authenticated')::text,true);
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='63000000-0000-4000-8000-000000000013';
  if v_count<>1 then raise exception 'teacher A cannot read own checkpoint'; end if;
  update quran_academy.mushaf_position_checkpoints set sequence_number=2,updated_by='54000000-0000-4000-8000-000000000004' where session_id='63000000-0000-4000-8000-000000000013';
  get diagnostics v_count = row_count;
  if v_count<>1 then raise exception 'teacher A cannot update own checkpoint'; end if;
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='82000000-0000-4000-8000-000000000005';
  if v_count<>0 then raise exception 'teacher A read student B checkpoint'; end if;
  update quran_academy.mushaf_position_checkpoints set sequence_number=3,updated_by='54000000-0000-4000-8000-000000000004' where session_id='82000000-0000-4000-8000-000000000005';
  get diagnostics v_count = row_count;
  if v_count<>0 then raise exception 'teacher A modified student B checkpoint'; end if;

  -- Teacher B can publish to B only.
  perform set_config('request.jwt.claim.sub','6e000000-0000-4000-8000-000000000014',true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub','6e000000-0000-4000-8000-000000000014','role','authenticated')::text,true);
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='82000000-0000-4000-8000-000000000005';
  if v_count<>1 then raise exception 'teacher B cannot read own checkpoint'; end if;
  select count(*) into v_count from quran_academy.mushaf_position_checkpoints where session_id='63000000-0000-4000-8000-000000000013';
  if v_count<>0 then raise exception 'teacher B read student A checkpoint'; end if;
  update quran_academy.mushaf_position_checkpoints set sequence_number=2,updated_by='6e000000-0000-4000-8000-000000000014' where session_id='82000000-0000-4000-8000-000000000005';
  get diagnostics v_count = row_count;
  if v_count<>1 then raise exception 'teacher B cannot update own checkpoint'; end if;
end
$quran090$;

rollback;
