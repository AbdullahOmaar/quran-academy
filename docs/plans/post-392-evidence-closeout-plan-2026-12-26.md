# Plan — post-#392 evidence closeout

Date: 2026-12-26
Base main SHA: `23d37c9b9c59dc1046eff549d853bb488026f36b`
Branch: `docs/post392-evidence-closeout-2026-12-26`

## Inspection and constraints

- PR #392 is merged; its exact head `5ae6b7593167f861c22e1c991f259e67f8e4a663` had validate, build×2, GitGuardian, and live-production-qa SUCCESS on that same SHA.
- Merge commit and current main: `23d37c9b9c59dc1046eff549d853bb488026f36b`.
- Cloudflare deploy and live-filled-demo-390 completed SUCCESS; post-deploy live-production-qa completed SUCCESS against the exact main SHA and bundle `/assets/index-CMAM8f74.js` (HTTP 200).
- Authenticated student/teacher/admin role matrix passed at 390×844 and 1440×1000. Bottom Sheet matrix passed with 18 evidence records, authenticated student/teacher/admin context, internal scrolling, and persistent mobile navigation.
- Natural WIRD-14/WIRD-28 observation found loading and empty only; error was not observed. WIRD-17 remains BLOCKED-OWNER without a real assigned teacher session. Live class lifecycle and two-account Mushaf sync were SKIPPED to preserve the no-production-write boundary.
- Current 29-item map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. #06 and #11 remain owner blockers; Nusuk parity remains `not_signed_off`.
- PR #200 remains deferred and untouched. No production writes/deletes, price edits, sessions, or cleanup are allowed.

## Goal

1. Record the exact post-#392 deploy, live evidence, skipped flows, and owner blockers without promoting any 29-map item.
2. Append a dated evidence addendum to the canonical 29-item ledger, preserving the item-by-item classifications and Nusuk sign-off boundary.
3. Route this evidence-only branch through read-only live QA and ensure its pre-merge and post-merge classification cannot enable production writes.
4. Keep the change docs/QA-only; do not alter runtime UI, schemas, RLS, pricing, accounts, sessions, or landing page.

## Planned files

- Add `docs/evidence/post-392-readback-2026-12-26.md` with exact SHA, bundle, run IDs, 390/1440 role results, Bottom Sheet metrics, plans, no-write status, SKIPPED/owner-blocked flows, and explicit PASS/FAIL scope.
- Append the post-#392 evidence to `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`, keeping 20/7/2 and `not_signed_off` unchanged.
- Update `.github/workflows/live-production-role-mushaf.yml` to recognize this exact branch as UI/UX-only, exclude it from production-write opt-in, and preserve the same safe classification after exact merge-SHA resolution.
- Extend `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` with contract assertions for trigger, no-write opt-out, PR classification, and post-merge classification.

## Validation and acceptance

- Run the focused workflow contract test, `npm run check`, and `npm run build` through CI.
- Require validate, both build checks, GitGuardian, and live-production-qa SUCCESS on the same final PR head; SKIPPED is not success for a required check.
- Read the live QA artifacts and confirm productionWrites=0 and productionDeletes=0.
- Merge only the exact all-green head, verify merge SHA and automatic deployment, verify post-deploy live QA, then confirm the branch is absent.
- Keep the 29-item map at 20/7/2 and Nusuk `not_signed_off`; no owner-only gate is to be bypassed.
