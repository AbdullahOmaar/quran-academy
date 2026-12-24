# WIRD-28 — authenticated production mascot-state evidence plan

Date: 2026-12-23
Repository: AbdullahOmaar/quran-academy
Base/main: fa0dc7a47e436788ee4c05326edf9ec511c620c3
Branch: evidence/wird-28-live-mascot-states-2026-12-23
Scope: item #28 only — evidence capture and contract hardening; no product UI redesign.

## 1. Baseline inspection before implementation

- Current owner map classifies #28 PARTIAL: mascot components and states exist, but there is no live evidence matrix across all three roles and light/dark themes.
- Current source is already implemented: WirdMascotSlot.tsx lazy-loads WirdMascot.tsx; variants include student, teacher, loading, empty, error and achievement. WirdEmpty.tsx renders the real empty-state component; AppShell renders real loading/error workspace states.
- Existing apps/web/scripts/wird-28-mascot-state-matrix-390.mjs is explicitly a local seeded-demo fixture. It injects a synthetic overlay into document.body and must never be relabeled as production evidence.
- The post-#365 production deployment is exact main SHA fa0dc7a47e436788ee4c05326edf9ec511c620c3 and bundle index-BGMXyEro.js. The existing authenticated demo credentials were present in the latest post-deploy workflow, but LIVE_DEMO_MUSHAF_SESSION_ID was absent. This task does not require the Mushaf secret.
- No 390px owner approval or Nusuk parity sign-off exists. The existing official Nusuk assets are promotional/store references, not equivalent raw in-app screens.

## 2. Goal

Capture the actual deployed Wird components for loading, empty and error states on authenticated student, teacher and admin sessions at 390×844, in light and dark themes: 3 roles × 3 states × 2 themes = 18 screenshots. Capture the actual app-rendered elements; do not add a fixture overlay or manufacture a parallel mascot UI.

## 3. Evidence classification

- Production origin and deployed bundle/SHA must be recorded before any screenshot.
- Real role authentication uses only existing owner-managed GitHub Actions secrets (student/teacher/admin email and password). Never use localStorage/sessionStorage impersonation, quick-access demo identities, account creation, password reset or secret disclosure.
- The app is the live production build. To make states deterministic without changing hosted data, the browser may intercept only read-only Supabase REST/RPC requests:
  - loading: hold one workspace read request long enough to capture the real AppShell loading state;
  - empty: return an empty response for scoped read-only queries and navigate to a route that renders the actual WirdEmpty component;
  - error: abort or return a controlled 503 for one read-only workspace request and assert the real AppShell friendly error state.
- Mark these captures as live-production-code with client-side read-only fault injection, not natural production-data state. Record every intercepted URL/method/status and prove no REST/RPC POST, PATCH, PUT or DELETE was issued. Auth sign-in requests are authentication, not academy-record writes.
- If the actual app state does not render, fail the capture; never inject HTML, synthetic mascot spans, or a screenshot overlay to make the assertion pass.

## 4. Safety and non-goals

- productionWrites: 0; productionDeletes: 0. No Supabase mutations, account/session/lesson/schedule/package edits, migrations, RLS, env or secrets changes.
- Do not use LIVE_DEMO_MUSHAF_SESSION_ID; no Quran sync work in this batch.
- No landing/homepage changes, no app UI redesign, no new design system, no new mascot assets, no price/package edits.
- Preserve the existing Nusuk-derived UI system. Reuse existing Wird components and assets only.
- Keep all forms in the existing Bottom Sheet pattern with internal scroll and persistent bottom navigation visible; crowded forms remain pages. This task does not open or change forms.
- Dynamic package prices remain admin-managed; no hardcoded price or package fixtures.
- Nusuk remains not_signed_off; 390 owner approval remains pending. Screenshots are evidence for review, not approval.

## 5. Implementation sequence

1. Add a new Playwright script (separate from the local fixture script) for authenticated production state capture.
2. Add a contract test proving the script authenticates through the login form, only intercepts read-only requests, records blocked mutations, asserts the real data-wird-mascot variants, rejects raw backend errors and emits source SHA/origin/provenance.
3. Add a narrowly scoped GitHub Actions workflow for this exact PR branch. Use existing owner-managed role secrets, pin expected production source SHA/bundle, upload evidence and archive it to this same PR branch only after successful capture. Grant contents:write only to the archive step; the test/build job remains contents:read.
4. Run build, npm run check, script syntax and GitGuardian on the exact final PR head. The live evidence workflow must complete SUCCESS; SKIPPED is not a pass.
5. Inspect all 18 screenshots and JSON metadata. Keep #28 PARTIAL if any role/theme/state is fixture-only, not captured, has raw error text, lacks the production bundle fingerprint, or uses a synthetic overlay.
6. Update the owner 29-item map only if the evidence meets the exact bar. Do not infer owner approval or promote Nusuk parity.
7. Merge only after every applicable check is green on one frozen head; automatic Pages deploy must complete. Verify exact SHA and bundle parity after merge.

## 6. Expected deliverables

- docs/plans/wird-28-live-mascot-states-2026-12-23.md (this plan)
- apps/web/scripts/wird-28-live-mascot-state-matrix.mjs
- apps/web/scripts/wird-28-live-mascot-state-matrix-contract.test.mjs
- .github/workflows/live-wird-28-mascot-state-matrix.yml
- docs/evidence/wird-28-live-mascot-state-matrix-2026-12-23/ (18 PNGs, per-state JSON, summary, provenance, SHA256SUMS)
- docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md and owner map updated only if supported.

## 7. Acceptance and truthful status

- Exactly 18 screenshots (3 roles × 3 states × 2 themes), all 390×844, with real app elements and accessible mascot labels/assets.
- Loading, empty and error variants must be observed in the rendered application; raw backend codes, stack traces and raw Supabase messages must not be visible to users.
- Every capture records production origin, expected/observed deployed commit, bundle path/hash, authenticated role, theme, state, viewport, intercepted read-only requests, zero mutation count, screenshot hash and timestamp.
- Evidence files are sanitized and checksummed before commit.
- #28 remains PARTIAL if the fault-injected live application is not accepted as sufficient evidence by the owner; no automatic promotion.
- #14 and #17 remain PARTIAL; map remains 18 proven / 8 partial / 3 blocked unless item-specific evidence changes it.


## 8. Execution findings and corrective plan (2026-12-23)

- First authenticated production run on source SHA fa0dc7a47e436788ee4c05326edf9ec511c620c3 and bundle /assets/index-BGMXyEro.js failed before the first screenshot: captureState opened a second browser page, while the application session was scoped to the authenticated login page. The archived failure.json recorded results: [] and productionWrites/productionDeletes both 0.
- Root-cause correction: captureState now receives and reuses the already authenticated loginPage for every role/theme/state capture. It installs and removes only the scoped read-only route handler on that same page. This preserves the actual browser session and does not add credentials, alter authentication storage, or mutate production.
- The first corrective commit also exposed a stale contract assertion that still required a new page, contradicting the corrected same-page implementation. Remove that obsolete assertion; retain the explicit assertion that no second page is created and that all 18 captures use loginPage.
- The production workflow is integrated into the existing .github/workflows/live-production-role-mushaf.yml (not a separate workflow file). It pins the live baseline SHA/bundle, invokes the dedicated WIRD-28 script, and uploads the evidence artifact. Its existing archive job is branch-scoped and only runs after the live-production-qa job succeeds.
- Re-run npm run check and all required workflows on the latest exact PR head. The initial failed capture and the first failed contract run remain recorded as failures; they are not retroactively reclassified. Only a new successful run on the frozen final head can satisfy acceptance.
- Do not merge unless build, live-production-qa, validate and GitGuardian are all SUCCESS on the same exact head. Keep #28 PARTIAL until all 18 screenshots and their provenance/checksums are archived and inspected. #14/#17 remain PARTIAL; map remains 18 proven / 8 partial / 3 blocked; Nusuk remains not_signed_off.


## 9. Second live-run diagnosis and corrective plan (2026-12-23)

- The second live run on PR head 393b184e342f94dce6daef510275e2ba47d5317d failed with the same 30-second wait for .top-avatar-button. Reusing loginPage alone did not remove the full document navigations in captureState; the code still called page.goto('/'+role) and page.goto('/'+role+'/learning').
- Source inspection confirms the real application uses React BrowserRouter and keeps the authenticated User in App component state after sign-in; its authenticated workspace refresh mechanism is the documented 'ward-workspace-refresh' window event, which calls loadAcademyWorkspaceSnapshot without reloading the document.
- Root cause: captureState performs full-page navigation after authentication and then waits for the authenticated shell, while the live app's role shell/session restoration is not guaranteed to complete after that reload. The loading state also needs the workspace RPC to be held only after the authenticated shell is already mounted; waiting for the avatar before triggering/observing the refresh can deadlock when the workspace is still loading.
- Corrective change: keep the authenticated page and React app mounted for every capture. Use SPA navigation via history.pushState + popstate; loading/error stay on /{role}, while empty uses an existing role page that renders the real WirdEmpty component: student /student?tab=classes, teacher /teacher?tab=postponements, admin /admin?tab=groups. Install the scoped read-only route handler; dispatch 'ward-workspace-refresh' to cause a fresh real workspace read; wait until the target read-only RPC is observed before asserting the real loading/empty/error state. For loading, capture first, then release the held RPC and await route resumption. After every capture, remove the route handler, return to /{role} through SPA navigation, trigger a normal workspace refresh and wait for the real workspace to become ready before the next state.
- Keep the real login form for each role. Do not copy, inject, or restore auth tokens via localStorage/sessionStorage. Do not reload or navigate the document after login. No product code changes are in scope.
- Add contract assertions that the capture path uses SPA navigation and the workspace-refresh event, that all three states await the intercepted RPC, and that no authenticated page.goto is used.
- The 393b184e failed artifact is retained as an honest failed run; only a fresh successful 18-capture run on the new exact head can satisfy WIRD-28.


## 10. Third live-run diagnosis and corrective plan (2026-12-23)

- On exact PR head c6b74d5a778f71926de0a27f7d5ecdcbc3502750, the live readiness gate passed against deployed main fa0dc7a47e436788ee4c05326edf9ec511c620c3 and bundle /assets/index-BGMXyEro.js. Real student authentication succeeded; the actual loading mascot rendered at /student, its image asset returned HTTP 200, and the screenshot student-light-loading-390.png was captured with two observed read-only academy_visible_people RPC calls and zero blocked mutations.
- The run then timed out after 45 seconds waiting for .empty [data-wird-mascot="empty"] on /student/learning. Source inspection of LearningModulesPage.tsx proves that page does not use WirdEmpty; it renders simple paragraph copy for empty lists. This was an invalid route selection, not a production error and not proof of the empty mascot.
- Corrective plan before the next code change: use only existing pages with the real WirdEmpty component and deterministic empty data from read-only request interception. Student: /student?tab=classes (no upcoming/previous sessions); teacher: /teacher?tab=postponements (no assigned postponement requests); admin: /admin?tab=groups (no groups). The current workspace loader reads these through GET tables plus academy_visible_people; the existing read-only intercept returns empty collections and retains the academy timezone row. No product UI or data changes are needed.
- Update the capture route map and contract test to require these three exact role routes, while preserving same-page authenticated SPA navigation and the read-only fault-injection guard. Re-run the authenticated live matrix on a new exact PR head. The c6b74d5a run remains a failed live capture with only one valid loading screenshot; it must never be reported as an 18-state pass.
- Production writes/deletes remain 0/0. Keep #28 PARTIAL until a later exact-head run produces all 18 authenticated screenshots with matching source/bundle provenance and checksums. #14/#17 remain PARTIAL, map remains 18 proven / 8 partial / 3 blocked, and Nusuk remains not_signed_off.


## 11. Fourth live-run diagnosis and corrective plan (2026-12-23)

- On exact PR head 8c51e4b024ce53433b42bdc192a4d99628b5ef7b, production readiness again passed against main fa0dc7a47e436788ee4c05326edf9ec511c620c3 and bundle /assets/index-BGMXyEro.js. The real student loading mascot was captured successfully at /student, with its production asset returning HTTP 200 and zero blocked mutations.
- The corrected student empty route /student?tab=classes also worked and rendered three genuine existing WirdEmpty mascots: previous classes, completed-class reviews, and postponement eligibility. The run failed only because Playwright strict mode requires a single match, while the shared locator .empty [data-wird-mascot="empty"] correctly matched all three real empty states.
- Root cause is selector cardinality, not missing UI or production data. The next code change will wait on the first visible matching mascot (and explicitly assert at least one match), then record the selected empty component's aria-label and asset as before. The same role routes remain: student /student?tab=classes, teacher /teacher?tab=postponements, admin /admin?tab=groups.
- Update the contract test to assert the empty-state locator is narrowed with .first() and that the role-specific route map is unchanged. Do not reduce the UI to one empty state or inject a fixture; multiple genuine empty components are valid and useful evidence.
- The 8c51 run remains failed and contains only one valid student-light-loading screenshot; it is not an 18-state pass. Re-run all 18 authenticated captures on a new exact head before any merge.
- Production writes/deletes remain 0/0. Keep #28 PARTIAL; #14/#17 PARTIAL; map 18 proven / 8 partial / 3 blocked; Nusuk not_signed_off.


## 12. Resume classification and same-WIP correction (2026-12-24)

- Run 51389854381 completed with failure (job 158786551656). The live commit/bundle readiness step passed for deployed SHA fa0dc7a47e436788ee4c05326edf9ec511c620c3 and bundle /assets/index-BGMXyEro.js; all six role credential secret variables were present. The failure was in the WIRD-28 error-state capture at the friendly-message assertion, not authentication, secret availability, deployment timing, or bundle readiness.
- The production app's AppShell displays workspaceLoadError. friendlyUiError() recognizes network/fetch/timeout/502/503/504/connection strings. The test injected HTTP 503 but used the deliberately artificial message "synthetic qa backend fault; must not be shown to user", which did not match that classifier; the app therefore showed its generic safe fallback while the test required the narrower connection-specific message. Classification: deterministic QA fault-fixture mismatch, not a product UI defect.
- Narrow repair: the injected response now retains code QA_ONLY_503 and a synthetic diagnostic in details, but its user-facing error message is the realistic "Service Unavailable (503)". The assertion still requires the approved friendly connection copy and still rejects raw QA/backend diagnostics. No product UI behavior or acceptance assertion was weakened.
- The dead archive-wird14-evidence job was removed from typescript-build.yml, including its #365 branch condition, contents:write permission, artifact download/archive, commit and git push. The obsolete #365 branch allowlist entry was removed from live-production-role-mushaf.yml as well. The existing build job remains contents:read.
- Repository inspection on main and the active PR branch returned 404 for .github/workflows/archive-wird-evidence-361-362.yml: the historical one-off archive workflow had already been removed before this PR. No extra workflow deletion was necessary. Evidence archives and committed evidence files were not deleted.
- WIRD-28 remains PARTIAL until all 18 authenticated production screenshots, provenance, zero mutation counters and SHA256SUMS are produced and inspected. Map remains 18 proven / 8 partial / 3 blocked; #14/#17/#28 PARTIAL; Nusuk not_signed_off; #200 untouched.

## 13. Final authenticated capture and repository archive — 2026-12-24

- Failure classification history is preserved in PR #366. On the first resumed run, the empty fixture intercepted identity GETs (profiles, academy_memberships, students, teachers), causing identity resolution to fail; /auth/v1/logout was correctly blocked and was only a downstream symptom. The repair restricted empty responses to the explicit workspace table allowlist and kept all non-allowlisted mutations blocked.
- The next attempt exposed two harness-only false negatives: it required a table GET even though the app's empty state was backed by the allowlisted academy_visible_people RPC; then it navigated to the empty route before the asynchronous authenticated workspace snapshot had completed. The final harness accepts the exact observed RPC as evidence and waits for waitForReady(page) before SPA navigation in the empty case. Loading/error behavior and all mutation guards remain unchanged.
- Successful run: 51554750228, on PR head 7c3407108f3bcf386766ee3fdcd396d4e4e1f776. WIRD-28 capture step passed and artifact 17754743902 contained exactly 18 distinct 390×844 screenshots (student/teacher/admin × light/dark × loading/empty/error), 18 result JSON files, summary, provenance and SHA256SUMS. Independent byte-level verification passed for all 18 image hashes and all 18 checksum entries. Summary reports productionWrites=0, productionDeletes=0, blockedMutations=0 and pageErrors=0.
- Provenance pins live origin https://wirdacademy.pages.dev, deployed source commit fa0dc7a47e436788ee4c05326edf9ec511c620c3, bundle /assets/index-BGMXyEro.js and bundle SHA-256 7a35f0f01c003bb62975165716f90f5ece0c1b1494a1c6387d3c0fb03cfae08e. Classification remains live production code with client-side read-only fault injection, not natural backend data and not owner approval.
- The workflow's archive-wird28-mascot-evidence job completed SUCCESS in run 51554750228. It committed the complete evidence directory to this same PR branch as bot commit 37254c00019634e7065dd86f6a20a75340cd48ec (parent 7c3407108f3bcf386766ee3fdcd396d4e4e1f776), added workflowRunId=51554750228, workflowRunAttempt=1 and prHeadSha=7c3407108f3bcf386766ee3fdcd396d4e4e1f776 to provenance, sanitized JSON, regenerated repository-relative SHA256SUMS and verified it successfully before commit.
- The live-production-qa job itself completed SUCCESS; the UI/UX audit, role screenshots, learning routes, 390px bottom-navigation clearance, official Nusuk reference capture/comparison and interactive Bottom Sheet audits all completed SUCCESS. The public-plans transient-RPC step was SKIPPED under ui_ux_only scope. Real class lifecycle, idempotent reuse, downstream live lesson/assessment and two-account Quran sync were SKIPPED under the same owner-approved UI/UX-only scope; no production class was scheduled or modified. These skipped steps are not counted as passes and remain explicit scope limitations.
- The separate TypeScript build runs on head 7c340710 each completed SUCCESS; the admin Bottom Sheet internal-scroll substep passed in one run and was SKIPPED in the other, not counted as a pass in that second run. validate, GitGuardian and OS-213..215 were SUCCESS on that head.
- Because the evidence archive bot commit changed the PR head to 37254c00019634e7065dd86f6a20a75340cd48ec, all required checks must be rerun and reach their final conclusions on this new exact head before merge. Initial bot-triggered runs on that SHA returned action_required with no jobs, so a subsequent non-bot PR-head update is needed to trigger fresh validation. Keep PR Draft until the exact final head has build×2, validate, GitGuardian and live-production-qa SUCCESS.
- Keep #28 PARTIAL in the owner map until the owner accepts the fault-injected evidence as sufficient; #14 and #17 remain PARTIAL; map remains 18 proven / 8 partial / 3 blocked; Nusuk parity remains not_signed_off. No production writes/deletes, no feature work, and #200 remains untouched.

## 14. One-off archiver retirement after successful evidence commit — 2026-12-24

- The dedicated archive-wird28-mascot-evidence job completed SUCCESS twice. The latest run 51558149811 committed the complete sanitized 18-capture evidence directory and provenance (workflowRunId 51558149811, attempt 1, source PR head 4e4e24b59c3ddaf32cfae9dec3ae87a1cb1d368d) as bot commit 48f13f2d10d8353824b9818aa1d2ab2224cd16bf.
- Because each archive run changes workflowRunId/createdAt and pushes a new bot commit, the resulting bot PR events produce action_required workflows with no jobs. The evidence is already committed and verified; repeating this one-off archive step is unnecessary and prevents a stable final PR head.
- Retired only the terminal branch-scoped archive-wird28-mascot-evidence job from .github/workflows/live-production-role-mushaf.yml after its successful completion. Kept the live-production-qa job, all other checks, all archived evidence, and apps/web/scripts/archive-wird-evidence.mjs. No historical archive workflow or evidence was reintroduced or deleted.
- Final validation must now run from a non-bot commit on the resulting stable head. The archiver is no longer needed because the 18 screenshots, per-state JSON, summary, provenance and repository-relative SHA256SUMS are already committed. Keep #28 PARTIAL pending owner acceptance of the fault-injected evidence; #14/#17 PARTIAL; map 18 proven / 8 partial / 3 blocked; Nusuk not_signed_off.
