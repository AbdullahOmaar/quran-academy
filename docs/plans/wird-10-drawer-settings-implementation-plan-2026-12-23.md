# WIRD-10 — Drawer / Settings implementation plan (2026-12-23)

## Baseline and constraints

- Base: `main` at `74c19237e805841523756bf7101efa49f16a1063` (post-#360; owner-confirmed live deployment).
- Scope: requirement-map item #10 only — complete role-consistent Drawer / Settings behavior and durable evidence.
- Current map remains **17 proven / 9 partial / 3 blocked**. Item #10 remains partial until this PR's tests and live evidence pass.
- `Nusuk parity = not_signed_off` until the owner signs off the raw 390px reference.
- No production writes/deletes, no Supabase schema/RLS/migration/env/secrets changes, no pricing/package changes, no account/media uploads, and no reminder scheduling or permission prompts during tests.
- One working branch and one PR. No direct main writes.

## Inspection findings (read-only)

- Existing app shell and profile drawer are in `apps/web/src/App.tsx`; the drawer is already opened from `.top-avatar-button` and closed by Escape/navigation.
- Existing preferences are rendered in the shared drawer: theme toggle writes `ward-theme-v1` to localStorage; reminders invoke `toggleReminders` and can request notification permission/schedule reminders. The latter must not be clicked in production-account journeys.
- Existing language control is the portal-based `LanguagePicker`; language direction is handled centrally by `apps/web/src/i18n.ts` / `useAcademyLanguage`.
- Existing styles are in `apps/web/src/styles/02-role-overviews-and-shell.css` and the bottom-sheet styles in `apps/web/src/styles/04-social-learning-and-bottom-sheets.css`.
- Existing role journey script `apps/web/scripts/live-role-screen-matrix.mjs` captures drawer geometry but does not prove settings interaction/cancel/restore. The admin drawer screenshot has a different control set in prior evidence, so parity must be asserted from the actual rendered DOM, not assumed.
- Existing settings state is persisted locally, so the test must isolate storage and restore the original values; no production account state should be mutated.

## Plan before code

1. Extend the existing Playwright role matrix rather than introducing a parallel shell or rebuilding the drawer.
2. Cover student, teacher, and admin; Arabic/English; light/dark; 390px and 1440px. At 390px, run all 12 role×locale×theme combinations; at 1440px, run the same combinations unless the authenticated evidence budget forces a documented partial. Verify drawer starts closed, opens only from avatar, stays within viewport, and returns to the prior route when closed.
3. Exercise reversible settings using an isolated browser context and controlled localStorage. Change theme locally, verify the UI state, cancel/restore, and assert the original storage value is unchanged after cleanup. Do not invoke reminders where that could request permission, enqueue a reminder, or cause a domain write; verify its disabled/available/coming-soon presentation and role availability without activation.
4. If inspection confirms a missing or misleading admin preference state, make the smallest change in the existing drawer and reuse the existing translation dictionary. Any unavailable preference must render a designed “Coming soon / قريبًا” state, never a raw exception or dead control.
5. Add deterministic contract tests for role parity, closed-by-default behavior, reversible local theme preview, reminder safety, and 390/1440 responsive geometry. Preserve bottom navigation visibility and existing Bottom Sheet behavior.
6. Capture persistent 390px screenshots and JSON provenance for every role×locale×theme state; capture 1440px desktop evidence. Clearly label authenticated live versus local preview/fixture. Do not treat fixtures as production proof.

## Files in scope (subject to findings)

- `apps/web/src/App.tsx` — existing drawer only, if a real behavior defect is confirmed.
- `apps/web/src/i18n.ts` — shared translations only if new copy is required.
- `apps/web/src/styles/02-role-overviews-and-shell.css` — drawer/settings presentation only if needed.
- `apps/web/scripts/live-role-screen-matrix.mjs` — add safe, reversible settings verification and matrix capture.
- `apps/web/scripts/*wird-10*drawer*settings*.mjs` — focused contract test if useful.
- `docs/evidence/2026-12-23/*wird-10*` — permanent screenshots, JSON, and provenance report.
- Update `docs/evidence/owner-visual-delivery-and-29-map-2026-12-23.md` only after evidence is actually produced.

## Validation and acceptance

- `npm run check`, `npm run build`, focused contract tests, and the full required CI workflow on the exact PR head.
- 390px: 3 roles × 2 locales × 2 themes (12 states).
- 1440px: 3 roles × 2 locales × 2 themes (12 states), with no clipped drawer or horizontal overflow.
- In each state: drawer closed on entry; avatar opens; close/Escape restores the previous screen; no drawer opens from another topbar control.
- Reversible theme preview: verify state change in isolated browser context, cancel/restore, and prove storage equals the original baseline. No production writes.
- Reminders: no permission request, scheduling, enqueue, or production action. If safe interaction cannot be isolated, explicitly classify it as not exercised and keep item #10 partial.
- Keep bottom navigation visible above/alongside overlays; forms remain bottom sheets from the bottom, with a full page only if content is genuinely too dense.
- No raw errors. Unavailable capabilities have an intentional “قريبًا / Coming soon” state.
- Merge only after required checks pass on the exact head; then verify deployment, live commit/bundle, home/login, and authenticated role matrix where credentials are available.

## Implementation update (after read-only source inspection)

- Confirmed the theme and reminder controls are shared in the existing role shell; no production UI rewrite is justified. Item #10's missing proof is the settings interaction/role matrix, not a separate admin settings component.
- Extended `live-role-screen-matrix.mjs` to exercise 3 roles × 2 locales × 2 themes at both 390px and 1440px. It verifies drawer closed-on-entry, avatar-only opening, drawer bounds, theme preview and restoration, reminder control visibility without activation, Escape close, and unchanged route.
- Screenshots and JSON are emitted as `drawer-settings-<role>-<locale>-<theme>-<viewport>` under the existing `artifacts/live-role-screen-matrix` output.
- Added a regression contract to the existing owner UI/UX test suite.
- Added this branch to the read-only UI/UX path in the live verification workflow. This is intentional: the workflow must not enable its production-write branch even if the owner write secret is enabled.
- No `App.tsx`, Supabase, schema, RLS, migration, pricing, environment, or secret changes are planned unless subsequent evidence reveals a real product defect.
- Evidence remains pending until the workflow executes on the exact PR head. Reminder activation is explicitly not tested; the control is inspected without permission prompts or scheduling.


## Post-deploy verification — 2026-12-25

Exact production source: `4b085e7e854a583e7476b33259ab602f99b1c827`.

- Run `51802546737` completed SUCCESS on the exact deployed SHA; artifact `17855700800` was downloaded and inspected.
- `live-role-screen-matrix/summary.json`: `status=passed`, authenticated role coverage for student/teacher/admin at 390×844 and 1440×1000, 94 total evidence entries, `runtimeErrors=[]`.
- Six `drawer-settings-<role>-<viewport>-summary.json` files each contain four states (Arabic/English × light/dark), for **24 actual screenshots and 24 per-screen JSON records**. Each state records drawer closed on entry, avatar-open, reversible theme preview restored to its baseline localStorage value, reminder visible but not activated, Escape and explicit close paths, and unchanged route. The admin role is included in both viewports. PNG dimensions were independently checked: 390×844 or 1440×1000.
- No reminder permission prompt, reminder scheduling, file selection, upload or profile mutation. Theme preview is local browser state only; no production data mutation.
- Therefore item **#10 is PROVEN** and may be promoted in the canonical 29-item map.
- WIRD-14 route audit also passed six authenticated routes with zero writes/deletes, and all three 390px learning routes reached the real document end with final content above the fixed navigation. It remains PARTIAL because the full natural backend loading/empty/error matrix is not proven.
- WIRD-17 remains BLOCKED-OWNER pending a real assigned session. WIRD-28 remains PARTIAL because its error/empty captures use client-side read-only fault injection.
- P-3A-12 UI artifact `17855458473` is explicitly `passed_fixture` from `http://127.0.0.1:4173`; live persistence step was fail-closed as BLOCKED-OWNER due missing write opt-in and session ID. No production write was attempted.
