# Evidence appendix — post-#464 public Home and WIRD-14
Date: 2026-12-29
PR: #465 — `https://github.com/AbdullahOmaar/quran-academy/pull/465`
Reviewed candidate head for this evidence capture: `a570fe3610c2f5400ca7ba4158daf951953308e1`
Base/main SHA: `76e903124087d0e59ddb7ba922441fbaf574a640`
Prior #464 reviewed candidate SHA: `12e826b73dcb8aedad55d9880237da2570229e46`
Prior #464 merge SHA: `76e903124087d0e59ddb7ba922441fbaf574a640`

## Production deployment identity

GitHub Actions live production QA run `52407353550`, job `162111301668`, terminal conclusion SUCCESS.
The production readiness probe read `https://wirdacademy.pages.dev/version.json` and matched:
- expected SHA: `76e903124087d0e59ddb7ba922441fbaf574a640`
- deployed SHA: `76e903124087d0e59ddb7ba922441fbaf574a640`
- bundle: `/assets/index-DvD1jqkV.js` (HTTP 200)

The exact deployed bundle was used for production Home/Login read-only captures:
- Home and Login at 390px and 1440px; document/body widths matched viewport.
- Approved public hero remained `رحلتك مع القرآن تبدأ بوِرد` at 390px and 1440px.
- No raw backend error; no public mascot.
- Three quick-access role buttons were observed at 390px and 1440px in visibility-only mode; none clicked.
- Authentication: none. Production writes: 0. Deletes: 0. Supabase mutations: 0. Runtime errors: 0.

## Live public pricing determinism

The `public_plans_cache` workflow step ran the existing Playwright script against the deployed production origin, pinned to the exact base SHA above. It was not a candidate-preview-only test.

- Origin: `https://wirdacademy.pages.dev`
- `version.json.sha`: exact match to `76e903124087d0e59ddb7ba922441fbaf574a640`.
- Viewports: 375px, 390px, 1440px.
- Three repeated Home reloads per viewport; the catalogue fingerprint remained identical across all nine loads.
- The same three admin-managed cards remained visible: 8 sessions / 40 USD, 12 / 55 USD (featured), 16 / 70 USD.
- Each repeated load was seeded in browser-localStorage with stale USD prices [80, 150, 240] and SAR prices [25, 45, 80]. The live catalogue remained sourced from the current public RPC; none of those stale amounts rendered.
- RPC failure was exercised via browser-local route interception at 375px, 390px and 1440px. Every case rendered zero plan cards and the designed `الباقات قيد التحديث` state with a retry action; no stale monetary amount or raw backend message appeared.
- Empty catalogue response was exercised via browser-local route interception at 390px. It rendered zero plan cards and the same designed unavailable state with retry action.
- Transport summary: 20 public-plan RPC requests, 10 intentionally blocked in the browser, 1 seeded live read-only response replay, 1 empty response.
- Page errors: 0. Production writes: 0. Deletes: 0. Mutations: 0.

Important boundary: RPC failure and empty-source cases were simulated only in the isolated Playwright browser by intercepting that browser's RPC response. They prove the deployed UI's fail-closed rendering; they do not claim that the production Supabase service itself failed or returned an empty catalogue. The stale fixture was localStorage-only and never written to production.

## Exact-head CI evidence for candidate head `a570fe3610c2f5400ca7ba4158daf951953308e1`

- PR body change-claim guard run `52407353600`: SUCCESS.
- TypeScript build PR run `52407353532`: SUCCESS; `npm run build`, `npm run check`, preview build and local visual journey suite completed successfully.
- TypeScript build push run `52407348081`: SUCCESS.
- Live production role/Mushaf workflow run `52407353550`: SUCCESS; production readiness, candidate preview, live public pricing/cache proof and evidence evaluator all terminal-success.
- OS-213..215 Live Mushaf run `52407353589`: SUCCESS.
- Earlier diagnostic run `52407084017` failed only because the branch namespace `audit/*` was not yet in the preview allowlist; after adding the restricted read-only namespace, eligibility passed. This was a workflow preflight issue, not a product defect.
- An earlier validate run failed because the PR body omitted the required change-claim marker. The exact executable marker was added; subsequent PR body guard run `52407353600` passed. No failed run is represented as a pass.

## WIRD-14 disposition

WIRD-14 is the earliest candidate after owner-bound #06/#07/#11 that could be inspected without requiring a new owner-supplied visual asset or safe non-production target. It remains PARTIAL.

The current live workflow ran public Home readiness only. The authenticated natural WIRD-14/WIRD-28 state audit was not required/enabled for this UI/UX-only PR; the workflow outcome reports `natural_live_state_audit: not_required`. No authenticated production role session was opened. The local candidate fixture matrix for WIRD-14 completed in the TypeScript build, but it is not natural production evidence and cannot close the item.

The missing acceptance evidence remains a naturally occurring backend error state observed on the approved authenticated read-only production path, alongside the full student/teacher/admin × 390/1440 matrix. No backend error was injected or fabricated for this item; no LIVE_DEMO_* credentials were used.

**Disposition: PARTIAL — not promoted.** Evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED.

## Limits / unchanged owner boundaries

- No production writes, deletes, cleanup, admin pricing edits, schema/RLS changes or account/session changes.
- No production authentication and no LIVE_DEMO_* credentials.
- No synthetic WIRD-14 learning backend error.
- No evidence-map promotion.
- Nusuk remains `parityStatus=not_signed_off`; no authenticated 390px side-by-side + Boss review + owner sign-off.
- #06/#07/#11 remain owner-bound; no owner assets/tokens/non-production target supplied in this batch.
- #200 remains deferred and untouched.
- No public landing redesign, no public mascot, no product UI/CSS changes and no Bottom Sheet changes.
- No Facebook/publishing.
