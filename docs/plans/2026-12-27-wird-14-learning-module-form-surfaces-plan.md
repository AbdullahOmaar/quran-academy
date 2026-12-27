# Plan — WIRD-14 learning module form surfaces

Date: 2026-12-27
Base/main SHA: `bb9ecb51a4ceb85e101a51fb7dead3fca0c8def0`
Branch: `fix/wird-14-learning-module-form-surfaces-2026-12-27`
Scope: make every existing Learning Modules disclosure use the established OS-223 sheet/page presentation and extend the existing Bottom Sheet regression matrix to exercise collapsed learning cards. This is an application UX correction, not a monitoring/evidence-only change.

## Preflight inspection and root cause

- The conservative 29-item map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. #14 is eligible for owner-independent application UX work; #06/#07/#11 and owner-managed session gates are not dependencies. Nusuk remains `not_signed_off`.
- `apps/web/src/LearningModulesPage.tsx` contains seven disclosures without `data-os223-presentation`: create contest, cancel draft, complete contest, cancel contest, review contest entry, add recitation, and generate report. The homework assignment/submission/review surfaces already use the standard.
- The shared OS-223 CSS already provides fixed viewport surfaces, a persistent mobile bottom navigation for sheets, internally scrollable form content, and a full-page presentation for crowded forms. No new visual system or dependency is needed.
- `role-bottom-sheet-matrix.mjs` currently scans only visible form summaries. Learning module cards are collapsed by default, so its existing live matrix can miss the admin learning forms entirely.
- The recitation form has nine interactive controls and should use the existing full-page presentation. The other compact forms use Bottom Sheets. The contest-completion confirmation uses the existing panel surface inside a Bottom Sheet.

## Goal and implementation

1. Mark every Learning Modules form disclosure explicitly:
   - Compact forms and confirmation actions: `data-os223-presentation="sheet"`.
   - The nine-control audio recitation form: `data-os223-presentation="page"` because it is crowded.
   - Wrap the contest-completion message/action in the existing `.panel` sheet surface.
2. Extend the existing `learning-module-role-scope.test.mjs` contracts to fail if any disclosure remains unclassified, to protect the audio full-page decision, and to preserve the completion confirmation surface.
3. Extend the existing `role-bottom-sheet-matrix.mjs` to expand the already-existing learning cards before scanning visible form disclosures on student, teacher, and admin learning routes. Keep the existing 390/1440 geometry checks, no-submit behavior, and screenshot/artifact flow; add no new workflow, artifact family, evidence ledger, or PR layer.
4. Extend `role-bottom-sheet-matrix-contract.test.mjs` to guard the card expansion and form-surface assertions.

## Files

- `apps/web/src/LearningModulesPage.tsx`
- `apps/web/scripts/smoke-check.mjs`
- `apps/web/scripts/learning-module-role-scope.test.mjs`
- `apps/web/scripts/role-bottom-sheet-matrix.mjs`
- `apps/web/scripts/role-bottom-sheet-matrix-contract.test.mjs`
- This plan file.

## Existing live QA gate

- Add this application-fix branch to the existing `live-production-role-mushaf.yml` PR allowlist only. This enables the already-existing `live-production-qa` job in its read-only UI/UX mode; it creates no new workflow, QA layer, artifact family, or evidence ledger and does not enable production writes.

## Validation and acceptance

- Focused learning role-scope and Bottom Sheet matrix contract tests.
- Full `npm run check` and `npm run build` locally before push.
- Required PR checks all SUCCESS on the exact final head: validate, GitGuardian, both independent builds, and live-production-qa. SKIPPED is not success.
- Existing live Bottom Sheet matrix must inspect the newly exposed learning forms at 390 and 1440:
  - Sheets stay above and do not cover the 390px bottom navigation; their form/panel surface scrolls internally.
  - The crowded recitation editor uses the full-page presentation.
  - Desktop surfaces remain bounded within the viewport.
  - No form is submitted by the matrix.
- After merge: verify exact merge SHA on main, automatic Cloudflare deploy, `version.json` and bundle parity, home/login and role checks at 390/1440.
- Keep the map 20/7/2 and Nusuk `not_signed_off`; this UX correction alone does not prove natural backend states or owner-gated lifecycle behavior.

## Fixed safety and product constraints

- Reuse the existing Nusuk-ready Wird UI components and OS-223 CSS; do not invent a new component system.
- No public landing-page changes, pricing changes, migrations, RLS/schema/secrets changes, account/session creation, or production writes/deletes.
- Dynamic admin-managed packages remain untouched.
- Bottom Sheets emerge from below the visible, pressable bottom navigation and scroll internally; crowded forms use the page presentation.
- Dormant features remain designed `قريبًا` states; no raw backend exception text.
- No new evidence-only/monitoring PR or evidence layer. PR #200 remains untouched.
