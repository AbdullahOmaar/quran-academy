begin;

alter table quran_academy.student_profiles
  add column if not exists bio text,
  add column if not exists age_years integer check (age_years is null or age_years between 3 and 120),
  add column if not exists country text,
  add column if not exists languages text[] not null default '{}',
  add column if not exists learning_goal text,
  add column if not exists level text;

alter table quran_academy.teacher_profiles
  add column if not exists bio text,
  add column if not exists age_years integer check (age_years is null or age_years between 18 and 100),
  add column if not exists country text,
  add column if not exists languages text[] not null default '{}',
  add column if not exists experience_years integer check (experience_years is null or experience_years between 0 and 80),
  add column if not exists ijazat text[] not null default '{}',
  add column if not exists services text[] not null default '{}';

grant select,update on quran_academy.student_profiles to authenticated;
grant select,update on quran_academy.teacher_profiles to authenticated;
commit;
