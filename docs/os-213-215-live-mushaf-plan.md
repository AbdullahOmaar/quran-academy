# OS-213..215 — Live Mushaf implementation contract

**Status:** private Realtime client transport implemented and covered by contract tests; word-reader UI, server RLS, durable checkpoint, and corpus ingestion remain gated. No production migration or data change.  
**Canonical repository:** `AbdullahOmaar/quran-academy`  
**Stack:** stacked on `feat/wird-lesson-experience-phase1` / PR #147 because the lesson detail route is introduced there.  
**Owner constraints:** #147 remains open/unmerged through the demo; #145 stays frozen Draft. No deploy, migration application, account/session/price changes, parent role, or demo-secret access.

## 1. Group B boundary

The 15 Dec independent product review groups OS-213..215 with the live Mushaf and growth foundations:

- Teacher-controlled word/ayah position.
- Near-real-time position delivery to the student in the same lesson.
- Persisted lesson recitation position and correction/error markers.
- Public home services/programmes, placement and curriculum presentation.

This PR deliberately starts with the **live Mushaf technical contract** only. Public pricing/packages and paid-credit surfaces are excluded until the Owner supplies approved values. Placement and curriculum UI are separate slices after the word corpus and lesson sync contract are proven.

## 2. Existing foundations verified in the canonical repo

- The app already has a dedicated teacher/student session detail route on PR #147; the new work must compose into that route, not create a second lesson system.
- Existing Quran foundation tables in `quran_academy` include `riwayat`, `quran_surahs`, `quran_ayahs`, and `quran_ayah_texts`. The base migration defines the verse-text slot (`text_ar`, `source_name`, `source_version`), while the corpus is seeded separately; it does **not** define stable word rows. The connected PGOS project is inaccessible, so live corpus seed presence/version remains unverified.
- Existing `learning_records`, `recitation_assessments`, and `assessment_errors` are the durable post-lesson learning/assessment foundation.
- `apps/web/src/lib/sync.tsx` owns the authenticated Supabase client; do not create a second client or use a service-role key in the browser.
- `docs/ui-ux-reference-nusuk.md` is the design contract: preserve Wird identity; use the current Nusuk hierarchy, restrained outline icons, 390px-first responsive layout, light/dark parity, and no invented visual language.

## 3. Architecture decision

### Transport: private Realtime Broadcast, with a durable checkpoint

Use a private Supabase Realtime Broadcast topic scoped to a single session (`lesson:<session_uuid>:quran-position`). The client transport is now implemented in `apps/web/src/lib/sync.tsx` with authenticated-user checks, private channel configuration, acknowledgement-required sends, cross-session payload rejection, payload validation, and channel cleanup. A teacher action broadcasts only a compact position payload:

```ts
type QuranPosition = {
  sessionId: string
  surahId: number
  ayahNumber: number
  wordIndex: number
  sequence: number
  updatedAt: string
}
```

The student subscribes to the same private topic. The teacher is the only publisher. The student is read-only. Sequence numbers prevent an older/out-of-order message from moving the reader backwards. The client must show connection state and last confirmed position; it must never claim a change synced until the Broadcast send is acknowledged.

Persist the last confirmed checkpoint and correction markers through a narrowly scoped authenticated server/database operation. Do not make every cursor movement a durable write. A checkpoint is written on deliberate teacher pause/end or at a bounded interval chosen after measurement. Reconnect loads the last durable checkpoint, then resumes live Broadcast.

### Authorization

- Topic must be private.
- RLS on `realtime.messages` must authorize both SELECT (join/listen) and INSERT (broadcast) against the active academy membership and the exact session relationship.
- Teacher can publish only when `auth.uid()` maps to the assigned active teacher for the session and session status is active.
- Assigned student can subscribe only to their own session.
- Admin read access is limited to active academy membership; admin publishing is not allowed by default.
- Never trust role, teacherId, studentId, academyId, or session status supplied only by the browser. Resolve those from authenticated membership and database rows.
- Keep the payload free of student PII, meeting URLs, names, email addresses, or assessment values.
- Revocation caveat: Realtime authorization is evaluated at join/token refresh and cached for the connection. Disconnect/revalidate on auth changes and session completion; do not assume a mid-connection membership removal instantly revokes an existing socket.

### Quran corpus prerequisite

Before rendering word-level controls, verify the separately seeded verse corpus and provide a verified, licensed word-level Quran corpus for the selected riwayah with stable IDs:
`riwayah_code + surah_id + ayah_number + word_index`.
Do not split Arabic verse strings heuristically at runtime: diacritics, waqf signs, basmala, and orthographic variants make that unstable. The corpus ingestion must be versioned, checksummed, and tested against surah/ayah counts. Until then, render the existing surah/ayah learning references only; do not fabricate Quran text or word indices.

### Error/correction markers

Correction markers are attached to a stable word reference and categorized (for example tajweed, memorization, pronunciation, stop/start) with a short teacher note. They are persisted with the lesson's learning record/assessment, not broadcast as public room messages. Student visibility follows the existing assessment approval/visibility rules.

## 4. Delivery slices

1. **B0 — Contract (this PR):** architecture, security boundaries, data contract, prerequisites, and acceptance tests.
2. **B1 — Corpus:** verify rights/source and ingest one riwayah into normalized surah/ayah/word rows; validate counts/checksum; no public deployment.
3. **B2 — Server authorization + checkpoint:** migration with RLS and least privilege; test teacher/student/admin/outsider cases; do not apply to live until owner approves a maintenance window.
4. **B3 — Reader UI:** integrate into the existing PR #147 lesson detail page; teacher selects word, student sees it; Nusuk-like compact controls and a dedicated reader surface (not a crowded sheet).
5. **B4 — Error markers + recap:** teacher correction markers flow into the existing assessment/learning-record model; student sees approved feedback after completion.
6. **B5 — Evidence:** automated tests plus 390px teacher/student before/during/after screenshots, two authenticated test identities, realtime round-trip evidence, reconnect and unauthorized-access tests.

## 5. Acceptance contract

- Teacher's selected word appears for the assigned student without reload; measured p95 delivery target is documented from a repeatable test, not guessed.
- Student cannot publish a position or correction marker.
- Unassigned student, unrelated teacher, anonymous client, and inactive membership cannot join or receive the topic.
- Completed/cancelled sessions reject new broadcasts.
- Out-of-order sequence numbers are ignored.
- Disconnect/reconnect restores the last durable checkpoint without claiming unpersisted cursor movements.
- Arabic text remains selectable/readable at 390px, RTL, light and dark modes, and keyboard/screen-reader states.
- No Quran text is displayed without a verified corpus and riwayah label.
- No meeting URL or personal data enters Realtime payloads.
- Existing lesson page, meeting eligibility, attendance, and assessment flows remain regression-green.

## 6. Explicitly excluded from this PR

- No price, package, wallet, credits, invoices, payouts, payment provider, or financial policy.
- No owner demo credentials/secrets.
- No public homepage redesign or unapproved service/package copy.
- No parent/guardian role or flow.
- No database migration execution, production seed, live account/session changes, deployment, or merge.
- No edits to PR #147 or PR #145.

## 7. Research references

- Supabase recommends Broadcast over Postgres Changes for scalable realtime delivery and documents private-channel authorization via RLS: https://supabase.com/docs/guides/realtime/subscribing-to-database-changes
- Private channel authorization policies govern SELECT (receive) and INSERT (send) on `realtime.messages`; do not create or alter the managed `realtime` schema/table: https://supabase.com/docs/guides/realtime/authorization
- Authorization is cached for the connection until token refresh/expiry; reconnect/revalidate after membership/session changes: https://supabase.com/docs/guides/realtime/authorization

## 8. Status honesty

This PR now contains the client-side Realtime transport, not an end-to-end live Mushaf experience. The transport cannot securely deliver until the matching `realtime.messages` RLS policies are implemented, and the reader UI cannot select real words until the licensed, riwayah-specific stable word corpus is verified. The canonical PGOS project `qkwdyqocazwhojpyifbv` was not accessible through the connected Supabase account during this run, and Linear does not contain identifiers `OS-209..OS-225`. Therefore no OS issue status or `public.pgos_records` progress value was changed. Do not update an unrelated Supabase project as a substitute.
