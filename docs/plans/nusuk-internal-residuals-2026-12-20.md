# Wird Academy — Nusuk internal residual screens, safe login, postponement sheet

Date: 2026-12-20
Base: main @ ad6b29dea2dcd9da6970e93d29948987d0ab4b91
Branch: `redesign/nusuk-internal-residuals-2026-12-20`
Status: post-merge live audit complete; implementation has not started.

## Goal

Finish the remaining internal student, teacher and admin UX as one coherent Nusuk-derived Wird workspace, with a Muse-pattern chat and consistent Bottom Sheet forms. Correct the two reproduced residuals from the post-#303 live evidence: public exposure of demo quick-access accounts on `/login`, and the student's postponement form still being a native disclosure rather than the shared Bottom Sheet interaction.

This is a focused continuation of the existing app, not a rewrite. Reuse the existing React routes, AppShell, role navigation, data services, design tokens, Bottom Sheet implementation and current role screens. The already-passing fixed chat composer is protected from unnecessary edits.

## Inspection evidence before implementation

- #303 is merged as `ad6b29dea2dcd9da6970e93d29948987d0ab4b91`; main points to the same SHA and automatic Cloudflare deployment succeeded.
- Production bundle parity check passed: `/assets/index-BCB4RZGI.js` returned HTTP 200 and the deployed SHA-256 matched the built asset.
- Authenticated production role matrix passed 64 routes at 390x844 and 1440x1000 for student, teacher and admin, with no runtime errors.
- Student and teacher chat composer evidence passed at 390 and 1440. At 390, composer y=711..776, nav top=776, panel clearance=30.23px, message region overflow is auto. At 1440, composer is fixed to the viewport bottom with zero bottom clearance.
- Admin-managed prices are live: 8 sessions / 40 USD, 12 / 55 USD, 16 / 70 USD. An authenticated unchanged-value round-trip returned HTTP 204.
- Bottom Sheet matrix passed: full-width mobile sheets, internal scroll, sheet bottom y=774 and bottom-nav top y=776. Crowded flows are rendered as dedicated pages.
- Real lesson evidence passed: teacher attendance/assessment persisted, homework assignment was visible to the student through RLS after reload, and student/teacher/admin lesson views were verified at 390 and 1440.
- Reproduced public-facing defect: production `/login` screenshot and readiness JSON show the “دخول سريع / Quick access” section and three demo-role buttons. Current `LoginPage` condition is gated by `demoMode` and `VITE_ACADEMY_DEMO_ACCESS=true`, but not by development-only mode.
- Reproduced form inconsistency: the student class-postponement form in `StudentPage` is wrapped in `details.form-disclosure`, not the shared Bottom Sheet. Existing admin and teacher forms use the shared presentation policy.
- Live student postponement write test was not run: its CI preflight explicitly reports missing owner-provided `LIVE_DEMO_POSTPONEMENT_SESSION_ID`. Do not guess or mutate a customer session. Preserve a UI/contract test that does not need a production write; live write verification remains owner-secret gated.
- Browser Use could not start because its connected project returned `insufficient_credits`. Use repository CI artifacts and other available checks; do not retry the exhausted service.
- PR #200 remains deferred and must not be touched. The approved public home/landing remains frozen.

## Reference contract

Re-read `docs/ui-ux-reference-nusuk.md` before each UI edit. Nusuk remains the primary layout and interaction reference; preserve Wird identity, Arabic/English localization, semantic tokens, and current icon family. The #303 plan and official Nusuk/Muse source review remain canonical context.

- Nusuk: compact app bar, profile-first identity, restrained outline actions, clear grouping, concise service cards, intentional dark surfaces, and consistent navigation.
- Muse: conversation header, readable chronological message stream, restrained message bubbles, and fixed composer. Do not copy Muse branding or add unsupported attachments/microphone features.
- Forms: shared Bottom Sheet for short forms, full-width on mobile, scroll inside the sheet, ending at least 2px above the persistent bottom nav. Crowded/complex forms remain dedicated pages.

## Work plan

### A. Remove public demo-account exposure

- Make quick-access role entry development/test-only, never rendered in a production build even if `VITE_ACADEMY_DEMO_ACCESS=true` is accidentally present.
- Preserve real email/password authentication and password recovery.
- Preserve the local fixture path needed by development-only visual checks; update tests to distinguish development fixture behavior from production behavior.
- Do not change the approved landing page, public header, pricing display, authentication service, or account roles.

### B. Student postponement form

- Replace only the student's `details.form-disclosure` presentation with the existing shared Bottom Sheet trigger/presentation contract.
- Keep fields, required validation, proposed date/time, reason, loading/success/error states, and `createAcademyPostponementRequest` behavior intact.
- The sheet is closed by default, opens from a single named action, scrolls internally, and remains above the bottom nav. If its measured content is crowded at 390px, use a dedicated page instead of hiding the nav.
- Keep the student's request history visible and preserve role scoping/idempotent RPC semantics.
- Add a focused contract/visual test for open, scroll, close, and nav hit-testing. Keep the live write scenario gated on the explicit owner-provided disposable session ID.

### C. Residual internal screens audit

- Reuse the 64-route live matrix as the baseline. Inspect current route screenshots and the relevant source for student learning/progress, teacher students/evaluations/postponements, admin operations/plans/people/groups/sessions/records/notifications/reports/chats, profile details, and drawer/navigation.
- Change only reproduced hierarchy, responsive, dark-mode, or interaction defects. No speculative restyling of routes that already pass.
- Preserve the one-entry-point rule, real profile-photo-first app bar, closed-by-default drawer, four role-specific bottom destinations, and one canonical route/action owner.
- Keep all dormant functionality in the designed localized “قريبًا” state; no raw errors.

### D. Preserve chat and dynamic packages

- Keep the current student/teacher fixed composer, message persistence, read state, realtime subscription and role authorization. Do not change geometry unless a new failing artifact proves a regression.
- Keep the package catalogue as the only source of truth. Preserve 8/40, 12/55, 16/70 and admin control of names/prices/classes/duration/services/status/order.
- Verify student package consumption reads the same catalogue.

### E. CSS and build integrity

- Do not alter the existing `initialCssGzipBytes: 40600` budget.
- Measure current initial CSS gzip on this branch before CSS edits. Reduce actual CSS output below the measured baseline; do not merely reformat, skip a check, or relax the threshold.
- Keep all existing TypeScript, test, accessibility, role, security, responsive, bundle, and live checks enabled.

## Allowed files

- `apps/web/src/App.tsx` — LoginPage and student postponement presentation only, unless the audit proves another internal defect.
- Existing shared Bottom Sheet component/policy files only as needed; do not create a parallel modal system.
- `apps/web/src/styles/03-forms-and-language.css`, `apps/web/src/styles/04-social-learning-and-bottom-sheets.css`, and narrowly scoped internal CSS files only as needed.
- `apps/web/scripts/` — focused tests and visual evidence for production login gating and student postponement sheet.
- This plan and the resulting evidence report.

## Explicitly out of scope

- Approved public landing/home, its markup/styles/assets/copy and public package cards.
- PR #200 or its branch.
- Supabase schema, migrations, RLS, auth/session identity, and production customer data.
- Owner-managed package values or order.
- Automatic deployment configuration or disabling deployment.
- Any publishing/deployment action by Boss.
- Replacing the existing UI system or adding a parallel component library.

## Validation

1. Preserve this plan before application-code changes.
2. Run targeted login/demo-access, postponement, Bottom Sheet, role-navigation, responsive-geometry, localization/empty-state, chat communication, and admin-pricing contracts.
3. Run full `npm run check` and `npm run build`; all checks must pass without skips or continue-on-error masking.
4. Confirm the production bundle remains under the unchanged 40,600-byte initial CSS gzip budget and is smaller than the measured baseline.
5. Run role and screen evidence at 390 and 1440 for student, teacher and admin; capture the student postponement sheet and verify nav hit testing.
6. Verify the public home source files are absent from the PR diff.
7. Run live production QA on the exact final head; live student-postponement write remains blocked until the owner provides the disposable session ID. Do not claim it passed without that evidence.
8. Merge only after all required checks are green. Let automatic Cloudflare deployment run, then verify deployed commit/bundle and repeat live checks at 390 and 1440.

## Acceptance criteria

- One branch and one PR from this plan through merge/closure.
- No changes to the approved home/landing or PR #200.
- No demo quick-access accounts on production `/login`; development fixtures remain test-only.
- Student postponement form follows the shared Bottom Sheet contract and preserves the real request flow.
- Student, teacher and admin internal screens remain consistent with Nusuk-derived Wird patterns.
- Muse-style chat retains fixed composer and working role-scoped messages.
- Admin-managed prices remain dynamic at 8/40, 12/55, 16/70.
- Dormant features show “قريبًا”.
- CSS gzip output is reduced while the 40,600-byte budget stays unchanged.
- Exact-head checks green, successful automatic deployment, and live 390/1440 evidence.

## Known owner-only dependency

A real production postponement create/review test requires `LIVE_DEMO_POSTPONEMENT_SESSION_ID` pointing to an explicitly disposable, future planned session owned by the designated demo account. No production session will be guessed, created, or mutated to bypass this requirement.


## Inspection correction before implementation

The student postponement disclosure is already covered by the shared presentation policy in `main.tsx`: it counts four form controls and tags it as `data-os223-presentation="sheet"`. The shared Bottom Sheet stylesheet then supplies the fixed bottom anchor, internal scrolling, and 2px navigation clearance. This is not a reproduced defect; do not replace or duplicate it. The existing live role Bottom Sheet matrix remains the source of geometry evidence. The next batch will preserve this path and only add a focused student-postponement sheet assertion if the current matrix does not already cover it.

The only confirmed public-facing defect in this inspection is production exposure of the quick-access account section. The implementation change will gate this fixture UI behind `import.meta.env.DEV` in addition to the existing demo flag. No production auth flow or public home source will change.


## Follow-up inspection and verified regression

The first complete CI pass exposed a real Mushaf canvas lifecycle defect in the student and teacher lesson visual journey: the reader is mounted while its Bottom Sheet is closed, so the initial canvas draw can run against a zero-sized stage. The open transition was relying only on ResizeObserver to repaint. Added an explicit animation-frame redraw when the sheet becomes visible and the verified page is loaded. This preserves the existing Quran.ws assets, page/word validation, and all accessibility/role checks; it does not bypass or weaken the actual-page rendering assertion. The full build and live QA must rerun on this new exact head.

## Quran engine development-server root cause

The follow-up diagnostics isolated the root cause: the dev fixture's canvas stage was visible, but the component reported “Mushaf engine is currently unavailable.” The pinned package exports wasmUrl relative to its own web/index.mjs; Vite's dependency prebundle moved that module without preserving the sibling qvp_ffi.wasm path in the dev server. The Vite dev config now excludes @quran.ws/engine from dependency prebundling so the wrapper and its sibling WASM resolve together. This changes dev-server resolution only, not the production bundle or the CSS budget. The full browser test still requires actual page ink and word hitpoints.
