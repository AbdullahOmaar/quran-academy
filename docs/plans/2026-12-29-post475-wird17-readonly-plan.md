# Plan — post-#475 production readback and WIRD-17 local dark waiting-state evidence

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `909145940737e46e9b1ed3e3e2b4e44ba4f013f1`
Branch: `qa/post475-wird17-teacher-waiting-dark-readonly-2026-12-29`
PR: one Draft PR only; no Ready transition and no self-merge.

## Selected partial item

**#17 — Teacher waiting state in dark theme (PARTIAL).**

The controlling map at main remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. Its ordered remaining partials after #14 include #17, #18 and #28. #17 is the oldest next eligible item after the previously addressed #14. Owner exclusions #06/#07/#11, #438/#439, and LIVE_DEMO remain outside scope.

The owner evidence ledger says existing screenshots do not prove the teacher's actual waiting-for-link screen on Live Production. The required production proof needs an owner-assigned real upcoming teacher session and an approved teacher identity. Neither is available/authorized in this batch. No session, meeting URL, credential, or production record will be created or changed; #17 must remain PARTIAL.

## Goals

1. Verify the post-#475 production release against exact main SHA `909145940737e46e9b1ed3e3e2b4e44ba4f013f1`: `version.json`, deployed bundle, Home and `/login` at 390px and 1440px, raw-error detector, dynamic admin-managed packages, three visible quick-access roles without clicks/authentication, and zero production writes/deletes/mutations.
2. Make the existing WIRD-17 dark waiting-state browser fixture fail closed unless it is pointed at a local HTTP loopback preview. It must never be possible to point this fixture at production by environment override.
3. Execute the existing fixture in the TypeScript build workflow after local preview is ready, and upload its screenshots/JSON summary as an artifact. Evidence must retain `local-preview-fixture` classification and cannot be represented as Live Production.
4. Extend the focused contract test to assert the loopback-only origin guard and the local-fixture evidence boundary. Reuse existing teacher meeting-state markup, semantic dark tokens, contrast threshold, and navigation assertions; no product UI/CSS redesign.

## Pre-work inspection

- #475 is merged; squash/main SHA is `909145940737e46e9b1ed3e3e2b4e44ba4f013f1`.
- The only open PR observed is deferred #200; it remains untouched. This batch will create exactly one new Draft PR.
- Post-merge public read-only run `52456506301` completed SUCCESS on the exact main SHA. Its live job `162274926093` checked `version.json`, Home/Login at 390/1440, dynamic prices, quick-access visibility, and bundle parity.
- Live evidence: `version.json` and observed deployed SHA both equal `909145940737e46e9b1ed3e3e2b4e44ba4f013f1`; bundle `/assets/index-DV3klCoR.js` returned HTTP 200 and exact SHA-256 parity. Home/Login each passed at both widths; raw backend detector false; three admin/teacher/student quick-access buttons visible at both widths and not activated; authentication none; productionWrites=0; productionDeletes=0; supabaseMutations=[].
- Console/runtime error arrays were empty, but `strictConsoleErrors=false`; record this as observation, not a strict-console gate.
- Existing #17 contract and fixture already test the real `MeetingJoinControl` no-link state, Arabic/English dark rendering at 390/1440, WCAG contrast >=4.5:1, no join anchor, no raw error, and fixed bottom-nav clearance. The fixture writes only a deterministic session into localStorage on its configured preview origin.
- Existing live authenticated schedule audit explicitly requires owner-managed LIVE_DEMO student/teacher credentials and a real assigned session. It is not safe to run authenticated production proof without owner-provided identity/session approval. The main live run recorded real authenticated flows as owner-blocked and did not activate roles.

## Planned files

1. `docs/plans/2026-12-29-post475-wird17-readonly-plan.md` — this plan, committed before implementation.
2. `apps/web/scripts/wird-17-teacher-waiting-dark.mjs` — enforce HTTP loopback-only preview origin before launching Playwright; retain local fixture classification.
3. `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs` — assert the fixture cannot target production or any non-loopback host and its evidence is local-only.
4. `.github/workflows/typescript-build.yml` — execute the existing WIRD-17 fixture after local preview starts and upload its artifact.
5. `docs/evidence/post-475-live-and-wird17-local-boundary-2026-12-29.md` — record exact post-#475 live readback, local CI fixture evidence, owner blocker, and unchanged map disposition after CI artifacts are available.

No app UI/CSS, landing page, production data, auth/session, meeting verification, database/schema/RLS/migration/secrets, pricing, Nusuk assets, or #200 changes.

## Validation and acceptance

- Focused: `node --test scripts/wird-17-teacher-waiting-dark-contract.test.mjs`.
- Full CI: `npm run check`, `npm run build`, responsive/local preview workflow, plus existing validate, GitGuardian, and live-production-qa checks.
- The WIRD-17 fixture must run only against local loopback HTTP preview and produce four captures (AR/EN x 390/1440), summary classification `local-preview-fixture`, no runtime/console errors, no mutating requests, no join URL, and contrast >=4.5:1.
- Live production QA must remain read-only. No quick-access activation, authenticated role entry, LIVE_DEMO use, production write/delete, or session creation.
- WIRD-17 remains PARTIAL because local fixture proof is not proof of a real owner-assigned production session. Map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- WIRD-14 remains PARTIAL. Nusuk remains `parityStatus=not_signed_off`.
- All required checks must reach terminal SUCCESS on the same exact PR head. Any SKIPPED check/substep is recorded by name and never counted as success.
- Publish an exact-head comment listing every check, conclusion, skipped item, artifact, and changed file. Leave the PR Draft/open and stop for independent Boss judgment; no agent PASS, Ready, or merge.
