# Post-#478 live public verification and partial-item gate

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Production/main SHA: `4751757d03ae9739816d982f807e4a28c086adcd`
Merged PR: [#478](https://github.com/AbdullahOmaar/quran-academy/pull/478)
Branch: `docs/post478-live-readonly-partial-gate-2026-12-29`

## 1. Merge and deployment

- PR #478 merged at 2026-12-29 08:40 Cairo (GitHub `merged_at=2026-12-29T06:40:08Z`).
- Exact merged head: `3128a10e` (full PR head verified by Boss in the independent exact-head review); squash merge/main SHA: `4751757d03ae9739816d982f807e4a28c086adcd`.
- PR diff: 3 files, +72 / -2.
- Cloudflare Pages deployment run [52466230105](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52466230105): SUCCESS.
- Public read-only verification run [52466262510](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52466262510): SUCCESS; job `live-filled-demo` completed all listed steps successfully.

## 2. Direct production observation

Source: job logs and artifact `live-public-readiness-390-1440` (ID `18120439859`, ZIP SHA-256 `de83fbcfba2675da9f6255f0966b7f26aa140896b5e78c75ff166bcb7df86880`).

- Origin: `https://wirdacademy.pages.dev`.
- `version.json`: version `2.0.0`; `expectedSha=deployedSha=4751757d03ae9739816d982f807e4a28c086adcd`.
- Deployed bundle: `/assets/index-D--jf9YD.js`, HTTP 200.
- Home and `/login` were directly captured at 390px and 1440px (four route/viewport captures). For every capture, viewport, document and body widths matched 390 or 1440; root language/direction were `ar` / `rtl`.
- Approved Home hero was visible at both widths: `رحلتك مع القرآن تبدأ بوِرد`.
- Three active admin-managed public plans were read at both widths: 8 sessions / 40 USD, 12 sessions / 55 USD, 16 sessions / 70 USD. No price or plan was edited.
- Three quick-access role buttons were visible at both widths; visibility-only, no authentication and no clicks.
- All four public route captures reported `rawBackendError=false`; public Home mascot count was zero.
- `consoleErrors=[]` and `runtimeErrors=[]` were observed. Important limitation: `strictConsoleErrors=false` for this run, so this is not described as a strict-console gate.
- `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`.
- The two POST requests were read-only `public_academy_plans` RPC reads, not database mutations.

Related artifacts from the same run:
- `live-home-390`: ID `18121962504`.
- `live-home-desktop-english`: ID `18121492607`.
- `live-bundle-parity`: ID `18121274390`.
- `live-public-price-freshness-390-1440`: ID `18122386252`.

## 3. Partial-item eligibility audit

### WIRD-14 and WIRD-28

- Current source inspection confirms the previously identified implementation gaps are already addressed: #433 (`b0307ece6139b931989fccd8f27b5cfb1fd6f99a`) preserves learning refresh continuity and reserves the lazy mascot's variant-specific responsive footprint.
- Current `WirdMascotSlot.tsx` uses variant-specific responsive dimensions; its Suspense placeholder is hidden from assistive technology and does not claim the `data-wird-mascot` identity. `wird-14-28-learning-state-closeout.test.mjs` covers the responsive fallback geometry and learning-state contracts.
- The remaining natural live-state audit requires existing owner-managed `LIVE_DEMO_STUDENT`, `LIVE_DEMO_TEACHER`, and `LIVE_DEMO_ADMIN` credentials plus exact deployed SHA/bundle. LIVE_DEMO is excluded from this batch. Local 390px fixture captures, even when successful, are not natural production evidence.
- No new reproducible, owner-independent source defect was found. Keep both items PARTIAL; do not inject a natural backend error or promote from fixtures.

### Other partials

- #06, #07, #11: owner-gated and explicitly excluded.
- WIRD-17: the missing proof is a real owner-assigned upcoming teacher session; do not create or assume one.
- WIRD-18: the missing proof is a designated real postponement request/session and explicit owner production-write approval; do not create, approve, reject, or persist a request.
- #438 and #439: explicitly outside scope.
- Deferred PR #200: remains untouched.

**Eligibility result:** no remaining partial item can be advanced safely under the current exclusions. This is a scope/evidence finding, not a completion claim.

## 4. Unchanged project boundaries

- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- WIRD-14 and WIRD-17 remain PARTIAL; WIRD-28 and WIRD-18 remain PARTIAL.
- Nusuk remains `not_signed_off`.
- No production authentication, writes/deletes, Supabase mutations, migrations, schema/RLS/secrets, account changes, price edits, session creation/reuse, or cleanup was performed.
- Landing page remains unchanged; no public mascot was introduced.
- No form or Bottom Sheet changes were made.

## 5. What this record does not claim

- It does not claim authenticated student/teacher/admin production route proof.
- It does not claim a natural WIRD-14/WIRD-28 backend error was observed.
- It does not claim WIRD-17 assigned-session proof or WIRD-18 persisted postponement proof.
- It does not upgrade any item in the 29-item map.
- It does not convert empty console-error arrays into a strict-console pass.

## 6. Review boundary

This branch intentionally records the completed public read-only verification and why no eligible partial can be safely implemented under the owner's exclusions. It contains no application code or workflow changes. Keep the PR Draft and stop for Boss's independent judgment; no Ready transition, assistant PASS, or self-merge.


## 7. Main build and PR metadata-guard audit

- Post-merge main TypeScript build run [52466229984](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52466229984) completed SUCCESS with 50/50 steps on the exact production/main SHA `4751757d03ae9739816d982f807e4a28c086adcd`. This is CI evidence only; it is not a deployment or authenticated live-route claim.
- The first #479 PR-body guard run [52466974049](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52466974049) failed because the PR body omitted the required `WIRD-PR-CHANGE-CLAIM` marker (`change_claim_marker_missing`). The PR body was corrected to contain exactly one `<!-- WIRD-PR-CHANGE-CLAIM: comments-docs-only -->` marker. The follow-up guard run [52467043871](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52467043871) completed SUCCESS on the then-current head `69d3ddde34a60a9e7d704f18a17adbfd5a7b3e0d`. No code or branch commit was added to address that metadata-only failure.
- The next PR head will receive a fresh exact-head validation set. Historical failed checks on the previous head are not counted as results for that new head.
