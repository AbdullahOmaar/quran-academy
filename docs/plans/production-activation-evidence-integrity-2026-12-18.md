# Production activation evidence integrity — 2026-12-18

## Goal
Make production QA labels and workflow summaries distinguish demo-mode visual tours from authenticated account verification. Preserve the existing live role matrix, deployment checks, and all owner gates.

## Current evidence
- PR #258 is merged as `ee43d07c1e7dda899cc1b31ef52173394d1bd369`; Cloudflare deployed that exact SHA.
- The post-deploy role matrix captured 48 routes at 390px and 1440px with no horizontal overflow or runtime alerts, but its own artifact explicitly says `demo_visual_only`.
- The G3 desktop artifact also explicitly says `visual_demo_only`.
- The Mushaf proof artifact is `blocked_missing_owner_managed_credentials` because `LIVE_DEMO_MUSHAF_SESSION_ID` is absent. Admin price persistence is not verifiable while the production app is in demo presentation mode.
- The live workflow step labels currently say “Capture authenticated …” although the successful route tours can use demo quick-access identities. The artifact correctly records the demo-only boundary; the workflow labels should not contradict it.

## Files
1. `.github/workflows/live-production-role-mushaf.yml`: rename role capture steps to explicitly identify demo-mode visual evidence; remove the unused `MUSHAF_OUTCOME` env mapping because the summary is derived from persisted evidence files.
2. `apps/web/scripts/admin-pricing-mushaf-contract.test.mjs`: add regression assertions that workflow labels are honest and owner-only gates remain evidence-derived.
3. This plan records the narrow scope and acceptance rules.

## Checks
- Run the focused `node --test scripts/admin-pricing-mushaf-contract.test.mjs`.
- Run `npm run check` and `npm run build` locally/CI on the exact PR head.
- Verify post-merge deploy SHA and the live workflow artifact again.

## Acceptance
- No workflow label implies authenticated production roles unless a real Supabase Auth response and account identity were verified.
- Demo-only route matrix remains labelled `demo_visual_only`.
- Missing Mushaf session ID remains `BLOCKED-OWNER`; do not treat skipped/unrun restore as success.
- Admin pricing persistence remains `BLOCKED-OWNER` while production is demo-mode; do not mutate plans or prices.
- No production data, secrets, feature flags, or Cloudflare settings are changed in this batch.
- Keep one branch and one PR; do not inspect or modify PR #200.
