# Plan — post-#497 live release and student lesson-prep resilient loading

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `c2b0210dca11f2db92cd548d108d039306e72df1`
Branch / sole PR: `chore/notification-badge-formatting-post497-2026-12-29` / #498

## Goal

1. Verify the automatic post-#497 Cloudflare deployment reached the exact main SHA using the terminal read-only production workflow evidence.
2. Address one inspected, reproducible product correctness issue outside the owner-gated evidence loop: the student lesson-preparation card couples homework readiness to both assessment requests settling, although these are independent sections.
3. Make homework and review-focus sections settle independently, preserving student scoping, loading/ready/unavailable states, retries, and unmount cancellation. Add a regression contract that fails if the two independent branches are coupled again.
4. Retain the already completed formatting-only cleanup in `notification-badge.ts` as a small secondary maintenance change.
5. Keep one Draft PR; wait for all required checks to be terminal on one immutable exact head, publish exact-head evidence, and stop for Boss's explicit verdict. Do not merge.

## Inspection and reason for selection

- Main is `c2b0210dca11f2db92cd548d108d039306e72df1`; #497 is squash-merged.
- Exact public post-deploy read-only QA run `52584575376` is SUCCESS and reports deployed SHA equal to main.
- `StudentLessonPrepCard.tsx` currently invokes `Promise.allSettled([loadLearningHomework, loadLearningAssessments, loadLearningAssessmentErrors])` and only updates either section after all three settle. This creates an unnecessary dependency: a slow/hung assessment source blocks already-ready homework, and a slow/hung homework source blocks ready review-focus data.
- The existing contract test says the two sections load independently but only asserts the shared allSettled pattern; it does not enforce independent settlement. Strengthen this test so it verifies two separate async settlement paths.
- The remaining PARTIAL map is explicitly owner-gated. Do not repeat its audit or promote any item. Issue #438 is explicitly owner-action-gated and has a current constraint forbidding implementation until its listed debt is cleared; do not touch it.

## Files and bounded implementation

Already present on this branch:
- `docs/plans/2026-12-29-post497-live-release-and-notification-helper-clean-code-plan.md`
- `apps/web/src/lib/notification-badge.ts` (formatting-only; whitespace-insensitive identical to base)
- `docs/evidence/post-497-live-release-and-notification-helper-clean-code-2026-12-29.md`

Additional scope approved in this plan update, before further source edits:
- `apps/web/src/StudentLessonPrepCard.tsx`: split homework load from paired assessment+error load into separate async flows. Keep each flow independently caught and gated by the existing `active` cleanup flag. Do not change loaders, auth, student filters, derived focus, copy, visual design, route, or data model.
- `apps/web/scripts/student-lesson-readiness-contract.test.mjs`: replace the misleading shared-`Promise.allSettled` assertion with assertions that the homework loader and focus pair settle independently, each has its own unavailable state, and both respect the same cancellation flag and retry lifecycle.

No Bottom Sheet, pricing, landing, Nusuk, navigation, database, schema/RLS, migrations, secrets, deployment workflow, dependency, or production data changes.

## Acceptance

- Regression test proves one unresolved independent source does not gate the other section's state update.
- Existing student ownership filters and assessment-to-student scoping remain unchanged.
- Both flows ignore results after unmount.
- Existing `npm run check` and `npm run build` pass on exact PR head in CI; no skipped required checks.
- The prior notification helper change remains whitespace-only and its existing account-safety test remains unchanged.
- Keep Draft and do not self-merge; exact-head evidence and Boss verdict are mandatory.

## Boundaries

- Read-only production verification only: no real production authentication, writes/deletes, account/session/request creation or reuse, uploads, Supabase mutations, or cleanup.
- No landing-page edits. Admin-managed dynamic packages and current pricing are untouched.
- Nusuk remains the ready-made UI/UX reference; no from-scratch redesign. Existing forms stay Bottom Sheets above and not covering the bottom bar, with internal scrolling; crowded flows remain dedicated pages.
- Evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk remains `not_signed_off`; #200 remains deferred and untouched.
