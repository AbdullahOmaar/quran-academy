-- OS-209: persist and validate the selected meeting provider with scheduled sessions.
begin;
alter table quran_academy.sessions
  add column if not exists meeting_provider text not null default 'zoom';
alter table quran_academy.sessions
  drop constraint if exists sessions_meeting_provider_check;
alter table quran_academy.sessions
  add constraint sessions_meeting_provider_check check (meeting_provider in ('zoom','meet'));

create or replace function quran_academy.apply_claimed_academy_operation(
  p_operation_id uuid,
  p_worker_id text
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_op quran_academy.offline_operations%rowtype;
  v_membership quran_academy.academy_memberships%rowtype;
  v_session quran_academy.sessions%rowtype;
  v_actor_teacher uuid;
  v_actor_student uuid;
  v_entity_id uuid;
  v_data jsonb;
  v_status text;
  v_message text;
  v_state text;
  v_meeting_url text;
  v_meeting_provider text;
  v_surah_name text;
  v_range_text text;
  v_range_match text[];
  v_surah_id smallint;
  v_ayah_from smallint;
  v_ayah_to smallint;
  v_ayah_count smallint;
  v_assessment jsonb;
begin
  select * into v_op
  from quran_academy.offline_operations
  where id = p_operation_id and status = 'processing' and claimed_by = p_worker_id
  for update;

  if not found then
    raise exception using errcode = '42501', message = 'operation is not leased by this worker';
  end if;

  begin
    if v_op.operation_type not in ('session.schedule','attendance.mark','recitation.submit') then
      raise exception using errcode = '22023', message = 'unsupported operation type';
    end if;
    if coalesce(v_op.payload->>'version','') <> '1' or coalesce(jsonb_typeof(v_op.payload->'data'),'') <> 'object' then
      raise exception using errcode = '22023', message = 'invalid operation envelope';
    end if;

    v_entity_id := (v_op.payload->>'entity_id')::uuid;
    v_data := v_op.payload->'data';

    select * into v_membership
    from quran_academy.academy_memberships m
    where m.academy_id = v_op.academy_id
      and m.user_id = v_op.created_by
      and m.is_active = true;

    if not found then
      raise exception using errcode = '42501', message = 'active academy membership required';
    end if;

    select t.id into v_actor_teacher
    from quran_academy.teachers t
    where t.academy_id = v_op.academy_id and t.membership_id = v_membership.id;
    select s.id into v_actor_student
    from quran_academy.students s
    where s.academy_id = v_op.academy_id and s.membership_id = v_membership.id;

    if v_op.operation_type = 'session.schedule' then
      v_meeting_provider := coalesce(nullif(v_data->>'meetingProvider',''),'zoom');
      v_meeting_url := nullif(btrim(coalesce(v_data->>'meetingUrl','')),'');
      if v_meeting_provider not in ('zoom','meet') then
        raise exception using errcode = '22023', message = 'unsupported meeting provider';
      end if;
      if v_meeting_url is not null and (
        (v_meeting_provider='zoom' and v_meeting_url !~* '^https://(zoom\.us|([a-z0-9-]+\.)+zoom\.us)/(j|my|s)/[A-Za-z0-9_-]+([/?#][^[:space:]]*)?$')
        or (v_meeting_provider='meet' and v_meeting_url !~* '^https://meet\.google\.com/[a-z]{3}-[a-z]{4}-[a-z]{3}/?([?#][^[:space:]]*)?$')
      ) then
        raise exception using errcode = '22023', message = 'meeting URL does not match the selected provider';
      end if;
      if v_membership.role not in ('owner','admin')
        and not (v_membership.role = 'teacher' and v_actor_teacher = (v_data->>'teacherId')::uuid) then
        raise exception using errcode = '42501', message = 'role cannot schedule this session';
      end if;
      if not exists (select 1 from quran_academy.students s where s.academy_id=v_op.academy_id and s.id=(v_data->>'studentId')::uuid and s.is_active) then
        raise exception using errcode = '42501', message = 'student is not active in this academy';
      end if;
      if not exists (select 1 from quran_academy.teachers t where t.academy_id=v_op.academy_id and t.id=(v_data->>'teacherId')::uuid and t.is_active) then
        raise exception using errcode = '42501', message = 'teacher is not active in this academy';
      end if;
      if v_membership.role = 'teacher' and not (
        exists (
          select 1 from quran_academy.sessions assigned_session
          where assigned_session.academy_id = v_op.academy_id
            and assigned_session.student_id = (v_data->>'studentId')::uuid
            and assigned_session.teacher_id = v_actor_teacher
            and assigned_session.status <> 'cancelled'
        )
        or exists (
          select 1
          from quran_academy.enrollments e
          join quran_academy.halaqat h
            on h.academy_id = e.academy_id and h.id = e.halaqa_id
          where e.academy_id = v_op.academy_id
            and e.student_id = (v_data->>'studentId')::uuid
            and e.status = 'active'
            and e.starts_on <= current_date
            and (e.ends_on is null or e.ends_on >= current_date)
            and h.teacher_id = v_actor_teacher
            and h.is_active = true
        )
      ) then
        raise exception using errcode = '42501', message = 'teacher is not assigned to this student';
      end if;
      insert into quran_academy.sessions (
        id, academy_id, student_id, teacher_id, title, mode, starts_at, ends_at,
        meeting_url, meeting_provider, created_by, client_operation_id
      ) values (
        v_entity_id, v_op.academy_id, (v_data->>'studentId')::uuid, (v_data->>'teacherId')::uuid,
        trim(v_data->>'title'), coalesce(v_data->>'mode','online')::quran_academy.session_mode,
        (v_data->>'startsAt')::timestamptz, (v_data->>'endsAt')::timestamptz,
        v_meeting_url, v_meeting_provider, v_op.created_by, v_op.client_operation_id
      ) on conflict (academy_id, client_operation_id) do nothing;

    elsif v_op.operation_type = 'attendance.mark' then
      select * into v_session
      from quran_academy.sessions s
      where s.academy_id = v_op.academy_id and s.id = (v_data->>'sessionId')::uuid;
      if not found or v_session.student_id <> (v_data->>'studentId')::uuid then
        raise exception using errcode = '42501', message = 'attendance target is outside the session roster';
      end if;
      if v_membership.role not in ('owner','admin')
        and not (v_membership.role = 'teacher' and v_actor_teacher = v_session.teacher_id) then
        raise exception using errcode = '42501', message = 'role cannot mark this session attendance';
      end if;
      insert into quran_academy.attendance (
        academy_id, session_id, student_id, status, marked_by, client_operation_id
      ) values (
        v_op.academy_id, v_session.id, v_session.student_id,
        (v_data->>'status')::quran_academy.attendance_status, v_op.created_by, v_op.client_operation_id
      ) on conflict (academy_id, session_id, student_id) do update
        set status=excluded.status, marked_by=excluded.marked_by,
            marked_at=now(), notes=excluded.notes,
            client_operation_id=excluded.client_operation_id;

    elsif v_op.operation_type = 'recitation.submit' then
      select * into v_session
      from quran_academy.sessions s
      where s.academy_id = v_op.academy_id and s.id = (v_data->>'sessionId')::uuid;
      if not found or v_session.student_id <> (v_data->>'studentId')::uuid then
        raise exception using errcode = '42501', message = 'recitation target is outside the session roster';
      end if;
      if v_membership.role not in ('owner','admin')
        and not (
          (v_membership.role = 'teacher' and v_actor_teacher = v_session.teacher_id)
          or (v_membership.role = 'student' and v_actor_student = v_session.student_id)
        ) then
        raise exception using errcode = '42501', message = 'role cannot submit this recitation';
      end if;
      v_surah_name := regexp_replace(trim(v_data->>'surahName'), '^سورة[[:space:]]*', '');
      select id, ayah_count into v_surah_id, v_ayah_count
      from quran_academy.quran_surahs where name_ar = v_surah_name;
      if not found then
        raise exception using errcode = '22023', message = 'surah is not present in the Quran catalogue';
      end if;
      v_range_text := translate(coalesce(v_data->>'verseRange',''),
        '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹','01234567890123456789');
      v_range_match := regexp_match(v_range_text, '([0-9]+)[[:space:]]*[-–—][[:space:]]*([0-9]+)');
      if v_range_match is not null then
        v_ayah_from := v_range_match[1]::smallint;
        v_ayah_to := v_range_match[2]::smallint;
      else
        v_range_match := regexp_match(v_range_text, '([0-9]+)');
        if v_range_match is not null then
          v_ayah_from := v_range_match[1]::smallint;
          v_ayah_to := v_ayah_from;
        elsif position('كامل' in v_range_text) > 0 then
          v_ayah_from := 1;
          v_ayah_to := v_ayah_count;
        else
          raise exception using errcode = '22023', message = 'recitation verse range is invalid';
        end if;
      end if;
      if v_ayah_from < 1 or v_ayah_to > v_ayah_count or v_ayah_from > v_ayah_to then
        raise exception using errcode = '22023', message = 'recitation verse range is outside the surah';
      end if;

      insert into quran_academy.learning_records (
        id, academy_id, student_id, teacher_id, record_type, riwayah_code,
        surah_from, ayah_from, surah_to, ayah_to, notes, homework,
        recorded_by, approval_status, client_operation_id
      ) values (
        v_entity_id, v_op.academy_id, v_session.student_id, v_session.teacher_id,
        (v_data->>'recordType')::quran_academy.learning_record_type,
        v_data->>'riwayahCode', v_surah_id, v_ayah_from, v_surah_id, v_ayah_to,
        nullif(v_data->>'notes',''), nullif(v_data->>'homework',''),
        v_op.created_by, 'pending', v_op.client_operation_id
      ) on conflict (academy_id, client_operation_id) do nothing;

      v_assessment := v_data->'assessment';
      if jsonb_typeof(v_assessment) = 'object' then
        insert into quran_academy.recitation_assessments (
          academy_id, learning_record_id, student_id, teacher_id,
          overall_score, memorization_score, tajweed_score, fluency_score, focus_score,
          strengths, improvement_notes, homework, client_operation_id
        ) values (
          v_op.academy_id, v_entity_id, v_session.student_id, v_session.teacher_id,
          (v_assessment->>'overallScore')::smallint,
          (v_assessment->>'memorizationScore')::smallint,
          (v_assessment->>'tajweedScore')::smallint,
          (v_assessment->>'fluencyScore')::smallint,
          (v_assessment->>'focusScore')::smallint,
          nullif(v_assessment->>'strengths',''),
          nullif(v_assessment->>'improvementNotes',''),
          nullif(v_assessment->>'homework',''),
          v_op.client_operation_id
        ) on conflict (academy_id, client_operation_id) do nothing;
      end if;
    end if;

    update quran_academy.offline_operations
    set status='applied', applied_at=now(), synced_at=now(), claimed_by=null,
        lease_expires_at=null, last_error_code=null, last_error_message=null,
        error_message=null, updated_at=now()
    where id = p_operation_id;
    return 'applied';
  exception when others then
    get stacked diagnostics v_message = message_text, v_state = returned_sqlstate;
    if v_state in ('42501','22023','22P02','23503','23514','23502') then
      update quran_academy.offline_operations
      set status='conflict', last_error_code=v_state, last_error_message=left(v_message,500),
          error_message=left(v_message,500), claimed_by=null, lease_expires_at=null, updated_at=now()
      where id = p_operation_id;
      return 'conflict';
    end if;
    raise;
  end;
end;
$$;

commit;
