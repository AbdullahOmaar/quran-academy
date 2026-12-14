# G3 — Typed operations and reliable cloud synchronization

Status: implementation in progress. This PR hardens client delivery; it does not claim production synchronization is complete.

## Canonical scope

G3 is the typed-operations and real cloud-sync group from the approved G1–G9 plan. It covers durable command delivery, transactional application, idempotency, retries, role/object authorization, truthful status, normalized database reads, and cross-device verification.

The dedicated production Supabase project is owner-designated as `xcgyepborwglivrmyyto`. No other project may be substituted. No live SQL, migration, function deployment, storage mutation, or environment change is permitted without access to that exact project.

## Changes in this PR

- Enqueuing a validated typed command now immediately attempts to deliver it to the authenticated user's protected inbox.
- Pending commands are polled with bounded exponential delay until the trusted worker confirms `applied`; conflict/failed rows remain visible for review and are not silently deleted.
- A restored authenticated session resumes delivery of that account's pending commands.
- Signing out cancels the scheduled client retry so one account's queue is not polled under another account's session.
- Node contract coverage protects the enqueue/dispatch/retry lifecycle.

## Existing server-side foundation

The canonical schema contains the typed operation inbox, unique academy/client operation identity, atomic `FOR UPDATE SKIP LOCKED` claims, leases, retry metadata, and transactional handlers for session scheduling, attendance, and recitation. The Edge Function worker is present in source. CI exercises disposable PostgreSQL schema/RLS, role/object authorization, idempotent replay, and concurrent claims.

## Remaining acceptance gates (not claimed complete)

- Verify the exact migration chain against a clean disposable PostgreSQL database in CI.
- Deploy the worker and configure its secret only after authorized access to `xcgyepborwglivrmyyto`.
- Prove a real authenticated normalized write/read and a second-device read-after-write.
- Prove network interruption, retry recovery, duplicate delivery, concurrent worker behavior, and no lost records against the dedicated project.
- Capture 390px Arabic/English evidence for affected student, teacher, and admin flows on the exact PR head.

## Safety boundary

The GitHub Actions PostgreSQL service is disposable CI only. No credentials, data, or resources from unrelated Supabase projects may be used. The browser must never receive a service-role key. An inbox insert is only `queued`; it is never displayed as `applied` until the worker confirms the normalized transaction.
