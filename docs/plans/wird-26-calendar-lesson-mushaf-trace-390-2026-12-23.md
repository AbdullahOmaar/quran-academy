# WIRD-26 — read-only calendar → same lesson → Mushaf trace (390px)

Date: 2026-12-23
Base: `main` / `d05a5421fb5c1e50681f22771d5ca0908fde8e79`
Branch: `evidence/wird-26-calendar-lesson-mushaf-trace-390-2026-12-23`
Scope: one partial item only — **#26** from the 29-item owner map.

## Goal
Strengthen the existing authenticated live proof so the exact same already-assigned production lesson is explicitly traced from the role calendar, to its canonical lesson detail route, and then to opening the Mushaf. This is evidence work; it does not change the product UI or production data.

## Pre-implementation audit
- Read the controlling 29-item evidence map: `docs/evidence/owner-visual-delivery-and-29-map-2026-12-23.md`. Baseline remains 16 proven / 10 partial / 3 blocked.
- Read `.github/workflows/live-production-role-mushaf.yml` and `apps/web/scripts/live-filled-demo-390.mjs`.
- Existing script already reads an assigned non-demo lesson, navigates to `/{role}/session/{lessonId}`, asserts the displayed title against that row, then opens the Mushaf with a real pointer click. The summary currently records the ID and Mushaf result but does not explicitly serialize each link in the route trace.
- Latest post-deploy artifact `17645708153` confirms student/teacher share lesson ID `1a4d2122-b9c7-4ee5-aa65-b81e2b729e47`, the Mushaf opens in both, and the script reports `writes=none` / `wordBroadcasts=none`. The separate assessment/sync lifecycle is owner-blocked and out of scope.

## Planned files
1. `apps/web/scripts/live-filled-demo-390.mjs` — serialize calendar route + selected lesson ID, canonical detail route + rendered title + same ID, and Mushaf-open proof + same ID; capture a distinct lesson-detail screenshot before opening the reader.
2. `apps/web/scripts/live-filled-demo-390-contract.test.mjs` (or the existing adjacent contract test if one exists) — enforce the trace fields and same-ID invariant in source.
3. `.github/workflows/live-production-role-mushaf.yml` — if needed, add this branch only to the post-merge read-only UI/UX classification so a post-deploy run cannot fall through to the standard production-write scenario when the opt-in secret is enabled. Do not add the branch to the PR trigger allowlist and do not activate the PR `live-production-qa` gate.
4. `docs/evidence/wird-26-calendar-lesson-mushaf-390-2026-12-23.md` — final evidence, exact SHA, screenshots/JSON, CI outcomes, deployment and limitations.

## Safety
- Reuse only an existing authenticated, assigned, non-demo lesson row; no lesson/session creation, scheduling, publishing, deletion, attendance, assessment, homework, price, package, auth, Supabase, RLS, migration, or environment writes.
- No word selection, page navigation, checkpoint write, or broadcast; opening the existing Mushaf reader only.
- Do not change `VITE_SUPABASE_URL` or secrets; Supabase project remains `xcgyepborwglivrmyyto`.
- Keep PR #200 deferred and untouched. No second branch or WIP.

## Acceptance
- For student and teacher (and admin if the existing script covers it), the JSON contains a three-step trace: calendar → canonical detail → Mushaf.
- All three steps use the same exact lesson UUID; the detail title matches the assigned calendar row after safe display-title normalization.
- Distinct 390×844 screenshots exist for lesson detail and Mushaf open; source origin is `https://wirdacademy.pages.dev`, and deployed SHA/bundle are recorded.
- Report read-only constraints explicitly. No write/delete request is made by the proof path.
- Exact-head validation/build/GitGuardian pass. PR remains isolated to this one item; live-production-qa stays skipped on the PR. Post-merge verification must remain explicitly read-only and must not create/publish a class.
- If no legitimate assigned lesson is visible, record the exact owner blocker and do not fabricate a session.
