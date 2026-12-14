-- Payment proof submission is a student-owned operation; RLS constrains rows.
-- Authenticated users may read only rows allowed by payment_submissions policies
-- and submit their own pending proofs. Review/update remains admin-only via RLS.
do $$
begin
  if to_regclass('quran_academy.payment_submissions') is null then
    raise exception 'Wird payment_submissions table must exist before API grants are applied';
  end if;
end
$$;

grant select, insert on table quran_academy.payment_submissions to authenticated;
