# Admin pricing and Bottom Sheet follow-through — 2026-12-22

## Baseline and intent
- Repository: `AbdullahOmaar/quran-academy`
- Base: `main` at `98ab64defedf7c3923e6e5cb215efbb52b69cb3e`
- One execution branch and one PR only: `feat/wird-admin-pricing-bottom-sheets-2026-12-22`.
- Close the remaining executable follow-through for admin-managed package pricing and the existing Bottom Sheet form experience. Nusuk remains the visual reference for internal authenticated surfaces; the public landing page is explicitly excluded.

## Current-state inspection
- `PlansAdmin.tsx` already loads persisted plans with `loadAcademyPlans()`, edits price/currency/billing mode/sessions/duration/services/features/status/order, and saves through the authenticated `saveAcademyPlan()` path.
- The public plan section already fetches active plans through `public_academy_plans`, renders the stored price/currency, and filters unconfigured zero-price plans. Its 24-hour local cache is a failure fallback; successful loads still call the live RPC.
- The plan editor already uses `details.form-disclosure` with `data-os223-force-sheet="true"`; the shared FormPresentationPolicy promotes it to a Bottom Sheet. Shared sheet CSS already keeps the persistent bottom navigation visible and the form internally scrollable.
- Existing contract tests cover much of the dynamic public pricing and shared Bottom Sheet behavior. The gap for this batch is an explicit, accessible live price preview in the admin editor and a focused contract that binds the preview to the exact draft price/currency and preserves the sheet contract.

## Approaches
1. Rebuild pricing and forms: rejected; duplicates working persistence and shared presentation behavior.
2. Add new database tables/RPCs/migrations: rejected; existing authenticated plan CRUD and public RPC already support the requested flow, and no schema change is needed.
3. Small extension of the existing admin editor and existing shared sheet: selected; minimal UI change, no backend/security changes, and regression assertions around the actual persisted/public data flow.

## Scope
1. Add a live, accessible preview of the exact draft amount/currency beside the admin price field. It must update as the draft changes, avoid throwing on invalid currency input, and clearly distinguish an unconfigured zero price from a free plan.
2. Keep the existing price publication guard: an active plan cannot be saved with a zero/invalid price or invalid ISO currency. Add validation for non-finite/negative values without changing any stored price.
3. Keep the plan editor as a full-width Bottom Sheet with internal scrolling and persistent bottom navigation. Do not change crowded forms that are intentionally pages.
4. Add focused contract coverage for live preview, invalid currency safety, zero-price unpublished state, existing authenticated save path, and Bottom Sheet presentation.
5. Update this plan with evidence and residuals. Keep Nusuk parity `not_signed_off`.

## Non-goals and guardrails
- Do not alter the public landing page or its content/routes/assets.
- Do not change any production plan, price, currency, package status, or subscription.
- Do not create/update/delete production data.
- Do not add Supabase migrations, RLS changes, RPCs, environment variables, secrets, or deployment settings.
- Do not assign/consume student subscriptions.
- Do not alter login or quick-access credentials.
- No claim of Nusuk parity approval.
- No change to PR #200.

## Files
- `apps/web/src/PlansAdmin.tsx`
- `apps/web/scripts/admin-pricing-mushaf-contract.test.mjs`
- `apps/web/scripts/bottom-sheet-contract.test.mjs` only if an uncovered shared-sheet contract is found.
- This plan and a matching evidence note under `docs/evidence/`.

## Verification
1. Add contract assertions first and run them to observe the expected RED.
2. Implement the smallest UI change and rerun the focused contracts to GREEN.
3. Run the repository's exact CI commands for `apps/web`: check, build, and the relevant live UI/role/Bottom Sheet/public-plan workflows.
4. Require validate, build, GitGuardian, and live-production QA to succeed on the same final PR head before merge.
5. After merge, verify Cloudflare's production deployment commit and bundle; run post-deploy role and 390/1440 screenshots where the available browser tooling permits.
6. Preserve explicit evidence classifications: read / tested / seen live. Skipped and blocked are never passed.

## Acceptance
- Admin sees a live formatted preview for the draft amount and currency.
- Invalid currency text never crashes rendering; invalid active price cannot be published.
- Price is only changed after an explicit admin save; this batch itself makes no production price edits.
- The admin editor remains a Bottom Sheet at mobile and desktop widths, scrolls internally, and leaves bottom navigation visible.
- Public plan display continues to use the active persisted RPC values.
- One PR, one branch, exact-head green CI, merged deployment, and post-deploy evidence. Nusuk parity remains unsigned.
