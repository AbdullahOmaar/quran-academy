# Plan — WIRD-14 / WIRD-28 natural authenticated state closeout

Date: 2026-12-26
Base/main: `57b88181d2015a93fb432ad52754f81c71bba72b`
Branch: `qa/wird-14-28-natural-live-state-audit-2026-12-25`
Target: WIRD-14 and WIRD-28, one evidence-only batch
Scope: inspect existing state rendering and capture natural production states using authenticated, read-only browser observation.

## Inspection findings before implementation

- The canonical 29-item map on this base is 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- #14 remains PARTIAL: earlier natural observations found loading/empty behavior but no natural backend error.
- #28 remains PARTIAL: earlier mascot-state matrix used client-side read-only fault injection for empty/error, so it is not natural backend evidence.
- `LearningModulesPage.tsx` already uses the approved shared `WirdEmpty` component for its five empty branches, `WirdMascot` loading/error variants, accessible `role=status/alert`, safe localized copy, and a retry action. Its fetch aggregation uses `Promise.allSettled` and preserves available data when one module fails.
- `WirdEmpty.tsx` supplies the approved empty mascot; `WirdMascot.tsx` and `WirdMascot.css` provide internal loading/error presentations. Existing learning forms retain their Bottom Sheet portal behavior.
- `wird-14-28-learning-state-closeout.test.mjs` already checks the learning state presentation, all five shared empty branches, responsiveness, and existing Bottom Sheet/save paths. The natural audit contract is already registered in `npm run check`.
- `wird-14-28-natural-live-state-audit.mjs` authenticates the three existing owner-managed role accounts, pins the exact deployed SHA and bundle, captures dashboard and learning routes at 390/1440, applies only real network throttling, never fulfills or rewrites responses, permits only auth plus the two named read-only RPCs, blocks all other Supabase mutations, and records response failures, runtime errors, raw backend leaks, and screenshot hashes.
- The live workflow already allowlists this branch and runs the natural audit in PR and post-deploy modes. No application, workflow, schema, or landing-page change is justified by the current source inspection.

## Execution plan

1. Run exact-head validate, build ×2, GitGuardian, and read-only live-production QA.
2. Require the natural audit to authenticate student/teacher/admin and capture 390×844 plus 1440×1000, with exact production SHA/bundle pinning.
3. Inspect all six role/viewport records and the summary: loading/empty/error on dashboard and learning route; natural backend response status; request failures; visible mascots/messages; geometry; runtime errors; raw backend leaks; blocked mutations; writes/deletes.
4. Do not create errors, change accounts/data, fulfill/alter responses, inject fixtures, create sessions, save data, or use production write opt-in.
5. Append exact-head pre-merge evidence and reconcile the 29-item map only to what the artifact proves. A missing natural backend error or natural empty mascot remains NOT_OBSERVED/PARTIAL, not PASS.
6. Merge only after every required check is SUCCESS on one fixed head. Verify Cloudflare Pages deployment, exact live SHA/bundle, and post-deploy read-only audit; then verify the source branch is deleted.

## Safety and acceptance

- Production writes = 0 and deletes = 0.
- Supabase non-GET mutations remain blocked; only auth and `/rest/v1/rpc/academy_visible_people` plus `/rest/v1/rpc/halaqa_learning_progress` are permitted.
- No production data cleanup, sessions, user changes, price changes, schema, RLS, secrets, or API changes.
- Public landing source stays untouched. #200 remains open/deferred and untouched.
- Nusuk remains the UI/UX reference; reuse approved existing components only. `parityStatus=not_signed_off` remains unchanged.
- Existing forms retain their Bottom Sheets below the persistent bottom navigation; crowded forms remain pages.
- `SKIPPED`, `OWNER_BLOCKED`, and `NOT_OBSERVED` are not PASS.
- WIRD-14/#14 and WIRD-28/#28 are promoted only if exact deployed evidence satisfies their natural-state acceptance criteria; otherwise retain PARTIAL with the exact missing observation.

## Implementation adjustment after exact pre-merge production evidence — 2026-12-26

The first natural audit completed successfully against production SHA `57b88181d2015a93fb432ad52754f81c71bba72b`, bundle `/assets/index-BKbtH8mn.js`, run `51881718886`, artifact `17885864927`.

- Six authenticated role/viewport captures: student/teacher/admin × 390/1440; 24 screenshots; classification `natural_live_observation_no_response_interception`.
- Natural loading and empty messages were observed; natural error was not observed on dashboard or learning route (`error=not_observed`).
- Learning-route loading mascot was visible in all six captures, but its naturally empty sections rendered plain text without the empty mascot. Source inspection traced those branches to `LearningLoopPanel.tsx`, which had plain paragraphs for empty plans, recitation errors, progress and lessons, plus a plain-text problem state without retry.
- Production writes/deletes: 0/0; blocked mutations: 0; runtime errors: 0; raw backend leaks: 0; audit failures: 0.

### Corrective implementation in this same PR

1. Reuse `WirdEmpty` for all seven naturally empty learning-loop branches (daily practice, plan, recitation errors, progress and sessions) so the approved mascot appears consistently.
2. Render learning-loop load failures with the existing approved error mascot, accessible `role=alert`, safe localized text and a retry action.
3. Add regression assertions for the shared empty-state count, error semantics and retry. Existing Bottom Sheet markup and save handlers remain unchanged.
4. Preserve #14/#28 as PARTIAL unless a genuine natural backend error is later observed; client fixtures and injected failures do not qualify.

### Exact-head test correction

The first implementation head `f90f7b4554215da516d6172c096a0f8e315da69a` exposed a regression-test matcher escaping error: the test searched for a literal backslash-`s` rather than whitespace, so it counted zero `WirdEmpty` nodes although the source contained seven. The live-production QA itself succeeded on that head. The matcher now uses a literal split count, and the retry action increments `reloadKey` so failed plan, session/checkpoint and attachment reads are retried as well as the main learning refresh.
