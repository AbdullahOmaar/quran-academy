# Post-#482 exact-main live read-only verification

Date: 2026-12-29 (EET)
Repository: AbdullahOmaar/quran-academy
Main / production SHA: 98afdddd60e49a1df618478dbb0f0896dd19db16
Merged PR: #482
Branch: docs/post482-live-readonly-evidence-2026-12-29
Status: evidence-only; no product completion or map promotion is claimed.

## 1. Merge and deployment

- PR #482 was Boss-approved on exact head `fce920fd171c7d8e684a2ec22d77e396e6eb1796` (Boss comment 8179998122), then squash-merged at 10:52 Cairo.
- Merge commit / current main: `98afdddd60e49a1df618478dbb0f0896dd19db16`; GitHub main branch ref was independently re-read and matched.
- PR #482 is closed and merged; its branch was deleted by the owner workflow.
- Automatic Cloudflare Pages deploy run [52485499092](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52485499092): job `deploy`, terminal SUCCESS.
- Post-deploy public read-only verification run [52485531887](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52485531887): job `live-filled-demo`, terminal SUCCESS, checked out exact SHA `98afdddd60e49a1df618478dbb0f0896dd19db16`.

## 2. Exact live version and visual inspection

Source: completed `live-filled-demo` job logs and artifact `live-public-readiness-390-1440` (ID `18128114356`, ZIP SHA-256 `bbc1b72c56ec9116c3b8ee532d27d19ba3d7dbfab89060ab8babd01fae15bf52`).

- Origin: `https://wirdacademy.pages.dev`.
- Readiness summary: `status=passed`; `expectedSha=deployedSha=98afdddd60e49a1df618478dbb0f0896dd19db16`.
- `version.json`: version `2.0.0`, SHA exactly `98afdddd60e49a1df618478dbb0f0896dd19db16`.
- Served bundle: `/assets/index-D--jf9YD.js`, HTTP 200.
- Actual screenshots were opened and visually inspected: Home and `/login` at 390px and 1440px (four files). All captures report document/body width equal to viewport; Arabic root `lang=ar`, `dir=rtl`.
- Approved Home hero is visible: `رحلتك مع القرآن تبدأ بوِرد`. Public Home mascot count is zero.
- Three admin/teacher/student quick-access role buttons are visible at 390px and 1440px. This is visibility-only; no button was clicked, no authentication occurred, and no role was activated.
- Four public route/viewport captures report `rawBackendError=false`.
- Screenshots show the existing public landing page unchanged; this batch makes no UI changes.

Artifact contents:
- `home-390.png`
- `login-390.png`
- `home-1440.png`
- `login-1440.png`
- `summary.json`

## 3. Live admin-managed pricing — read only

The exact-SHA live readiness proof read three canonical plans at both 390px and 1440px:
- 8 sessions / 40 USD.
- 12 sessions / 55 USD (the only featured plan).
- 16 sessions / 70 USD.

All three plans include their descriptions and feature lists. These values came from the live admin-managed catalogue; no plan, price, activation, or commercial setting was edited.

The separate live price-freshness run reports `LIVE ADMIN-MANAGED PRICE FRESHNESS PASS` for the same expected/deployed SHA. It seeded deliberately stale values in browser-local storage and deliberately blocked one browser-local RPC request to verify stale values are not rendered. The local test fixture's induced `net::ERR_FAILED` console entries belong to that deliberate blocked-request test; they are not reported as naturally occurring public-route console errors. Artifact ID `18128942966`, ZIP SHA-256 `b09b3a50486fabbf52900726391968578b230e355754ffadad8fdb3b50f49503`.

## 4. Console, runtime, and mutation boundaries

From the exact readiness summary:
- `consoleErrors=[]`, `runtimeErrors=[]`.
- Important limitation: `strictConsoleErrors=false`; this record does **not** claim strict-console enforcement passed.
- `authentication=none`.
- `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`.
- Two observed POST requests were the read-only `/rest/v1/rpc/public_academy_plans` catalogue RPC calls. They are not production mutations.
- No role button was activated, no account/session was created or changed, and no production write/delete/cleanup was performed.

## 5. Main TypeScript build — separate and still running at evidence capture

- Main TypeScript build run [52485499195](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52485499195) targets exact SHA `98afdddd60e49a1df618478dbb0f0896dd19db16`.
- At the latest inspection for this record, the run remained `in_progress`; the build and type-check steps had completed SUCCESS, but the broader 49-step job was still executing its full student/teacher/admin journey. No terminal build-run SUCCESS is claimed here.
- Deployment SUCCESS and live-readiness SUCCESS are separate evidence; neither substitutes for the pending main TypeScript workflow. The new PR will have its own exact-head required checks, including independent builds.

## 6. Partial-item eligibility and safe fallback

The controlling audited disposition is `docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md`, re-read from the exact current main:
- #06, #07, #11: owner-gated.
- WIRD-14 and WIRD-28: remaining proof requires natural authenticated production state with owner-managed LIVE_DEMO identities; fixtures or public-only routes cannot substitute.
- WIRD-17: requires a real owner-assigned upcoming teacher session; none may be invented or created.
- WIRD-18: requires a designated real postponement request/session and explicit owner production-write approval; no request may be created, approved, rejected, or persisted here.
- #438/#439 remain excluded; #200 remains deferred and untouched.

Eligibility result: no partial item other than excluded WIRD-14/WIRD-17 is safely eligible for measurable product progress under current owner constraints. This is an eligibility finding, not a completion claim. The oldest safe fallback is post-#482 exact-main deployment/live evidence debt; this record closes that evidence gap without changing product behavior.

## 7. Preserved map and product boundaries

- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- WIRD-14 and WIRD-17 remain PARTIAL; WIRD-28 and WIRD-18 remain PARTIAL.
- Nusuk remains `not_signed_off`; it remains the ready-made UI/UX reference, not a from-zero redesign.
- Forms remain Bottom Sheets; crowded flows remain separate pages.
- Pricing remains dynamic from admin-managed records.
- Landing page remains unchanged; no public mascot was introduced.
- #200 remains deferred and untouched.
- No production writes/deletes, authentication/session changes, cleanup, Supabase mutations, migrations, schema/RLS, secrets, account, or repository-setting changes.

## 8. Review boundary

This PR is documentation/evidence-only because no remaining partial item is safely eligible under the current owner exclusions. Keep the PR Draft and stop for Boss's independent exact-head verdict. No Ready transition, assistant-authored PASS, self-merge, or push after the exact-head evidence package.
