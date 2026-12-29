# Plan — post-#489 live release and WIRD-14 natural-audit guard

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `b8ec9641ec3e09c74925d7ca85256632cfe434d9`
Branch: `qa/post489-wird14-natural-audit-guard-2026-12-29`
PR: one Draft PR; stop at independent Boss verdict.

## Goals

1. Record exact post-#489 production verification for the deployed SHA: deploy identity, `version.json`, Home/Login at 390px and 1440px, public plan values, bundle parity, raw-error scan, and zero production mutations.
2. Advance one partial item only where safe: WIRD-14 (student learning states). Add a focused contract proving the existing natural authenticated audit fails closed before creating output or launching a browser unless all six existing owner-managed student/teacher/admin credentials are supplied. This strengthens the safety/evidence boundary; it does not fabricate an HTTP error or claim natural backend-error observation.
3. Update the canonical 29-item evidence ledger and add a dated exact-head evidence note. Keep WIRD-14 PARTIAL and the map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
4. Preserve all project boundaries: #200 untouched; no production login, data writes/deletes, demo-session creation, schema/RLS/secrets changes, pricing or landing changes; Nusuk remains `not_signed_off`.

## Pre-change inspection

- GitHub `refs/heads/main` resolves exactly to `b8ec9641ec3e09c74925d7ca85256632cfe434d9`, the squash merge commit for #489.
- #489 is merged; its Boss PASS comment is #8187132713 on exact pre-merge head `6752fd63ed5f020c5ca75daa8708de55a4e7b6e0`. The merged branch was deleted. Only open PR is deferred #200; no other active PR was found.
- Cloudflare deploy run `52531280918` is terminal SUCCESS on the exact main SHA.
- Post-deploy public read-only QA run `52531324426` is terminal SUCCESS on the exact main SHA. It recorded `version.json` version `2.0.0`, deployed SHA equal to expected SHA, bundle `/assets/index-D--jf9YD.js` HTTP 200, and bundle SHA-256 parity `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`.
- Live QA observed Home and Login at 390px and 1440px, document/body width matching viewport, Arabic RTL, hero `رحلتك مع القرآن تبدأ بوِرد`, dynamic plans 8/$40, 12/$55, 16/$70, and `rawBackendError=false` on all four route/viewport combinations. `consoleErrors=[]`, `runtimeErrors=[]`, `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`. Role quick-access buttons were visibility-only; no clicks or auth. `strictConsoleErrors=false`, so no strict-console pass is claimed.
- Direct curl from this execution container could not resolve the production hostname (DNS failure); live evidence is therefore attributed to the exact-SHA Playwright workflow log and its artifacts, not to an independent local browser observation.
- Main TypeScript build run `52531280992` had completed build/check and was still running responsive/browser checks during preflight; its terminal result must be polled and reported separately.
- Canonical map: 20 PROVEN / 7 PARTIAL / 2 BLOCKED. WIRD-14 is PARTIAL because a natural authenticated backend HTTP error has not been observed. Existing fixture matrices and rejected-promise tests are explicitly not natural backend evidence.
- Existing natural audit `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` requires six pre-existing owner-managed credentials (`LIVE_DEMO_STUDENT_EMAIL/PASSWORD`, `LIVE_DEMO_TEACHER_EMAIL/PASSWORD`, `LIVE_DEMO_ADMIN_EMAIL/PASSWORD`) and exact deployed SHA/bundle. Its credential preflight occurs before output-directory creation and browser launch. Current public QA records authenticated role evidence as owner-blocked; this batch will not supply, create, or use credentials.
- Existing classifier distinguishes trusted-origin backend HTTP responses from browser transport failures and allows only GET/HEAD plus the exact approved read-only RPC POSTs. It will not be weakened or changed.

## Planned files

1. This plan — first commit on the branch, before any test or evidence edit.
2. `apps/web/scripts/wird-14-28-natural-live-state-audit-contract.test.mjs` — add a focused regression test asserting that missing owner-managed credentials fail closed before output creation/browser launch and that the guard requires the three existing roles. No credentials are read from or printed by the test.
3. `docs/evidence/post-489-live-and-wird14-natural-audit-guard-2026-12-29.md` — record exact deployment, public live QA, bundle parity, artifacts, WIRD-14 guard test, exact missing natural evidence and owner blocker.
4. `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` — append a dated reconciliation; preserve all historical rows and 20/7/2.

## Explicit exclusions

No production authentication or role activation; no use or creation of `LIVE_DEMO_*` credentials; no natural-error injection, route interception, or synthetic HTTP 503; no demo/session/request creation; no Supabase mutations, schema/RLS/migration/secrets; no pricing/admin edits; no public landing or application UI changes; no Nusuk parity claim; no work on #200.

## Validation and acceptance

- This plan is the first branch commit.
- Run the focused WIRD-14 natural-audit contract test and the full `npm run check` / build via CI.
- One Draft PR only. Required validate, GitGuardian, Build×2 and applicable read-only live-production QA must reach terminal SUCCESS on the same exact final head; SKIPPED/pending/missing/queued/startup-failed is not PASS.
- Inspect exact-head job logs and artifacts before publishing. Preserve explicit distinctions: source read, local test, live-seen, deploy success, build success.
- If no real natural backend error is observed (expected without approved credentials), WIRD-14 remains PARTIAL; document the exact owner prerequisite and do not promote any map item.
- Publish one complete exact-head evidence package only after checks and artifacts are final. Stop for Boss verdict; no Ready, no assistant PASS, no merge, and no push after package publication.
