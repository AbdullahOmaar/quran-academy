-- Owner clarification 2026-12-11: one academy owner; everyone else is a user with a role.
create unique index if not exists tenant_memberships_single_owner
  on quran_academy.tenant_memberships (tenant_id)
  where role = 'owner';
