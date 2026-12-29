# Persisted session timestamp validation — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox syntax.

**Goal:** Prevent malformed or timezone-less persisted `startsAt` / `endsAt` values from being silently normalized or interpreted in the viewer's device timezone when determining real upcoming sessions.

**Architecture:** Add one small pure parser for ISO instants that require an explicit UTC marker or numeric offset and validate Gregorian date, clock, and offset fields before parsing. Reuse it in the existing session scheduling helpers; if persisted metadata is invalid, preserve the current academy-local `date` + `time` fallback, which already fails closed when the academy timezone is missing. This is a correctness guard only; no UI, workflow, or data-model change.

**Tech Stack:** Existing TypeScript + ESM helper, Node built-in `node:test`, current GitHub Actions checks.

**Spec:** This plan's Goal, Global Constraints, Review Focus, and Acceptance sections are the binding design for this bounded bug fix.

**Base/main SHA:** `cb409b402366fae5ee808f304fa526cb185af4e8`  
**Branch:** `fix/session-persisted-instant-strictness-post498-2026-12-29`  
**PR:** one Draft PR; stop at Boss's explicit exact-head verdict.

## Global Constraints

- One branch and one Draft PR only; no second branch while this PR remains open.
- #200 remains deferred and untouched.
- Nusuk remains the ready UI/UX reference, not a from-scratch redesign; status stays `not_signed_off`.
- Compact forms remain Bottom Sheets emerging beneath the persistent, pressable bottom bar with internal scrolling; crowded flows remain dedicated pages.
- Admin-managed package prices remain dynamic; do not hardcode or edit packages.
- Public landing page remains unchanged; dormant features must not expose raw errors.
- No production authentication, writes, deletes, uploads, account/session/request creation or reuse, Supabase mutations, schema/RLS/migrations, secrets, or cleanup.
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; no evidence item is promoted by this source fix.
- Exact-head required checks must be terminal SUCCESS on one unchanged full SHA; SKIPPED, missing, queued, pending, startup-failed, or stale-head results are not passes.
- Publish the exact-head evidence bundle only after all applicable checks and artifacts have been inspected; then stop for Boss. No Ready transition, assistant PASS, or merge.

## Pre-implementation inspection

- #498 is squash-merged; current `main` is `cb409b402366fae5ee808f304fa526cb185af4e8`, and the merged PR head was `55f556357fee548daf6731d485af7e8e95bb71e9`.
- Only open PR is deferred #200.
- Post-#498 deploy request `52590061225` is SUCCESS. Exact-SHA public live read-only workflow `52590096003` is SUCCESS on `cb409b402366fae5ee808f304fa526cb185af4e8`; `version.json` reported v2.0.0 and the same SHA; live bundle `/assets/index-DMZ9zCWh.js` was HTTP 200 and byte-identical to the exact source build (SHA-256 `25689601aab43cf4111c584ac8abd1a88a1b60f3a27fa5ff21e9ee6e5b3983eb`). Home and /login were checked at 390px and 1440px; English desktop Home was checked; no raw backend, console, or runtime errors were reported; authentication=none, productionWrites=0, productionDeletes=0, Supabase mutations=[].
- Live admin-managed price freshness check on the same SHA observed 8 / 12 / 16 lessons at 40 / 55 / 70 USD; it is a live read-only public plans RPC. No package or price edit is in scope.
- Existing OS-223 audit's one inline admin daily-goal form was subsequently moved into a closed-by-default Bottom Sheet in `LearningLoopPanel.tsx`, and `bottom-sheet-contract.test.mjs` now enforces it. Do not redo that resolved item.
- The post-#496 owner-independent review list explicitly included session-time conversion/upcoming-window logic. Current `session-utils.ts` trusts `Date.parse(session.startsAt)` and `Date.parse(session.endsAt)` directly. JavaScript normalizes impossible calendar dates (for example February 30) and accepts timezone-less timestamps using the process/device timezone. This can override the safer academy-local `date` / `time` metadata and produce a different upcoming-session result on different devices.
- The existing `academyDateTimeEpoch` fallback already requires a valid academy timezone and does not use the viewer's device timezone. Preserve that behavior.

## Review Focus

1. Impossible Gregorian dates such as `2026-02-30` or `2026-04-31` must be rejected, not normalized.
2. Timezone-less values such as `2026-12-29T09:00:00` must be rejected rather than parsed in the viewer's local timezone.
3. Invalid clock fields (hour 25, minute 60, second 60) must be rejected.
4. Malformed numeric offsets (for example `+25:00` or `+02:60`) must be rejected.
5. Valid explicit-Z / explicit-offset timestamps, including fractional seconds, must retain their correct epoch and chronological behavior.

---

### Task 1: Add a strict persisted ISO-instant parser

**Files:**
- Create: `apps/web/src/lib/strict-persisted-instant.mjs`
- Create: `apps/web/src/lib/strict-persisted-instant.d.mts`
- Create: `apps/web/scripts/strict-persisted-instant.test.mjs`

**Interfaces:**
- Produces: `parseStrictPersistedInstant(value: unknown): number | null`.
- Accept only `YYYY-MM-DDTHH:mm:ss[.fraction](Z|±HH:mm)`; validate the actual Gregorian date, 24-hour clock, and numeric offset before calling `Date.parse`.
- Return a finite epoch for valid explicit-zone instants; return `null` for every malformed, impossible, missing, or timezone-less value.

- [ ] Step 1: Write tests for valid Z/offset/fractional timestamps, equivalent offset instants, invalid dates, invalid clock values, invalid offsets, missing values, and timezone-less strings.
- [ ] Step 2: Run `node --test scripts/strict-persisted-instant.test.mjs` from `apps/web`; expected RED because the helper does not exist.
- [ ] Step 3: Implement the minimal pure parser and its declaration file.
- [ ] Step 4: Re-run the focused test; expected all parser cases PASS.
- [ ] Step 5: Commit only Task 1 files.

### Task 2: Use strict parsing for session start/end resolution

**Files:**
- Modify: `apps/web/src/lib/session-utils.ts`
- Modify: `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs` or add `apps/web/scripts/session-persisted-instant-contract.test.mjs` if keeping the existing WIRD-17 scope clean.

**Interfaces:**
- Consumes: `parseStrictPersistedInstant(value): number | null` from Task 1.
- `sessionStartEpoch`: use a valid persisted instant; otherwise use existing academy-local `date` / `time` fallback.
- `sessionEndEpoch`: use a valid persisted instant; otherwise derive from the resolved start plus the existing non-negative duration rule.

- [ ] Step 1: Add a contract regression asserting both persisted fields use the strict parser and that invalid start metadata falls back only through `academyDateTimeEpoch`.
- [ ] Step 2: Run the focused contract test; expected RED against the current direct-`Date.parse` implementation.
- [ ] Step 3: Wire the parser into `sessionStartEpoch` and `sessionEndEpoch` without changing the scheduling window, status, duration, or sorting rules.
- [ ] Step 4: Run parser + integration-contract tests; expected PASS.
- [ ] Step 5: Run the full `npm run check` and `npm run build` locally from `apps/web`; expected exit 0 before final push.
- [ ] Step 6: Commit Task 2 files.

### Task 3: Record post-#498 live proof and exact-head evidence

**Files:**
- Create: `docs/evidence/post-498-live-release-and-session-instant-guard-2026-12-29.md`
- Update only if required: this plan's execution notes.

- [ ] Record post-#498 live release evidence with exact run IDs, SHA, version, bundle path/digest, Home/Login viewports, admin-managed package price observations, error state, and read-only mutation counts.
- [ ] Record the defect, strict parser behavior, test results, and the distinction between source/test proof and live authenticated session proof.
- [ ] Explicitly retain WIRD-17 PARTIAL and map 20/7/2; no real teacher session or authenticated session proof is fabricated.
- [ ] Commit the evidence file after implementation and CI evidence are available.

## Validation and acceptance

- Focused parser and integration contract tests pass.
- Full `npm run check` and `npm run build` pass locally.
- On the final immutable PR head, both independent build workflows, both validate checks, live-production-qa, preview eligibility, GitGuardian, PR body guard, and all other applicable required checks reach terminal SUCCESS. SKIPPED is not PASS.
- The PR remains Draft and unmerged; Boss verdict gate remains independent and exact-head-bound.
- Post-#498 live proof is reported separately from CI/build/deploy-request claims.
- No production authentication or mutation occurs.
- The existing shared Bottom Sheet matrix remains in the normal build workflow; no form or price behavior changes.
- WIRD-17 and the canonical map remain unchanged; Nusuk remains `not_signed_off`.
