# Plan — post-#502 exact live verification and next evidence/defect batch

Date: 2026-12-30 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `14a64aeec33952ace42dab8622c0bb94e1c09bb6`
Branch: `qa/post502-live-readiness-and-next-defect-2026-12-30`
Scope: one grouped batch, read-only live verification plus the highest eligible evidence closeout or one independently reproduced defect; one Draft PR; stop at Boss exact-head verdict.

## Pre-change inspection

- #502 is merged; its squash merge is `14a64aeec33952ace42dab8622c0bb94e1c09bb6`. The main ref independently resolves to this exact SHA.
- #200 is the only open PR and remains deferred/untouched. No other active work branch/PR is being used.
- The first post-merge live-readiness run is `52628625928` on exact main SHA `14a64aeec33952ace42dab8622c0bb94e1c09bb6`; conclusion FAILURE. Its build step succeeded, but step 7 (`Verify deployed public homepage, public assessment Bottom Sheet and login at 390px`) failed. Subsequent 390/1440 version/home/login and bundle-parity steps were SKIPPED, so no live release proof can be inferred from this run.
- Artifact `18190675867` (`live-home-390`) exists, SHA-256 `4f83e202826e7b1890c9756174f7d828d2dd25f879b742018c33ab8eca299505`. The workflow step summary exposes the failing step but not its stderr; the full run-log endpoint is unavailable through the current read surface. The failure cause is therefore unconfirmed until reproduced or the artifact/log is inspected.
- Current evidence ledger remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. The known PARTIAL rows #06/#07/#11/#14/#17/#18/#28 each still require owner-provided source, account, or real-session evidence. No honest map promotion is currently available without those inputs. Blocked #16/#25 remain owner decisions.
- Nusuk remains the ready UI/UX reference, not a from-scratch redesign; parity is not signed off. Landing, dynamic admin pricing, Bottom Sheet behavior and #200 are protected scope boundaries.

## Goals and execution order

1. Keep this file as the first branch commit before any other branch changes.
2. Independently poll/inspect the deploy, main build, and all exact-SHA workflows for `14a64aeec33952ace42dab8622c0bb94e1c09bb6`; distinguish CI, build, deploy, and live evidence. Diagnose run `52628625928` from logs/artifacts where accessible. Do not rerun as a substitute for diagnosis.
3. Re-run the existing read-only production readiness path against the exact deployed SHA, capturing `/version.json`, HTML build marker, bundle path/HTTP status, Home and /login at 390/1440, public dynamic package values as observed (never hardcoded or changed), raw/runtime/console errors, and zero-write/delete/Supabase-mutation evidence. If the previous failure reproduces, identify the exact assertion and source/selector before changing anything.
4. Reassess the 29-row ledger. Since the currently known PARTIAL rows require owner-controlled evidence, do not attempt account creation, login, profile uploads, live sessions, or mutations. If a new owner-supplied evidence route is not present, record the precise blocker and move to step 5.
5. Perform a focused independent audit around the real failed public assessment Bottom Sheet flow and one adjacent high-risk area (public plan loading/cache or session localization). A product fix is allowed only after a user-visible defect is independently reproduced against the actual runtime path and its root cause is demonstrated. If the failure is only a stale/fragile test assertion, fix the test only when the product behavior is independently shown correct; do not relabel a product defect as a harness mismatch.
6. Make at most one bounded root-cause fix and focused regression on this same branch. Do not modify pricing, public landing design/content, auth/RLS/schema, owner-only workflows, or #200. Do not weaken assertions or budgets.
7. Complete the full `apps/web` validation/build gates and all required exact-head CI. Collect terminal results and artifacts. Add a post-#502 evidence report and append one dated reconciliation note to the existing 29-item ledger, preserving 20/7/2 unless a criterion is genuinely satisfied.
8. Publish one complete exact-head evidence package/comment after all required checks and artifacts terminate. Keep the PR Draft/open/unmerged and stop for Boss's trusted PASS/CHANGES_REQUESTED on that exact SHA.

## Planned files

- This plan (first branch commit).
- `docs/evidence/post-502-live-readiness-and-defect-audit-2026-12-30.md` (after verification and audit complete).
- Append-only dated reconciliation in `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` (only after final evidence).
- Conditional: one affected source file and one focused existing test file only if a runtime defect is proven; otherwise no product source edits.

## Guardrails

- One branch and one PR only until merge and branch closure; do not touch #200.
- No production authentication, account/session creation or reuse, writes, deletes, cleanup, or Supabase mutations. No LIVE_DEMO credentials or secrets.
- No landing-page changes. No pricing changes; admin-managed dynamic packages remain the source of truth.
- No Vercel. No Browser Use/TinyFish.
- Forms remain Bottom Sheets from below with visible persistent navigation and internal scrolling; crowded flows remain dedicated pages.
- SKIPPED is never PASS. Preview fixtures, client-side fault injection and source-only tests are not natural authenticated production evidence.
- No Nusuk sign-off without raw internal 390px comparison, Boss review and owner approval.

## Acceptance

- Exact deployed SHA equals `14a64aeec33952ace42dab8622c0bb94e1c09bb6`, confirmed from live `version.json` and HTML marker, with the matching entry bundle returning HTTP 200.
- Home and /login each captured at 390px and 1440px; report viewport geometry, hero, public pricing observations, raw errors and exact zero-write proof.
- The failing step from run `52628625928` is explained by source/log/artifact evidence, not guesswork.
- Any source fix has a focused regression test proving fail-before/pass-after; complete project check/build and all required CI checks are terminal SUCCESS on the final exact PR head.
- One evidence comment is published with exact-head identifiers, artifacts/digests and explicit SKIPPED/BLOCKED items. Boss verdict remains the merge gate.


## Confirmed failure diagnosis and bounded correction — 2026-12-30

- Full log for failed post-merge run `52628625928`, job `162861021186`, shows the exact failure: `locator.waitFor: Timeout 30000ms exceeded` waiting for `.login-card` at `apps/web/scripts/live-home-390.mjs:175`. The step had already received HTTP 200 from `/login`; it did not fail the public assessment Bottom Sheet assertions.
- Independent exact-production verification in PR run `52629064943`, job `162862594596`, ran `live-production-readiness.mjs` and passed on exact SHA `14a64aeec33952ace42dab8622c0bb94e1c09bb6`: deployed SHA matched; `/assets/index-Gswb5MP2.js` returned HTTP 200; Home and `/login` passed at 390px and 1440px; document/body widths matched each viewport; approved hero matched; live admin-managed catalogue contained 8/$40, 12/$55, 16/$70; three quick-access buttons were observed only (no clicks/authentication); rawBackendError=false; consoleErrors=[]; runtimeErrors=[]; authentication=none; productionWrites=0; productionDeletes=0; supabaseMutations=[]. Strict console mode was false, so do not claim strict-console verification.
- This establishes that the public login UI was present in the exact production release; the failed 390px script was missing the React-root hydration wait after navigating to `/login`. The production app and login UI are not changed.
- Bounded fix on this same branch: wait for visible `#root > *` before waiting for `.login-card`, with an explicit 20-second bound; reduce the form-selector timeout to the same bound. Add a contract assertion in `bottom-sheet-contract.test.mjs` that the login-root wait precedes the login-card wait. No selector weakening, production changes, or rerun-as-fix.
- The remaining 20/7/2 rows are unchanged. Owner-controlled partials and blocked rows remain unpromoted. Candidate preview evidence remains distinct from authenticated production proof.


## Completion evidence — 2026-12-30

- The preview run proved two seeded teacher-calendar titles render in English at 390px: `Daily wird recitation & review` and `Aal-Imran memorization`. The Arabic/English fallback and English dark-mode checks passed in the same local preview.
- Main exact-deploy read-only evidence and the intermittent login hydration timeout are recorded in `docs/evidence/post-502-live-readiness-and-defect-audit-2026-12-30.md`. The same main SHA later passed live 390/login and assessment-sheet checks; the harness now waits for the React root before querying the login form.
- Code head `302b98b16e562e02c2a0341ee633fc5a0b7a0404` passed push build, PR build, OS-213..215 validation, live production role/Mushaf QA, PR body change-claim guard, and GitGuardian. Boss verdict remains fail-closed pending trusted approval.
- No owner-blocked evidence row was promoted. The ledger remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. See the dated reconciliation appended to the evidence ledger.
- A documentation-only evidence commit follows this tested code head; it changes no executable files. All required exact-head checks must be re-established on the resulting final PR head before asking Boss for the final verdict.
