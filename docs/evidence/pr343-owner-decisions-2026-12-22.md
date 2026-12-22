# PR #343 — owner decisions and exact-head remediation

Date: 2026-12-22 (EET)
Repository: `AbdullahOmaar/quran-academy`
PR: #343 — `fix/wird-owner-uiux-29-batch-2026-12-22`
Decision baseline: `26aa9ccbe06cdfe2dcdd9aa016ac6e081a26d323`

## 1. Brand-language decision

**Decision: keep the Wird brand wordmark in Arabic in the internal app bar, and translate all ordinary interface copy.**

The only exceptions are the exact visible text nodes `وِرد` and `أكاديمي`, and only when they are descendants of `.app-topbar-brand`. Their named classifications are `wird_brand_wordmark` and `wird_brand_descriptor`.

Evidence:
- `apps/web/src/components/InternalBrand.tsx` renders those exact strings as the brand lockup: `<b>وِرد</b><small>أكاديمي</small>`.
- `docs/ui-ux-reference-nusuk.md` says to preserve Wird's existing brand identity and explicitly says to reuse Nusuk's layout/interaction logic, not its logos or brand assets.
- The same reference says to keep Wird's product language and identity; it does not authorize a generic Arabic-text exception.

Implementation boundary:
- The visible Arabic scanner recognizes these two exact values only under `.app-topbar-brand`.
- The same strings anywhere else remain ordinary visible Arabic UI text and fail the English-route audit unless independently classified as real user/sample/Quran content.
- No wildcard, prefix, regex-wide, or general Arabic allowlist was added.

## 2. Drawer contract classification

**Decision: current evidence does not establish a product drawer defect. The contract is an accessibility/state synchronization check, not a request to change drawer behavior.**

Evidence:
- `apps/web/src/App.tsx` derives both `className={mobile ? 'sidebar open' : 'sidebar'}` and `aria-hidden={!mobile}` from the same React `mobile` state.
- The close button calls `setMobile(false)`; profile and navigation actions also close that same state.
- In build run `51136582380`, the role-matrix execution passed the student 390px drawer capture/open-close and route enumeration, then continued into `student/overview` localization. The terminal failure was the two brand strings above, not a drawer timeout.
- The harness retains both checks: `.sidebar.open` must disappear and `aria-hidden` must become `true`. Neither assertion is weakened or removed.

Therefore the previous drawer concern is classified as a harness timing/contract verification issue, not a proven product failure. The present test still verifies both visible and accessible closed states.

## 3. admin_pricing_edit

**Decision: `owner_blocked_owner_financial_scope` for this UI/UX-only batch. No price or package mutation is authorized or performed.**

The previous live-QA summary at head `26aa9cc` reported `admin_pricing_edit=success` by accepting public catalogue visibility (`live_admin_managed_prices`) as a fallback. That proves the public page displays admin-managed dynamic values; it does not prove an admin edited a package, saved it, and read the saved value back. The workflow now distinguishes those facts.

For UI/UX-only QA:
- Report `admin_pricing_edit=owner_blocked_owner_financial_scope`.
- Treat that explicit owner-scoped non-execution as out of scope for this UI/UX gate, not as a pass.
- A future actual edit proof must provide a dedicated `ADMIN_PRICING_EDIT_OUTCOME=success` and authenticated admin route evidence; no such edit is attempted here.
- Existing catalogue values and records remain unchanged.

## Validation and safety boundaries

- The localization matrix still scans visible Arabic UI text; only the two exact brand nodes are excluded.
- Smoke checks enforce the scoped brand exception, drawer state contract, and truthful pricing outcome.
- No landing-page file, Supabase schema, production data, account, price, or package is changed.
- PR #200 remains untouched.
- Nusuk parity remains unsigned; passing a comparison matrix is not owner sign-off.
- This decision record does not claim the batch is complete. Final CI, deployment, live screenshots, and the 29-item evidence map remain separate closeout gates.
