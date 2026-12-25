# WIRD Bottom Sheet desktop QA closeout — 2026-12-25

## Inspection and decision

- Repository: `AbdullahOmaar/quran-academy`
- Starting `main`: `f26c9b19d4747c7840a17f6c598de8f654bc0883`
- Prior merged PR: #378; its post-deploy role QA run `51807661646` completed with FAILURE.
- Exact failed step: `Audit interactive Bottom Sheets across student, teacher and admin at 390px and 1440px`.
- Root error from the job log: Playwright timed out after 15 seconds waiting for `.plans-admin .plan-grid .plan-card:first-child` after the desktop admin route transition to `/admin?tab=plans`.
- The same artifact contains `admin-plan-editor-sheet-mobile-390.png`, showing the authenticated mobile plan editor opening as a Bottom Sheet. It contains desktop admin form-sheet captures through the certificates route, but no desktop plan-editor capture. The failure is therefore a route/readiness or desktop data-rendering gap in this test path; it is not evidence that the mobile sheet failed.
- The dependent `Evaluate independent live evidence outcomes` step failed because `bottom_sheets=failure`. WIRD-14, WIRD-22, and WIRD-28 have their own independent outcomes.
- Live deployment itself is healthy: exact SHA `f26c9b19d4747c7840a17f6c598de8f654bc0883`, home/login/version HTTP 200, bundle `/assets/index-OdVIUiqZ.js`; the TypeScript push build completed 46/46 SUCCESS.
- Existing evidence remains bounded: WIRD-14 has six authenticated learning captures but no complete natural backend loading/empty/error matrix; WIRD-28's empty/error states use client-side read-only fault injection. Neither item is eligible for promotion.
- The current 29-map remains **19 proven / 7 partial / 3 blocked**; Nusuk remains `not_signed_off`. #200 is the only other open PR and remains untouched.

## Goal

Make the post-deploy Bottom Sheet audit deterministic at both viewport widths, specifically for the admin-managed plan editor, and preserve read-only proof boundaries. Reconcile the exact-head WIRD-14/22/28 evidence without promoting a partial item.

## Implementation plan

1. Change only the QA harness in `apps/web/scripts/role-bottom-sheet-matrix.mjs`:
   - Re-enter the admin plan route using a full navigation to the deployed SPA URL so React Router and lazy-loaded route state start from a clean, exact URL at each viewport.
   - Wait for authenticated app readiness, visible `.plans-admin`, and a visible first `.plan-card` before interacting.
   - If readiness fails, capture a diagnostic JSON record and screenshot containing current URL, viewport, authentication mode, active tab, plan root visibility/text, loading/error messages, and visible card count; fail closed rather than silently passing.
   - Preserve existing checks for fixed sheet positioning, internal scroll, viewport bounds, and visible mobile bottom navigation. Never submit or save the plan form.
2. Add or update focused workflow-contract tests only if the implementation changes a testable contract.
3. Add a durable evidence readback for this run and exact source artifact; preserve #14/#28 PARTIAL and #17/#18 owner blockers.
4. Run focused script tests and the full local `npm run check` / `npm run build` before pushing. Do not weaken assertions, add retries/allowlists, or treat SKIPPED as success.
5. Push once, wait for all required checks on the final exact head, then merge only if all required checks are SUCCESS.
6. Verify deployment SHA/bundle, home/login, authenticated role screens at 390/1440, package prices, Bottom Sheets, and zero production writes/deletes. Delete the merged branch only after merge and deployment verification.

## Safety and acceptance

- One branch and one PR only; #200 remains untouched.
- No production writes/deletes, session/class creation, attendance/evaluation/homework writes, price edits, account changes, cleanup, migrations, schema/RLS changes, or secret changes.
- WIRD-14 and WIRD-28 remain PARTIAL unless new independent natural backend evidence satisfies their full criteria.
- WIRD-17 and WIRD-18 remain PARTIAL / BLOCKED-OWNER until owner-managed real session/authorization inputs exist.
- Nusuk remains `not_signed_off`; official store assets are contextual only, not raw in-app parity evidence.
- Existing design contract remains: Nusuk is the ready UI/UX reference; forms open as Bottom Sheets from below the persistent mobile navigation (or as a page only when crowded); package prices remain dynamically admin-managed; unavailable features show a designed “قريبًا” state, never a raw error.

## CI failure diagnosis and repair — 2026-12-25

The first full candidate run on `34a6ecafde55bfcb1f022f302bfb09d4c4fa1d6a` completed build ×2, validate, and GitGuardian successfully, but live-production-qa failed at the Bottom Sheet matrix.

Exact error:
`Admin session was not restored for the read-only plans audit; redirected to http://127.0.0.1:4173/login`

The workflow log confirms all six LIVE_DEMO account secrets were injected (values redacted). The failure was caused by the new hard `page.goto('/admin?tab=plans')` reload resetting the already-authenticated PR-preview SPA session. This was a test-harness regression, not a production application failure.

Repair on the same PR branch:
- Replace hard navigation with same-document React Router history/popstate navigation to preserve the Supabase-authenticated admin session.
- Wait separately for the exact plans query, lazy route root, and terminal plan data state.
- On redirect, lazy-route timeout, or absent cards, write viewport-specific JSON and screenshot diagnostics before failing.
- Verify the admin-managed plan card, open the editor Bottom Sheet at 390/1440, inspect fixed positioning/internal scroll/navigation clearance, and close without saving.
- Demo-only plan presentation is explicitly `BLOCKED-OWNER` for editor proof; the summary no longer calls a blocked admin/editor result simply `passed`.
- Focused contract tests now cover SPA session preservation, failure diagnostics, no-save behavior, and explicit owner-blocked classification.

Evidence boundary:
- The 34a6 build artifact `responsive-profile-visual-proof` includes 16 Bottom Sheet observations at 390/1440 but all three role authentication modes are `BLOCKED-OWNER`; the plan route is presentation-only (2 demo cards, no edit actions). It is not authenticated editor proof.
- The 34a6 live artifact `live-production-role-mushaf` confirms authenticated role screenshots at both widths, authenticated learning-route audit, live package cards (40/55/70 USD), and official Nusuk comparison (`not_signed_off`). Its Bottom Sheet audit failed on the hard-reload regression above.
- The natural evidence for WIRD-14 and WIRD-28 remains insufficient for promotion. Keep both PARTIAL; fault-injected loading/empty/error screenshots do not establish natural backend states.
- 29-map classification remains **19 PROVEN / 7 PARTIAL / 3 BLOCKED**. Nusuk remains `not_signed_off`. No item is promoted by this PR until new exact-head evidence independently satisfies its full criterion.
