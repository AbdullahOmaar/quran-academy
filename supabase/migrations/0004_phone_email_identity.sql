-- Owner order 2026-12-11: every user bound to phone and email; sign in with either.
alter table quran_academy.persons add column if not exists phone text;
alter table quran_academy.persons add column if not exists email text;
create unique index if not exists persons_phone_unique on quran_academy.persons (phone) where phone is not null;
create unique index if not exists persons_email_unique on quran_academy.persons (lower(email)) where email is not null;
-- Guardian-student link already enforced by guardian_relationships + guardian_access_grants FKs.
