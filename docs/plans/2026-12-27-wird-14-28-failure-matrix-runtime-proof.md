# Plan — WIRD-14/28 simulated partial-failure runtime proof

Date: 2026-12-27
Base: `main` (verified sole open PR is deferred #200; no other open PR)
Branch: `qa/wird-14-28-failure-matrix-runtime-proof-2026-12-27`

## Inspection and decision
- The 29-item ledger remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk parity remains `not_signed_off`.
- #06/#07/#11 are owner-gated. #17/#18 require owner-managed real sessions or two-account Mushaf sync and are not simulated.
- Existing #14 learning route already uses six independent `Promise.allSettled` sources and a localized retryable alert, but its current contract test inspects source text rather than executing the failure aggregation. Highest safe value is to make the aggregation a pure runtime unit and exercise each naturally possible rejected-source shape with synthetic rejected promises, without network, auth, database, or production writes.
- #28 mascot state matrix is already covered by dedicated contracts; no reason to alter it absent a new defect.

## Changes
1. Add a small pure helper mapping the six settled learning sources to retryable failure labels; fail closed if a source result is absent.
2. Use that helper in `LearningModulesPage.tsx` while preserving successful section updates and existing localized alert/retry UX.
3. Replace the static-only confidence gap with executable Node tests for each individual rejection, all-six rejection, mixed success/failure, and missing result.
4. Run focused tests, `npm run check`, TypeScript build, PR preview build, and review the exact diff.

## Safety and UX
- No production requests are introduced by tests; only synthetic Promise rejections.
- No production writes/deletes, no Supabase schema/RLS/permission changes, no secrets, sessions, pricing, or landing-page changes.
- Reuse the existing Wird UI, localized alert, retry, and established Bottom Sheet/page patterns. No new form or UI surface.
- No feature activation; dormant features remain politely unavailable.

## Acceptance
- Runtime tests prove each source rejection is represented and successful sources are not marked failed.
- Existing UI retains successful data and only displays its generic localized retry message, never raw backend exceptions.
- All five required checks must be SUCCESS on the exact final PR head before merge; SKIPPED is not success.
- After merge, verify branch deletion, automatic Cloudflare deployment, `version.json`, and read-only 390/1440 live QA. Do not promote any map item without independent live evidence.
