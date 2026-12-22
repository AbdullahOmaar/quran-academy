# Read-only interactive admin price preview proof — 2026-12-23

## Goal
Prove in Chromium/Playwright that the authenticated admin plan editor updates its draft price preview when the unsaved amount changes, safely falls back for malformed currency, and can be closed without saving. No production data writes, deletes, subscription actions, or price changes are permitted.

## Current state
- Base: main at 9e1d68f2971569cc36d3fe9048bda611c79ef3e.
- Existing editor uses a React draft state, `data-testid="admin-plan-price-preview"`, and a shared Bottom Sheet.
- Existing live-filled-demo script authenticates the admin, opens the persisted plan editor read-only, checks hydration, and deliberately does not submit.
- Existing live production role workflow runs Playwright/Chromium on PR preview for approved UI/UX-only branches, with owner-managed Supabase credentials. It is gated by a literal branch allowlist.
- The GitHub connector has no workflow-dispatch action; the existing workflow can be exercised safely through its PR trigger.

## Scope and files
1. `apps/web/scripts/live-filled-demo-390.mjs`: extend the existing authenticated admin read-only proof to:
   - change only the in-memory draft price and assert the preview updates;
   - enter malformed currency and assert the safe fallback;
   - restore the original input values and close the sheet without clicking Save;
   - record explicit `writes: none` and the tested values in the artifact summary.
2. `.github/workflows/live-production-role-mushaf.yml`: add this exact test branch to both the PR eligibility allowlist and the UI/UX-only read-only classification, so the existing Chromium job runs without class/session writes.
3. This plan document.

## Checks
- Run focused node tests for the extracted formatter edge cases.
- Run the repository's existing admin pricing/Mushaf contract test and relevant app checks in CI.
- Require validate, build, GitGuardian, and live-production QA to be green on the same PR head.
- Inspect the Playwright artifact proving both draft interactions and the Bottom Sheet remains open until explicit close; confirm no Save click or write request was made.

## Acceptance
- Draft price change causes a visible preview change.
- Malformed currency returns `السعر غير محدد` without a page error.
- Original price/currency are restored in the unsaved draft before closing.
- The sheet closes without submitting; network log confirms no Supabase write method was issued during this test.
- No production data is created, updated, or deleted; no migrations/RLS/RPC/env/deployment changes; no landing-page change; #200 untouched.
- One branch and one PR only. Do not merge until exact-head gates and artifacts prove the acceptance criteria.
