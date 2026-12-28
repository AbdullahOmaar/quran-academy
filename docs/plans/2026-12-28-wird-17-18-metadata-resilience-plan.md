# Plan — WIRD-17/18 malformed schedule metadata and stable triage ordering

Date: 2026-12-28
Repository: AbdullahOmaar/quran-academy
Base/main/live SHA: `1c05111efe188b28113d2ce62ac2d07a3a57afbc`
Branch: `fix/wird-17-18-metadata-resilience-2026-12-28`
Status: inspection and plan committed before implementation.

## Inspection findings

- `main` is exactly `1c05111efe188b28113d2ce62ac2d07a3a57afbc`; the only open PR is deferred #200. No other active PR exists.
- The 29-item map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. This batch excludes #06/#07/#11 and blocked-owner #16/#25.
- WIRD-17 already recovers only real upcoming sessions and has explicit waiting states. `safeSessionDay` currently checks only the YYYY-MM-DD shape; impossible calendar dates can pass that check and reach date formatting.
- WIRD-18 already has read-only postponement triage, search, priority ordering, and `dedupePostponementRequests`. Its dedupe helper sorts by raw `createdAt.localeCompare` and uses keys even when IDs are blank, which can create misleading order or collapse unrelated malformed rows.
- Existing tests cover real-session-only calendar recovery and the basic postponement search/order path, but not impossible date values, invalid timestamps, or missing identity keys.
- The live natural-state/schedule scripts require LIVE_DEMO_* credentials. They will not be run or supplied in this batch. No local test will be represented as natural production evidence.

## Scope and changes

1. `apps/web/src/lib/session-utils.ts`
   - Validate date-only values as real Gregorian calendar dates before formatting.
   - Preserve the existing safe fallback for malformed date metadata.
   - Make postponement deduplication deterministic: valid timestamps sort newest-first; invalid timestamps follow in stable source order.
   - Only deduplicate by request ID or pending session/student key when the required identity fields are non-empty; preserve unrelated rows with incomplete identity metadata.
2. `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs`
   - Add regression assertions for impossible dates and malformed date/time metadata; confirm no fabricated session or meeting link.
3. Add or extend the focused session utility tests for stable invalid-timestamp ordering, duplicate IDs, duplicate pending session/student requests, and missing identity fields.
4. Append a concise evidence disposition to the 29-item map ledger: local code/test evidence only; no natural backend/session evidence; no map promotion.

## Safety and non-goals

- No LIVE_DEMO_* variables or authenticated production session.
- No production writes/deletes, session creation/reuse, postponement decision, schema/RLS/secrets, or Supabase mutation.
- No change to admin-managed packages/prices, public landing, mascot public behavior, automatic deployment, or #200.
- Keep Nusuk as the ready-made UI/UX reference; no redesign from scratch. Preserve Bottom Sheet form behavior and polite dormant-feature states.

## Validation and acceptance

- Run focused tests for session utilities, WIRD-17 calendar recovery, WIRD-17 waiting-state contracts, and WIRD-18 postponement triage.
- Run full `npm run check`, both required build paths through CI, validate, GitGuardian, and live-production-qa.
- All five required checks must be terminal SUCCESS on the same exact final PR head. SKIPPED/cancelled/pending/absent is not pass.
- Post an exact-head evidence bundle as a PR comment.
- Do not mark Ready or merge until Boss independently posts documented PASS on that exact head.
- After authorized merge, verify merge SHA, then delete the branch, verify Cloudflare automatic deployment, and perform read-only live checks. Never disable automatic deployment.
- Keep map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED and Nusuk parity not_signed_off unless independent natural evidence satisfies the exact criteria.
