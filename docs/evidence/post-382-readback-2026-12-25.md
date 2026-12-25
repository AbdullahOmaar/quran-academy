# Post-merge evidence ledger — PR #382 and historical closeout #378–#382 (2026-12-25)

## PR #382 — merged and verified

- PR #382 title: render approved mascots on learning route states.
- Exact PR head: `0c0af92d2e5833aa514909041dcd103326b43c1e`.
- Required checks on that exact head: validate SUCCESS; build ×2 SUCCESS; live-production-qa SUCCESS; GitGuardian SUCCESS. The first live QA attempt `51839571541` was SKIPPED because this branch was missing from the explicit live-production workflow allowlist. The omission was fixed on the same branch without weakening any acceptance condition; the subsequent live QA run `51839780041` completed SUCCESS.
- Squash merge and main: `1da09015a559cecd4eb1f17ef7ce53eef58793aa`.
- Deploy run `51842237055`: SUCCESS.
- Post-merge TypeScript build `51842237118`: SUCCESS, 46/46 steps. The explicit full local fixture journey `Run full student-teacher-admin journey` passed, along with 390px/1440px responsive checks and Bottom Sheet checks.
- Live filled-demo run `51842261146`: SUCCESS.
- Post-deploy live-production QA `51842693671`: SUCCESS, 48/48 steps, exact merge SHA and bundle pinned.
- Direct live read: `https://wirdacademy.pages.dev/` and `/login` both HTTP 200; deployed bundle `/assets/index-t87lujj5.js`. Live admin-managed package cards 40/55/70 USD at 390/1440 passed. No price was edited or saved.
- Main is exactly `1da09015a559cecd4eb1f17ef7ce53eef58793aa`.

## Post-#382 live evidence

### Natural WIRD-14/WIRD-28 audit

Artifact `17871520509` (`wird14-28-natural-live-state-audit-1da09015a559cecd4eb1f17ef7ce53eef58793aa`):
- Exact deployment: expected SHA = deployed SHA = `1da09015a559cecd4eb1f17ef7ce53eef58793aa`.
- Exact bundle `/assets/index-t87lujj5.js`, HTTP 200; bundle SHA-256 `4934f7ce8a0328c98a0225be198cb73b32ea7e0f1cddd93fd03526b1e469ccf1`.
- Six authenticated captures: student/teacher/admin × 390×844 and 1440×1000; 24 PNG visual captures plus JSON and SHA256SUMS.
- Natural learning-route loading and empty states were observed. Natural backend error state was `not_observed`.
- Learning-route loading mascot was observed for all six role/viewport captures. The audit did **not** observe an empty mascot in the settled learning route; the visible empty messages remained. This mismatch is not silently promoted.
- `productionWrites=0`, `productionDeletes=0`, `blockedMutations=[]`, `runtimeErrors=[]`, `rawBackendLeaks=[]`, `failures=[]`.
- Classification: natural live observation; no response interception or state injection.

### WIRD-28 mascot matrix

Artifact `17871390357` (`wird28-live-mascot-postdeploy-1da09015a559cecd4eb1f17ef7ce53eef58793aa`) uploaded successfully from the exact post-deploy run. The separate follow-up capture step labelled 390/1440 was SKIPPED; it is not counted as a pass. The natural audit above is the source for loading/empty/error disposition.

### WIRD-22

Artifact `17869968118` is the exact post-deploy read-only teacher-availability capture and upload. The additional account-linkage probe step was SKIPPED in this run. WIRD-22 remains PROVEN solely on #380's earlier exact post-deploy authenticated evidence (artifact `17865645564`), not on this skipped substep.

### Live role / Bottom Sheet / Nusuk evidence

- Run `51842693671`: authenticated student/teacher/admin visuals at 390 and 1440 SUCCESS; all visible role routes audit SUCCESS; learning routes at 390/1440 SUCCESS; Bottom Sheet matrix across all roles at 390/1440 SUCCESS; 390px end-scroll clearance SUCCESS.
- Admin-managed plans 40/55/70 USD at 390/1440 SUCCESS; no Save or price change.
- Nusuk official assets and comparison artifacts `17870469484` and `17871581122` uploaded. They are official App Store/Google Play promotional/listing assets, not raw internal Nusuk screenshots. `parityStatus=not_signed_off`; no parity sign-off is claimed.
- Live quick-access demo/chat and WIRD-17 waiting-state captures were SKIPPED. The live class scheduling/reuse, attendance/evaluation/homework writes, and independent two-account Mushaf sync steps were also SKIPPED by the no-production-write/no-real-session scope. They are not counted as successful live journeys.

## Local demo journey (separate from production)

The post-merge TypeScript build `51842237118` ran `apps/web/scripts/scenario-flow.mjs` against its local browser fixture and passed the existing full admin/teacher/student journey. It exercises local Quick Access, admin scheduling, teacher/student roster visibility, lesson details, attendance/recitation guardrails, individual assessment form, homework-related UI, and fixture-only records. It deliberately refuses to claim unauthenticated attendance/recitation saves; local fixture state is not production data and is not an authenticated real-session proof.

PR #383 extends that journey with 1440px full-page and viewport scheduling captures for all three roles, a hard local-origin guard, and an interceptor that blocks attempted non-read-only Supabase requests. The JSON records `fixtureMode=local-browser-storage-only` and `productionWrites=0`. Focused contract tests passed 5/5 on the earlier branch head; the final-head full validate/build/live QA remains pending until all required checks complete.

## 29-item map — no promotion

Current row-level total is **19 PROVEN / 7 PARTIAL / 3 BLOCKED**; the reconciliation below explains the one-item discrepancy with the post-#381 aggregate.

- WIRD-22: **PROVEN** from #380 exact authenticated post-deploy GET 200/linkage/draft-remount evidence. No persisted availability was created.
- WIRD-14: **PARTIAL**. Natural loading and empty were observed on the learning route across all three roles and both viewports; natural error was not observed. The audit's settled screenshots also do not show the empty mascot; route-state rendering still needs a truthful empty/error proof.
- WIRD-28: **PARTIAL**. Approved loading mascot was visible in the natural learning-route capture; empty mascot was not observed and natural error was not observed. No promotion based on the skipped secondary capture.
- WIRD-17: **PARTIAL / BLOCKED-OWNER** for a real assigned teacher/student session. No real session was created.
- WIRD-18 / P-3A-12: **PARTIAL / BLOCKED-OWNER**. No designated postponement session ID or production-write authorization; no production write was attempted. No canonical external P-3A-12 Ous record was found in prior searches; this repository evidence is the durable record until the owner identifies the canonical record.
- #02, #16, #25 remain **BLOCKED**.
- The row-level partial set is #06/#07/#11/#14/#17/#18/#28. #11 stays PARTIAL because #373/#374 record only avatar/file-picker open/cancel evidence, not upload/save/reload; #378–#382 add no such proof.
- #22 remains PROVEN from #380; #26 remains PROVEN from the connected same-session calendar → lesson detail → Mushaf trace.
- The post-#381 aggregate 20/6/3 does not reconcile with the explicit #11 PARTIAL evidence. This closeout keeps the item-level evidence conservative and records 19/7/3 rather than silently promoting #11.
- Nusuk remains `not_signed_off`.

## Historical PR ledger

| PR | Exact PR head | Merge SHA | What changed / evidence |
|---:|---|---|---|
| #378 | `7dd8809276c71bb782c7045c96eab64d05d6091d` | `f26c9b19d4747c7840a17f6c598de8f654bc0883` | WIRD-10 PROVEN; 19/7/3 map. Exact-head build ×2, validate, GitGuardian, live QA and OS-213..215 all SUCCESS. Old head `18dbbda6` failed a workflow contract assertion about the read-only teacher-waiting capture condition; live QA itself succeeded. |
| #379 | `b13a7e7d352a51515113870af1d690c8355e8332` | `8b9bfdd054c272bb3e486fbe48c28bcd4c94288a` | Stabilized admin plan Bottom Sheet route at 1440. Earlier `34a6ecaf` had an admin auth-session loss after full reload; route transition was repaired to preserve the session. Later `47a54588` failed because Quick Access was required by the evaluator but the three out-of-scope capture steps were skipped; the branch was removed from that required allowlist without weakening the evaluator. Final five required checks all SUCCESS; post-merge deploy/build/filled-demo/role QA all SUCCESS. |
| #380 | `6c9021253e1e0cc18e0dbd35a57563d0eb8a4e44` | `8c081c6a5f5fef0231ea14f59a982351cfea5107` | Exact post-deploy authenticated `teacher_availability` GET 200/linkage and local draft/remount baseline proved WIRD-22; only map promotion, 19/7/3 → 20/6/3. WIRD-14/#28 remain partial. |
| #381 | `79fe87018683b76238737ec9e0c087275aa98207` | `0f2a4d9ebcffd1872ad575f6f7381ffe99f933c5` | Natural state audit. First head `83355da` had a truncated workflow upload and a full reload that lost the authenticated session; same-branch correction restored the complete workflow and captured the natural initial load without reloading/injecting. Exact-head checks and deployment succeeded. |
| #382 | `0c0af92d2e5833aa514909041dcd103326b43c1e` | `1da09015a559cecd4eb1f17ef7ce53eef58793aa` | Approved mascots in learning loading/error/empty components; the first live QA run skipped because the branch was missing from the explicit workflow allowlist. Same-branch routing correction made the required live QA run pass; all five PR checks then succeeded. |

## Safety and product constraints

- No production writes/deletes, migrations/schema changes, real session creation, attendance/evaluation/homework production writes, account changes, price edits, or cleanup.
- No production-write opt-in. No live class lifecycle or Mushaf two-account sync was claimed.
- Nusuk remains the ready-made UI/UX reference, not a from-zero redesign.
- Existing forms remain Bottom Sheets from below the persistent bottom bar with internal scrolling; crowded flows remain pages.
- Dynamic admin prices remain 40/55/70 USD from admin-managed data.
- Landing page and deferred PR #200 were untouched.


## PR #383 continuation — live Quick Access routing and map reconciliation (2026-12-25)

- PR #383 remains the single active work PR on branch `qa/wird-demo-journey-and-evidence-closeout-2026-12-25`; #200 remains the deferred owner PR. No second work branch was opened.
- The #382 post-deploy run skipped `live_production_demo_390`, `live_production_chat_390`, and `live_production_teacher_waiting`. The branch was not in the explicit Quick Access allowlist, and those steps were PR-only.
- PR #383 now adds this exact branch to the read-only UI/UX classifier and exact merged-PR resolver, introduces `wird_quick_access`, and routes the three Quick Access captures on both the PR event and exact post-deploy workflow run. The branch remains explicitly excluded from the production-write opt-in; the scripts use the existing visual-demo/read-only mode. These are workflow changes under test, not yet claimed as passing until all checks finish on the final PR head.
- Quick Access is a demo UI fixture, not an authenticated Supabase identity. The separate authenticated role matrix remains the proof for real configured student/teacher/admin accounts at 390/1440. Real class lifecycle writes, assigned teacher waiting sessions and two-account Mushaf sync remain owner-blocked and will not be created.
- Row-level map reconciliation: the #381 aggregate 20/6/3 did not reconcile with the #373/#374 evidence that kept #11 PARTIAL (picker cancellation is not upload/save/reload), and #378–#382 add no completed avatar upload proof. The current item-level ledger therefore keeps #11 PARTIAL and records **19 PROVEN / 7 PARTIAL / 3 BLOCKED**. #22 remains PROVEN from #380; #26 remains PROVEN from the connected same-session calendar → lesson → Mushaf trace.
- The canonical row-level update is in `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`; the full historical release ledger above remains unchanged.


## PR #383 live Quick Access follow-through

- PR #383 adds a dedicated `wird_quick_access` output to the read-only live QA batch classifier. This exact branch is now included in the PR and merged-PR classifiers and remains excluded from production-write opt-in.
- The three existing Quick Access steps (demo role states, chat/drawer, teacher waiting) now run on PR and exact post-deploy workflow runs only when the explicit output is true. They use visual-demo/read-only scripts; the demo Quick Access session is not authenticated Supabase identity.
- This routing change is not yet claimed as passing until the final PR #383 head completes validate, build ×2, GitGuardian and live-production-qa. Any real assigned-session lifecycle and two-account Mushaf proof remains owner-blocked and will not be created.


## PR #384 post-merge audit — 2026-12-26

- PR #384 merged at `6b7f7ecb24c18074ff569a1f05c7e3ebb425e5b2`; deploy `51857990599` SUCCESS; post-merge build `51857990644` SUCCESS; post-deploy role/Mushaf workflow `51858388430` SUCCESS.
- WIRD-28 artifact `17876183339` proves 48 authenticated live captures against `https://wirdacademy.pages.dev`, exact deployed SHA/bundle, 390/1440, three roles, light/dark, 12 hero + 12 loading + 12 empty + 12 error; 8 layers/7 independent motions, eye blink, reduced-motion, zero writes/deletes/errors. Loading/empty/error use read-only client-side fault injection; not natural backend state.
- #02 promoted from BLOCKED to PROVEN because the approved flattened artwork now has eight independent SVG masks and seven separately animated source-derived parts, verified live. No substitute artwork used.
- #11 remains PARTIAL; file picker cancel is not upload/save/reload. Thus the old 20/6/3 aggregate was incorrect. Row-level pre-#384 count was 19/7/3; current post-#384 count is **20/7/2**. #14/#28 remain PARTIAL because natural backend errors/empty states are not proven; #17/#18 remain owner-gated; #16/#25 remain blocked.
- Codex usage limit was reached at `2026-12-25T21:42:52Z`, with no Codex review on final head `cd6dd498...`. A post-merge alternate source review found no blocking defects; it is documented as assistant review, not external human approval: `docs/evidence/pr384-alternate-review-2026-12-26.md`.
- Landing gate 22:55 EET was honored: App.tsx blob is identical between base `9d7fbaba...` and merged main (`955eae7a...`); no landing source file in the PR changed-file list; public home screenshots show no mascot. Nusuk remains `not_signed_off`.
- The source branch ref returns 404 (deleted). PR #200 untouched; production writes/deletes 0.
