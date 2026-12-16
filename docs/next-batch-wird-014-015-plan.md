# Next batch execution plan — WIRD-014 / WIRD-015

**Branch:** `feat/wird-audio-catalog-player-batch`  
**Baseline:** `94274b31de9fc4f94551ca95bbb912f438eab942` (PR #184 merge)  
**Scope:** WIRD-014 recitation catalog + WIRD-015 listening experience. This is a WIRD roadmap batch only; it does not assert an OS-209..OS-225 mapping or change the owner-controlled PGOS tracker.

## 1. Goal

Complete the existing recitation catalogue and listening flow using the current Wird learning page, existing `recitation_audio` model, current tokens/components, and the approved Nusuk interaction principles. No parallel UI, new product shell, seeded copyrighted media, or unapproved external audio sources.

## 2. Pre-work findings

- `LearningModulesPage.tsx` already loads `recitation_audio` and renders native audio controls.
- The existing record already carries title, reciter, optional surah, riwayah, duration, source, license note, publication state and HTTPS audio URL.
- Admin creation currently captures title, reciter, URL, source and free-text license note; it does not capture surah/riwayah/duration as catalogue metadata.
- Existing audio playback is a per-row native control; there is no explicit selected-track queue, next/previous flow, or saved resume position.
- Current admin plan data is loaded from the canonical active plans source; this batch must preserve dynamic admin-managed plans and must not edit prices, package amounts, billing or payment settings.

## 3. Implementation scope

### WIRD-014 — catalogue
- Inspect the live schema source, migration history, grants and RLS policies before any data-model change.
- Extend the existing admin catalogue form to capture available canonical surah and riwayah references plus optional duration, without inventing a Quran text/corpus or changing scoring semantics.
- Validate HTTPS URLs and required provenance fields in the client and trusted write boundary where the current architecture supports it.
- Keep unpublished entries hidden from student playback; retain role/academy isolation and admin-only catalogue management.
- Do not seed real recordings. A playable item must have owner-approved source and license/permission evidence.

### WIRD-015 — listening
- Add an accessible selected-track player/queue over the existing catalogue, with explicit play/pause, previous/next, progress and elapsed/remaining time where duration is known.
- Persist resume position safely per authenticated user and track; do not leak positions between users or academies.
- No autoplay; no surprise audio on route entry; no background playback assumptions.
- Preserve native media controls as a resilient fallback and show a designed unavailable state for expired/invalid sources.
- Use the existing page and visual tokens. Short metadata forms remain closed Bottom Sheets; a genuinely crowded editor remains a dedicated page.

## 4. Files to inspect/change (only as justified by the source audit)

- `apps/web/src/LearningModulesPage.tsx`
- `apps/web/src/lib/sync.tsx`
- `apps/web/src/styles.css` (only if existing token/layout rules need a responsive player treatment)
- `supabase/schema.sql` and the relevant `supabase/migrations/*learning_modules*` only if the audited schema proves a required additive migration is missing
- `supabase/tests/*learning*` and `apps/web/scripts/*learning*` for role, provenance, player and responsive contracts
- This plan document and the existing live-evidence audit document

No unrelated files or UI areas are in scope.

## 5. Required checks

- Existing `npm run build` and `npm run check`.
- Existing learning-module role-scope, contest lifecycle and homework/report contract tests.
- New tests for HTTPS/provenance validation, unpublished visibility, academy/role isolation, selected-track queue order, next/previous boundaries, pause/resume, saved position isolation, invalid media and no-autoplay.
- Playwright at 390px for Arabic/English and light/dark, including the audio section and closed-by-default form; no horizontal overflow.
- Re-run the existing full student/teacher/admin journey and the live post-deploy workflow on the exact merge SHA.

## 6. Acceptance

- Admin can add a catalogue entry with canonical metadata and traceable source/permission; no unapproved media is published.
- Students see only published, authorized catalogue entries.
- Playback works without autoplay; queue navigation and resume behave deterministically and do not cross account/academy boundaries.
- All existing contest, homework, report, plans/prices, auth, and role-isolation contracts remain green.
- UI reuses the existing Wird/Nusuk-aligned design system; all short forms use full-width Bottom Sheets, crowded editing stays a page.
- Exact-head CI passes, PR merges, push-triggered Cloudflare deployment succeeds, and live bundle/390px checks verify the shipped build.

## 7. Explicitly deferred / owner gates

- **WIRD-013 is not included in implementation** until the owner resolves the eight policy decisions in `docs/proposed-wird013-contest-evidence.md` (eligible record types, controlling timestamp, one vs multiple records, assessment requirement, score formula/range/rounding, record reuse, correction policy, and evidence window). No scoring formula will be invented.
- Actual audio source URLs, reciter rights and license approvals remain owner-provided. No copyrighted or unverified recordings will be seeded.
- No prices, package definitions, financial settings, demo accounts, auth credentials, hosted secrets, or production data are changed.
- No hosted Supabase changes are performed unless a concrete migration/RLS need is proven and explicitly authorized. This batch starts with source-level inspection and disposable test coverage.
- #36 and #52 remain open until their separate localization and live worker/two-device gates are directly evidenced; this feature batch cannot close them.

## 8. Execution rule

This plan is committed before implementation. One branch only until its PR is merged and closed. Do not push implementation until the source/schema/RLS audit and local checks pass; if a check fails twice for the same root cause, stop repeated patching and record one root-cause correction plan.
