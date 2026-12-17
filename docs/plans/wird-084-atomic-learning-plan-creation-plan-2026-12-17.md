# WIRD-084 — atomic learning-plan creation

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base: `main` at `5cef0c4e23233a3640b0b6b9ee93775bc25803ed`
Branch: `fix/wird-084-atomic-learning-plan-creation`
Status: pre-implementation audit and acceptance plan.

## Audit finding — confirmed reliability defect

The authenticated learning-plan path in `apps/web/src/LearningLoopPanel.tsx` creates a parent row through `createStudentLearningPlan`, then issues seven independent `saveLearningPlanDay` upserts in a sequential loop. These are separate network transactions. If any day write fails or the client disconnects mid-loop, the parent plan and a partial set of days remain persisted. The UI reports failure but does not roll back the already-created plan or earlier day rows. The current learning-loop contract test checks that plans and days exist but does not enforce all-or-nothing creation.

This is a reproducible design-level defect in the write path, not an owner-secret or live-environment blocker. No hosted database call is needed to repair it.

## Scope

1. Replace the parent-plus-seven-client-writes sequence with one authenticated PostgreSQL RPC that creates the plan and its seven initial days in one database transaction.
2. Keep the existing academy, student, teacher, and actor authorization rules. The RPC must run as invoker so the existing RLS policies remain authoritative; it must not bypass RLS or accept a client-supplied actor identity.
3. Make the RPC retry-safe using a client-generated plan UUID. Repeating the same request returns the same plan only when its immutable identity/plan fields match; conflicting reuse is rejected. Existing progress in already-created days must not be overwritten on retry.
4. Add a database regression test that forces a day insert to fail and proves that neither the new parent plan nor any of its days remain. Also prove successful creation yields exactly seven days and an identical retry does not duplicate rows.
5. Add a frontend contract test that rejects the old multi-request write sequence and verifies the single RPC path.

## Files expected to change

- `supabase/migrations/20261217100000_wird_084_atomic_learning_plan_creation.sql`
- `supabase/tests/wird_084_atomic_learning_plan_creation.sql`
- `apps/web/src/lib/sync.tsx`
- `apps/web/src/LearningLoopPanel.tsx`
- `apps/web/scripts/wird-084-atomic-learning-plan-contract.test.mjs`
- `apps/web/package.json`
- `.github/workflows/database-schema.yml`
- `docs/evidence/wird-084-atomic-learning-plan-evidence-2026-12-17.md`

This plan file is committed before implementation.

## Additional retry audit

A post-write refresh failure must not clear the idempotency key: the RPC may have committed even when the follow-up read fails. The UI keeps the same request UUID until the write plus refresh path reports success, so retrying cannot create a duplicate plan after an ambiguous client outcome. The frontend contract asserts this ordering.

## Validation

- Run the new SQL test only after the clean ordered migration chain in the disposable PostgreSQL CI database; do not add the new RPC assertion to the bootstrap-only phase.
- Test successful seven-day creation, idempotent retry, mismatched retry rejection, and full rollback when the third day insert fails.
- Test that authenticated admin/assigned teacher can create plans and that anonymous/unassigned actors cannot execute or bypass existing authorization.
- Run `npm run check`, `npm run build`, the complete TypeScript-build PR workflow, and the existing full Playwright scenario.
- Require every check on the exact final PR head to finish green; skipped checks do not count as passed.
- After merge, verify the automatic Cloudflare Pages deployment, deployed SHA/bundle parity, and live 390px check.

## Explicit exclusions / owner gates

- No hosted Supabase API, production database, secrets, auth accounts, or customer records are touched.
- No prices, packages, Mushaf corpus, recitation provider, email/push provider, or external meeting URL changes.
- No changes to G1, #36, #52 or their owner-gated evidence.
- PR #200 is strictly out of scope.
- No UI redesign: retain the existing compact learning-plan form and its Bottom Sheet presentation, internal scroll, and visible bottom navigation.
- Nusk remains the UI/UX reference; no new visual system or navigation surface is introduced.
