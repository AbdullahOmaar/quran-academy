# Mobile learning, postponement, pricing drafts and Mushaf preparation — 2026-12-17

## Execution plan (before code changes)

Repository: `AbdullahOmaar/quran-academy`
Base SHA: `a0b64fbe7ec41c537f2fa75787051017e5560d52`
Working branch: `feat/learning-mushaf-pricing-mobile-390`
PR #200 is explicitly out of scope and remains untouched.

### Goals
1. Re-run the 390px role journey evidence on the exact #207 production build. Separate public/live proof from fixture proof and authenticated proof.
2. Run the existing full student → teacher → admin scenario. Fix only reproducible defects in the actual journey and add a regression test for each repair.
3. Verify the student postponement request → persisted database row → admin queue refresh → decision → scheduled session update. Do not claim a real production write unless authenticated role credentials are available and the action is executed against an explicitly designated demo session.
4. Keep package management data-driven from the canonical plans table. New package drafts must be inactive by default; editing metadata must preserve the existing activation state. No activation, price publication, or student assignment is part of this batch.
5. Prepare the internal Hafs reader UI and word-selection/highlight contract with stable word identifiers, accessible selection state, and teacher-to-student position sync. No Quran text, tokenization, or guessed word IDs.
6. Keep all short forms in the shared Bottom Sheet pattern and promote crowded forms to a dedicated page.

### Files planned
- `apps/web/src/PlansAdmin.tsx`: default new plans to inactive; prevent activation from this editor; preserve existing state on edits.
- `apps/web/src/LiveMushafPanel.tsx`: accessible selected-word state, stable word metadata, safe empty/source-pending state.
- `apps/web/scripts/admin-pricing-mushaf-contract.test.mjs`: regression contracts for draft-only pricing and the reader word-highlight/source gate.
- `apps/web/package.json`: include the new contract in the full check.
- `.github/workflows/typescript-build.yml`: run exact-head validation on this single branch.
- This plan document records the acceptance and owner blockers.

### Checks and acceptance
- `npm run build` and `npm run check` pass on the exact PR head.
- CI 390px checks pass for student, teacher, and admin route shells; screenshots and role-authentication status are reported separately.
- Full scenario-flow is green; any failure is repaired and regression-tested.
- Postponement request/admin decision contract passes; real live role-to-role delivery is only claimed if the live demo secrets exist and the live scenario is actually executed.
- New plans are saved as inactive drafts; no price activation or student assignment is performed.
- Mushaf selection/highlighting is keyboard/screen-reader accessible, but no text is rendered before corpus approval.
- Merge only after exact-head CI is green; automatic Pages deployment remains enabled; verify the deployed bundle and 390px live shell after merge.

## BLOCKED-OWNER — عبدالله عمر (مالك المنتج)
- **Hafs source and license:** provide/approve source name, version, license, checksum (SHA-256), stable word IDs and redistribution terms. Until then, no Quran text or guessed word segmentation is shipped.
- **Price activation:** approve which plans, amounts, currency and publication dates may become active. This batch only prepares inactive drafts and does not publish prices.
- **Authenticated live demo:** provide the designated student, teacher and admin demo credentials/secrets, and identify a disposable demo session for a real postponement write/decision. Do not mutate a customer session.
- **Tour defects:** inspect the actual learning journey and repair reproducible failures. If “الجولة” means a separate guided product tour, the current canonical source has no tour module or route; provide the intended tour location only if that is the intended meaning.

## Product and safety constraints
Nusk remains the UI/UX reference. Reuse the current shell and tokens. Do not touch PR #200. Do not stop or alter automatic deployment. No production database migrations, real prices, or customer-session mutations are authorized in this batch.
