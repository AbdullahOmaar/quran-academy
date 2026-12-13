-- Group 5 / item 19: durable in-app academy notifications and per-account read receipts.
create table if not exists quran_academy.academy_notifications (
 id uuid primary key default gen_random_uuid(),
 academy_id uuid not null references quran_academy.academies(id) on delete cascade,
 sender_user_id uuid not null references quran_academy.profiles(id),
 recipient_email text,
 title text not null check (char_length(btrim(title)) between 1 and 90),
 body text not null check (char_length(btrim(body)) between 1 and 500),
 created_at timestamptz not null default now()
);
create index if not exists academy_notifications_recipient_created_idx
 on quran_academy.academy_notifications(academy_id, lower(recipient_email), created_at desc);
create table if not exists quran_academy.academy_notification_reads (
 notification_id uuid not null references quran_academy.academy_notifications(id) on delete cascade,
 user_id uuid not null references quran_academy.profiles(id) on delete cascade,
 read_at timestamptz not null default now(),
 primary key(notification_id,user_id)
);
create index if not exists academy_notification_reads_user_idx
 on quran_academy.academy_notification_reads(user_id,read_at desc);
alter table quran_academy.academy_notifications enable row level security;
alter table quran_academy.academy_notification_reads enable row level security;
drop policy if exists "members read addressed academy notifications" on quran_academy.academy_notifications;
create policy "members read addressed academy notifications" on quran_academy.academy_notifications for select to authenticated
 using (private.is_academy_member(academy_id) and (private.is_academy_admin(academy_id) or recipient_email is null or lower(recipient_email)=lower((select auth.jwt()->>'email'))));
drop policy if exists "admins create academy notifications" on quran_academy.academy_notifications;
create policy "admins create academy notifications" on quran_academy.academy_notifications for insert to authenticated
 with check (sender_user_id=(select auth.uid()) and private.is_academy_admin(academy_id));
drop policy if exists "users read own notification receipts" on quran_academy.academy_notification_reads;
create policy "users read own notification receipts" on quran_academy.academy_notification_reads for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists "users create own notification receipts" on quran_academy.academy_notification_reads;
create policy "users create own notification receipts" on quran_academy.academy_notification_reads for insert to authenticated
 with check (user_id=(select auth.uid()) and exists (
  select 1 from quran_academy.academy_notifications n where n.id=notification_id
   and private.is_academy_member(n.academy_id)
   and (private.is_academy_admin(n.academy_id) or n.recipient_email is null or lower(n.recipient_email)=lower((select auth.jwt()->>'email')))
 ));
