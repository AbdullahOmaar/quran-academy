# WIRD-093..097 — G7 localization and empty-state acceptance

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base main SHA: `1209a69f9914508f100e4fed85b2ce5477539014`
Execution branch: `feat/wird-093-097-g7-localization-empty-states-390`
PR #200: strictly excluded and untouched.
Predecessor: WIRD-088..092 merged as `1209a69f9914508f100e4fed85b2ce5477539014`.

## Why this batch exists

The canonical G7 acceptance document (`docs/g7-i18n-empty-state-acceptance.md`) requires more than locale-key parity and an English-route Arabic-string allowlist. The current 390px matrix captures both languages and themes across 31 role routes, but its content audit only rejects unclassified Arabic strings on English pages. It does not equivalently audit accidental English UI strings on Arabic pages, nor does it explicitly prove that the selected language survives a full reload on each role shell. The G7 acceptance also calls for consistent empty/loading/error states and role-route evidence.

This is a verification-led batch: add missing acceptance coverage, fix only reproducible localization or state defects, and preserve the existing UI. No redesign or speculative copy replacement.

## WIRD-093 — bidirectional visible-copy classification

- Extend the existing 390px localization matrix to collect visible Latin-script text nodes on Arabic role routes, with the same visibility exclusions used by the Arabic-on-English audit.
- Introduce a reviewed allowlist for legitimate exceptions only: product/brand names, approved technical acronyms, URLs/identifiers, and user-entered/sample content. Do not allowlist static interface copy merely to silence a failure.
- Fail the matrix on any unclassified English UI fragment in Arabic mode; preserve Quranic text, names, and user-authored content without translating them.

## WIRD-094 — locale persistence across role navigation and reload

- Add deterministic Playwright coverage for student, teacher, and admin at 390px.
- Switch Arabic → English and English → Arabic, navigate to another role route/tab, reload, and assert `html[lang]`, `dir`, `body.dir`, visible page title, and key navigation labels remain consistent.
- Verify LTR treatment remains intentional for URLs, identifiers, times, and numeric values; do not force RTL onto those values.
- Do not use authenticated production accounts or alter real user preferences; use the existing local demo fixture only.

## WIRD-095 — role empty-state consistency

- Audit the current student, teacher, and admin empty states in the canonical app source and route matrix.
- Add fixture-only browser assertions for representative empty surfaces: classes/calendar, student learning/reviews, teacher roster/assessments, admin groups/sessions/requests/records/notifications/reports/payments/certificates/chats.
- Verify each empty state has a localized title and useful explanation, and only exposes a next action when the current role is authorized to take it.
- Do not fabricate financial, learning, or customer records in the hosted database.

## WIRD-096 — safe loading/error/unreleased states

- Verify loading and recoverable-error states remain localized and user-safe; raw backend exception text must not be rendered.
- Verify retry controls are present only where retry is supported and that disabled/unreleased capabilities use the existing designed “قريبًا / Coming soon” state.
- Preserve admin-managed dynamic plan values; no prices or packages are activated or hardcoded.
- Fix only reproduced defects and add a regression assertion for each fix.

## WIRD-097 — 390px evidence and release closeout

- Extend the existing role matrix/artifact rather than creating a parallel visual system.
- Capture Arabic/English × light/dark states at 390px for the affected student/teacher/admin routes, including representative empty states and open Bottom Sheets.
- Assert no horizontal overflow, no forms open by default, internal sheet scrolling, and a visible/hit-testable persistent bottom navigation.
- Crowded forms remain dedicated pages. Compact forms remain Bottom Sheets rising from below the persistent navigation.
- Record exact-head CI, artifacts, merge SHA, automatic Pages deployment, bundle parity, and post-deploy live 390px proof separately.

## Pre-implementation inspection

- `docs/g7-i18n-empty-state-acceptance.md`
- `apps/web/scripts/localization-matrix.mjs`
- `apps/web/scripts/localization-visible-arabic-allowlist.json`
- `apps/web/scripts/i18n-key-parity.mjs` and its tests
- `apps/web/scripts/accessibility-axe-390.mjs`
- `apps/web/scripts/bottom-sheet-contract.test.mjs` and `bottom-sheet-visual.mjs`
- `apps/web/scripts/truth-first-screen-contract.test.mjs`
- `apps/web/src/App.tsx`, `apps/web/src/i18n.ts`, and the existing design/state styles
- Current WIRD-088..092 evidence and post-deploy workflow artifacts.

## Planned files (only as required by observed findings)

- `apps/web/scripts/localization-matrix.mjs`
- `apps/web/scripts/localization-visible-english-allowlist.json` (new reviewed exceptions file)
- `apps/web/scripts/empty-state-acceptance-390.mjs` (new only if existing matrix cannot express the needed assertions)
- `apps/web/scripts/wird-093-097-localization-empty-state-contract.test.mjs`
- `apps/web/package.json`
- `.github/workflows/typescript-build.yml` only if existing workflow wiring cannot run the new checks
- `apps/web/src/App.tsx`, `apps/web/src/i18n.ts`, or styles only for a defect reproduced by the new tests
- `docs/os-remaining-groups-audit.md`
- `docs/evidence/wird-093-097-2026-12-17.md`

## Validation and release gates

1. Commit this plan before any implementation change.
2. Run the narrow localization, locale-persistence, empty-state and copy-safety tests.
3. Run `npm run check` and `npm run build` from `apps/web`.
4. Run the complete exact-head PR workflow: Build, Validate, GitGuardian, role journey, accessibility, localization matrix, and Bottom Sheet checks. No skipped check counts as passed.
5. Review the 390px screenshots/artifacts for student, teacher and admin in both languages and themes.
6. Squash-merge only after every required check is green on the final exact head.
7. Verify automatic Cloudflare Pages deployment against the merge SHA, then verify live bundle path/SHA parity and the public live site at 390px. Do not manually deploy or disable automation.

## Fixed constraints and owner blockers

- Nusuk remains the UI/UX reference; reuse the existing component system and Wird identity.
- Compact forms are Bottom Sheets with internal scrolling and persistent bottom navigation visible/hit-testable; crowded forms remain dedicated pages.
- Dynamic admin-managed prices/packages stay dynamic. No price or package activation.
- Unreleased features retain designed “قريبًا / Coming soon” states, never raw errors.
- PR #200 and its branch are not inspected, edited, merged, closed, or otherwise touched.
- No public web/search, Browser Use, or TinyFish.
- No hosted Supabase migrations, SQL writes, auth/account mutations, secret changes, or production data writes are in scope.
- If a narrowly scoped Supabase read-only card for project `xcgyepborwglivrmyyto` appears, choose **Allow once** only; otherwise this batch does not need Supabase access.
- `LIVE_DEMO_STUDENT_EMAIL/PASSWORD`, `LIVE_DEMO_TEACHER_EMAIL/PASSWORD`, and `LIVE_DEMO_ADMIN_EMAIL/PASSWORD` remain BLOCKED-OWNER for authenticated production role verification.
- `OS207_WORKER_SECRET` remains BLOCKED-OWNER for live worker HTTP/retry/lease proof.
- WIRD-048/051 decisions, WIRD-061 payment policy/provider, WIRD-062 certificate authority/legal text, WIRD-071 monitoring provider/retention/cost, and activation of plan prices/packages remain BLOCKED-OWNER. These do not block this G7 acceptance batch.
- Preserve automatic Cloudflare Pages deployment.
- One execution branch and one PR for this batch; no second writer/branch before merge and closure.
