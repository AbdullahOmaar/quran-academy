# OS-223 form audit and one-fix plan — 2026-12-28

## Baseline and boundaries
- Base/main and owner-reported live SHA: `c742f5799b6ce492411b67f0918e2875f79a4622` (verify live `/version.json` and Home/Login through the read-only CI run).
- Repository: `AbdullahOmaar/quran-academy`.
- One branch and one Draft PR only; #200 is deferred and excluded.
- Reuse the existing Nusuk-aligned app shell and `details.form-disclosure` / `bottom-sheet-standard.css`; no new component or design-from-zero.
- Do not touch the public landing page, production auth/data, prices, schema/RLS/secrets, or `LIVE_DEMO_*`. Preserve bundle ceiling 210000 bytes.

## Inspection findings
- The application already has a shared OS-223 presentation policy in `apps/web/src/main.tsx`: compact form disclosures are promoted to `sheet`; forms with seven or more controls use a dedicated `page`.
- Shared Bottom Sheet CSS keeps the sheet above the persistent mobile navigation, with internal scrolling and contained overscroll. Existing Playwright role matrix checks student/teacher/admin sheets at 390px and 1440px.
- Reviewed forms in `App.tsx`, `LearningModulesPage.tsx`, `AdminOperationsCenter.tsx`, `PlansAdmin.tsx`, `PublicSiteSections.tsx`, and `SessionRecitationErrorForm.tsx` use a disclosure, custom portal sheet, or dedicated page. The login/recovery forms are full-page routes, not overlays. Teacher weekly availability and crowded audio/plan editors intentionally remain dedicated pages.
- One clear violation: `apps/web/src/LearningLoopPanel.tsx` renders the short admin “Academy default daily amount” form inline inside the Memorization & revision section. It has only an amount input, unit select, and save button, so it belongs in the existing compact Bottom Sheet pattern.

## Goal
Move only the short admin academy-default amount editor into the existing closed-by-default OS-223 Bottom Sheet. Keep the current setting summary, state, save handler, validation, and data flow unchanged.

## Files
1. `apps/web/src/LearningLoopPanel.tsx`: wrap the existing form in a named `details.form-disclosure` with the existing sheet marker; preserve its fields and `saveDefault` handler.
2. `apps/web/scripts/bottom-sheet-contract.test.mjs`: add a regression assertion that this exact editor is a closed-by-default sheet and cannot regress to an inline form.
3. `docs/evidence/os223-bottom-sheet-audit-2026-12-28.md`: record the form inventory, evidence paths, one finding, one fix, and proof boundaries.

No changes to the landing page, shared sheet CSS, workflow assertions, workflow permissions, or bundle budget.

## Verification and acceptance
- Focused OS-223 contract and existing full `npm run check`; TypeScript build twice through the existing PR/push workflows.
- Existing role Bottom Sheet Playwright matrix at 390px and 1440px; no authentication or production writes.
- Read-only `live-production-qa` must verify the current production SHA against the expected base, Home/Login at 390px and 1440px, no horizontal overflow/runtime errors, and preserve evidence artifacts.
- The new PR body must contain exactly one truthful marker: `<!-- WIRD-PR-CHANGE-CLAIM: executable -->`.
- All five required checks must be terminal SUCCESS on one unchanged exact PR head. The new PR body-change-claim guard must also run and pass; do not infer activation from file presence alone.
- Keep PR Draft/Open and stop for Boss independent review. No Ready transition or self-merge.


## Execution note — existing candidate-preview fixture mismatch

The first PR #458 live-production-qa run verified the deployed base SHA and captured Home/Login at 390px and 1440px, but two unrelated candidate-preview visual steps failed before reaching their routes. Their logs show the scripts waited for .demo-access buttons while the candidate preview had VITE_ACADEMY_QUICK_ACCESS=false and VITE_ACADEMY_DEMO_MODE=false. The scripts are explicitly VISUAL_DEMO_ONLY=true; no production login or write was attempted.

The app's existing quick-access path uses isolated local display accounts and only sets in-memory app role state; it does not call Supabase sign-in. The exact branch is now added only to the existing candidate-preview VITE_ACADEMY_DEMO_MODE and VITE_ACADEMY_QUICK_ACCESS expressions. No VITE_ACADEMY_DEMO_ACCESS, LIVE_DEMO_* credentials, production write allowlist, secrets, or production environment is enabled. A contract test asserts these exact boundaries. This restores the existing visual role fixtures rather than skipping or weakening the role checks.
