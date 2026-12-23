# جرد سكربتات إثبات اللغة — 2026-12-23

- Repository: `AbdullahOmaar/quran-academy`
- Base `main` SHA inspected: `922561beed3bdeea199345c09ee8b522b52e58ba`
- Scope: inventory and evidence classification only. No application/UI/i18n/DB/environment behavior changes.
- Canonical acceptance: `docs/g7-i18n-empty-state-acceptance.md`
- Existing implementation plan: `docs/plans/wird-093-097-g7-localization-empty-states-plan-2026-12-17.md`

## 1. Executive finding

Wird already has a layered language-verification system. It is not a single test:

1. typed dictionary key parity;
2. source-level locale/direction and English-copy contracts;
3. browser-visible bidirectional text classification;
4. role/route × Arabic/English × light/dark 390px Playwright screenshots;
5. public live homepage/login language and deployment verification;
6. separate authenticated live-role verification, which remains owner-gated until the six `LIVE_DEMO_*` credentials are configured.

These evidence classes are deliberately not interchangeable. A source contract is not a browser run; a local demo fixture is not an authenticated production role; a successful build is not proof of deployment; and a public homepage check is not proof of all authenticated role routes.

## 2. Script inventory

| File | Responsibility | Invoked by | Evidence class / limitation |
|---|---|---|---|
| `apps/web/scripts/i18n-key-parity.mjs` | Parses the typed `TranslationKey` union and the Arabic/English dictionaries; rejects missing, extra, or duplicate keys. | `npm run check` | Source-level dictionary parity; does not prove visible copy or runtime locale switching. |
| `apps/web/scripts/i18n-key-parity.test.mjs` | Positive/negative parity tests, plus test-only pseudo-locale generation without a production language option. | `npm run check` | Unit/contract evidence; pseudo locale is test-only. |
| `apps/web/scripts/language-direction.test.mjs` | Checks language preference restore/persistence, document/body `lang` and `dir`, explicit picker choices, RTL/LTR shell/drawer rules, calendar formatting, and translated empty-state contracts. | `npm run check` | Source contract; not a browser screenshot or authenticated live proof. |
| `apps/web/scripts/g1-english-copy.test.mjs` | Curated Arabic/English pairs for key calendar, journal, teacher, admin, validation, notification, report and accessibility copy. | `npm run check` | Curated source assertions; it is not a complete visible-text crawl. |
| `apps/web/scripts/localization-matrix.mjs` | Playwright scan of student (10 routes), teacher (8), admin (13): 31 role routes at 390×844, Arabic/English, light/dark. Checks root/body locale state, shell geometry, overflow, forms closed by default, bidirectional visible text, empty-state semantics, raw errors, Coming soon copy, and persisted locale after route navigation + full reload. | Explicit `Capture 390px Arabic/English and light/dark matrix across role routes` step in `.github/workflows/typescript-build.yml`. | Local Vite preview with isolated demo fixtures. It does not authenticate against production Supabase. |
| `apps/web/scripts/localization-visible-arabic-allowlist.json` | Reviewed classifications for legitimate Arabic visible data on English routes (Qur’anic references, names, fixture/user text, numeric symbol and exact scoped Wird wordmark). | Loaded by `localization-matrix.mjs`. | 121 exact strings, 14 categories. Entries are exceptions, not translation substitutes. |
| `apps/web/scripts/localization-visible-english-allowlist.json` | Reviewed English exceptions on Arabic routes. | Loaded by `localization-matrix.mjs`. | 3 exact brand-name entries (Google Meet, Supabase, Zoom); ordinary static interface copy must be translated. |
| `apps/web/scripts/wird-093-097-localization-empty-state-contract.test.mjs` | Protects the bidirectional scanners, allowlist boundaries, locale persistence after navigation/reload, named/translated empty states, raw-error rejection, designed Coming soon states, and 390px matrix assertions. | `npm run check` | Contract coverage for the browser script and source; does not replace running the matrix. |
| `apps/web/scripts/live-home-390.mjs` | Public live homepage/login 390px check, Arabic/English switch, page geometry and deployed bundle/commit marker; can additionally inspect public plans and the admin Bottom Sheet when explicitly enabled. | `typescript-build.yml` post-deploy steps on main and PR preview where applicable. | Public pages only. It does not establish authenticated student/teacher/admin access. |
| `apps/web/scripts/live-role-screen-matrix.mjs` | Production role screenshots at 390 and 1440; uses Supabase Auth if all six role email/password secrets exist. Otherwise takes the demo-only branch and prints `BLOCKED-OWNER`. | Live verification workflow(s), when their conditions/credentials permit. | Authenticated proof only when it reports `authenticated_supabase`; demo-only output must remain fixture evidence. |
| `apps/web/scripts/live-g3-desktop-english.mjs` | English desktop role/drawer geometry at 1440px. | `typescript-build.yml`. | Local fixture desktop evidence; current language matrix itself remains 390px. |
| `apps/web/scripts/teacher-calendar-metadata.mjs` | Arabic/English teacher calendar fallback labels and malformed/missing metadata at 390px. | `typescript-build.yml`. | Local fixture route evidence; not an all-role language matrix. |
| `apps/web/scripts/accessibility-axe-390.mjs` | Accessibility/contrast audit for role screens and drawer states at 390px; complements language checks. | `typescript-build.yml`. | Accessibility evidence, not a translation completeness test. |

## 3. CI wiring

### `apps/web/package.json` — `check`

The check chain includes, among other regression contracts:

- `node --test scripts/language-direction.test.mjs`
- `node --test scripts/g1-english-copy.test.mjs`
- `node scripts/i18n-key-parity.mjs`
- `node --test scripts/i18n-key-parity.test.mjs`
- `node --test scripts/wird-093-097-localization-empty-state-contract.test.mjs`

Important distinction: `npm run check` runs the source/contract checks; it does not itself execute the full Playwright localization matrix.

### `.github/workflows/typescript-build.yml`

The workflow builds the app, runs `npm run check`, starts a local preview, runs the role journeys and then explicitly executes:

- `node scripts/localization-matrix.mjs`
- `node scripts/g3-desktop-english.mjs`
- `node scripts/live-g3-desktop-english.mjs`
- `node scripts/teacher-calendar-metadata.mjs`

The `responsive-profile-visual-proof` artifact upload includes `apps/web/artifacts/localization-matrix/`, including `localization-audit.json` and screenshots.

## 4. Exact post-merge evidence inspected

- Main SHA: `922561beed3bdeea199345c09ee8b522b52e58ba`.
- Post-merge build run: [51258882241](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51258882241).
- Run conclusion: `SUCCESS`; 42 steps succeeded, zero failed, zero skipped.
- Artifact: [responsive-profile-visual-proof — 17631124568](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51258882241/artifacts/17631124568).
- The downloaded artifact contains `localization-matrix/localization-audit.json` with origin `http://127.0.0.1:4173`, viewport 390, 130 audit results, and an empty `runtimeErrors` array.
- Audit results: 124 role-route/language/theme combinations (31 × 2 × 2) plus six locale reload checks (three roles × two languages).
- The six reload records show the expected `html lang`, `dir`, `body dir`, stored locale and visible calendar heading for Arabic and English across all three roles.
- The audit includes 40 visible empty-state records and 12 Coming soon records; no horizontal document overflow was recorded.
- The matrix classified visible Arabic text on English routes and visible English text on Arabic routes. The recorded exception sets are 121 Arabic strings and three English brand names; the matrix completed without an unclassified-string failure.
- The artifact's localization screenshots and audit are local-preview/demo-fixture evidence. The separate workflow step `Capture deployed live homepage at 390px in Arabic and English` is public live evidence, not authenticated role evidence.

## 5. Gaps and owner gates — keep explicit

1. **Authenticated live roles:** the three roles require six owner-managed values: `LIVE_DEMO_STUDENT_EMAIL/PASSWORD`, `LIVE_DEMO_TEACHER_EMAIL/PASSWORD`, and `LIVE_DEMO_ADMIN_EMAIL/PASSWORD`. Without them, role matrix output is demo-only and must say `BLOCKED-OWNER`. Do not request credentials in chat or expose them in logs.
2. **390px versus desktop:** the main localization matrix is 390px. The separate desktop script currently checks English role/drawer behavior at 1440px; it is not a complete Arabic+English × light+dark desktop matrix.
3. **Public versus authenticated:** public home/login language switching and deployed bundle parity do not prove authenticated role route localization or Supabase-backed content.
4. **Allowlist governance:** never add a string to either allowlist merely to silence a failure. Verify whether it is user-authored/Qur’anic/identity/approved brand data; static UI copy must be translated.
5. **Data safety:** no production user preferences, Supabase records, secrets, migrations, or Cloudflare environment values are to be written/changed for this inventory.

## 6. Historical branch inventory

The repository has four old language-named branches. They are not current active PRs and are substantially behind/diverged from the inspected main. They are recorded here only; do not delete, merge, cherry-pick, or reopen them without a separate evidence-based decision.

| Branch | Relation to current main | Diff summary | Handling |
|---|---|---|---|
| `fix/cartoon-avatars-language-dir` | 0 ahead / 910 behind | No files differ from current main. | Historical; no action. |
| `fix/g1e-app-wide-language-foundation` | 43 ahead / 795 behind | 7 changed paths including App, i18n, styles and old language tests. | Diverged; do not cherry-pick wholesale. |
| `fix/teacher-page-language-subscription` | 1 ahead / 560 behind | One App.tsx change. | Diverged; inspect separately only if a concrete regression is found. |
| `fix/wird-063-067-live-language-switch-2026-12-17` | 2 ahead / 419 behind | Six changed paths including localization matrix, learning components and a plan. | Diverged; do not reuse without diff-level reconciliation. |

At inventory time the only open PR found was owner-deferred #200. It was not opened, edited, or otherwise touched.

## 7. Scope and acceptance of this inventory batch

- Documentation-only addition; no app/UI/i18n/stylesheet/package/workflow/runtime changes.
- Preserve Arabic RTL and English LTR behavior, existing Nusuk-derived shell, dark mode, and current Bottom Sheet behavior.
- Preserve admin-managed dynamic plans/prices. No hardcoded price/package edits.
- No raw backend/runtime errors for sleeping features; retain the designed localized Coming soon state.
- No production writes, Supabase migrations, auth/account changes, secrets changes, or Cloudflare environment changes.
- Keep the 29-item map at 16 proven / 10 partial / 3 blocked; this inventory does not promote any item.
- Keep Nusuk parity `not_signed_off`; this document is not an owner approval and does not authorize UI changes.
- PR #200 remains untouched.

## 8. Required validation for this documentation PR

1. Confirm the diff contains only this new inventory document.
2. Run exact-head GitGuardian, validation and TypeScript build/CI.
3. Inspect the exact-head artifact and ensure the localization matrix is still executed and uploaded.
4. Merge only after required checks complete successfully on the exact head; record skipped checks separately.
5. Verify automatic Pages deployment, exact `main` SHA/version marker, public homepage and login read-only. Do not claim authenticated role verification from local fixtures.

