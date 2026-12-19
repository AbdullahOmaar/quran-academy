-- Keep the OS-207 transactional applier compatible with the production
-- session and assessment tables. These nullable UUID keys preserve existing
-- rows while making worker replay idempotent for newly queued operations.
-- Safe to re-run.

alter table quran_academy.sessions
  add column if not exists client_operation_id uuid;

alter table quran_academy.recitation_assessments
  add column if not exists client_operation_id uuid;

-- The applier uses ON CONFLICT (academy_id, client_operation_id) DO NOTHING.
-- Ordinary unique indexes allow multiple NULLs while enforcing stable IDs.
create unique index if not exists sessions_academy_client_operation_id_key
  on quran_academy.sessions (academy_id, client_operation_id);

create unique index if not exists recitation_assessments_academy_client_operation_id_key
  on quran_academy.recitation_assessments (academy_id, client_operation_id);
