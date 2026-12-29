# Evidence — post-#469 production and WIRD-14 retry continuity

Date: 2026-12-29 (EET)  
PR: #470 — https://github.com/AbdullahOmaar/quran-academy/pull/470  
Branch: `fix/wird-14-retry-last-known-learning-2026-12-29`  
Evidence head at capture: `7ef990a80aa20c16dae8fc665c671deccc9f7bf1`  
Production/main base: `363290d636cf5b612c0f7c2df7680b8bcf79f3b2`

## Production readback — observed live

Source: `live-production-qa`, run [52433568122](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52433568122), job [162199130098](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52433568122/job/162199130098).  
Artifact: [post468-live-home-login-7ef990a80aa20c16dae8fc665c671deccc9f7bf1](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52433568122/artifacts/18106629745) (artifact ID `18106629745`).

Inspected `summary.json` from the artifact:
- `status=passed`; origin is `https://wirdacademy.pages.dev`.
- `expectedSha=deployedSha=363290d636cf5b612c0f7c2df7680b8bcf79f3b2`.
- Live bundle `/assets/index-DvD1jqkV.js` returned HTTP 200.
- Home and `/login` captured at 390px and 1440px. All four captures report matching viewport/document/body widths, Arabic language and RTL direction.
- Public Home hero is `رحلتك مع القرآن تبدأ بوِرد`; no public mascot and no raw backend error were observed.
- Three quick-access role controls were visible at both widths, in visibility-only mode; no control was clicked and no authentication was attempted.
- Admin-managed plans were read from the public plans RPC: 8 sessions / 40 USD, 12 / 55 USD (featured), and 16 / 70 USD. These are observed public values, not an instruction to alter pricing.
- `strictConsoleErrors=true`; `consoleErrors=[]`; `runtimeErrors=[]`.
- `authentication=none`; `productionWrites=0`; `productionDeletes=0`; `supabaseMutations=[]`. Only two read-only `public_academy_plans` RPC reads are recorded.

The screenshot files in this artifact are `home-390.png`, `login-390.png`, `home-1440.png`, and `login-1440.png`.

## WIRD-14 retry continuity — tested, not natural-live-proven

Implementation changes:
- `apps/web/src/lib/learning-load-state.mjs` adds `resolveStudentInsightsRetrySnapshot`.
- `apps/web/src/lib/learning-load-state.d.mts` declares its return contract.
- `apps/web/src/LearningLoopPanel.tsx` retains already successful plan, assessment, and recitation-error data on retry failure for the same identity; it clears retained availability when the identity changes.
- `apps/web/scripts/student-learning-insights-load-state.test.mjs` covers initial all-source failure, retry failure after prior success, independent source failures, recovery, and section-level source dependencies.

CI test evidence:
- Both independent TypeScript build runs completed successfully on the evidence head: [push build 52433556966](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52433556966) and [pull-request build 52433568214](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52433568214).
- The `student-learning-insights-load-state.test.mjs` suite reports 10 tests passed, 0 failed in each build log.
- Existing `bottom-sheet-contract.test.mjs` and `role-bottom-sheet-matrix-contract.test.mjs` are included in the build validation chain; the shared form-sheet geometry and admin-managed pricing contract remain unchanged.
- Artifact [wird14-learning-matrix](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52433556966/artifacts/18107444784) (ID `18107444784`) reports `status=passed`, 72 role/locale/theme/viewport/state combinations and 24 screenshots. It explicitly labels itself `local-preview-fixture-not-production-live`, with `productionAuth=false`, no Supabase requests, zero production writes/deletes, and no runtime errors. It is UI-state coverage, not production-user evidence.

**Boundary:** No natural backend error was observed for WIRD-14. No response interception, fault injection, synthetic record, production authentication, LIVE_DEMO, session creation/reuse, production write, or delete was used. Therefore WIRD-14 remains **PARTIAL**, not PROVEN.

## Exact-head checks

All check runs reported terminal `completed/success` on `7ef990a80aa20c16dae8fc665c671deccc9f7bf1`:
- Build (push): run `52433556966`.
- Build (pull_request): run `52433568214`.
- Validate / PR body guard: run `52433568081`.
- OS-213..215 Live Mushaf: run `52433568070`.
- Live production QA: run `52433568122`, including `preview-eligibility` and `live-production-qa`.
- GitGuardian Security Checks: check run `162199071995`.

The live-production job intentionally skipped authenticated or owner-dependent scopes, including WIRD-17/18 readiness, WIRD-28 authenticated mascot captures, natural authenticated WIRD-14/WIRD-28 capture, session lifecycle and independent teacher/student Quran sync. Those skips are not passes and are not used to promote evidence-map items.

## Scope and disposition

- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- WIRD-14 remains PARTIAL for the natural-backend-error evidence boundary described above.
- #06, #07, #11, LIVE_DEMO, #438, #439 and deferred #200 were not worked or changed in this batch.
- Nusuk remains `not_signed_off`; this batch does not claim a Nusuk parity sign-off.
- No new forms or form geometry were introduced. Existing Nusuk-aligned components and Bottom Sheet conventions remain the reference; the Bottom Sheet contract tests remain in CI.
- No production writes, deletes, Supabase mutations, schema/RLS/migration changes, pricing edits, public Home redesign, or landing-page changes.

## PR state

This evidence was captured before the final evidence-document commit. The final exact-head package must be rechecked after this document lands. Keep #470 Draft/Open and stop for Boss judgment; no Ready transition or self-merge.
