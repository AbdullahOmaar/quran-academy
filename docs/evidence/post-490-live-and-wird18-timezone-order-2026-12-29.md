# Post-#490 live verification and WIRD-18 timezone-safe triage ordering

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
PR: [#491](https://github.com/AbdullahOmaar/quran-academy/pull/491)
Base/main/live SHA: `de9ad29cfbc9b574d64eb947cf1fc6a980037b19`
Implementation head tested by CI: `913e4b05b4f5b60d5ab7009217e02989429d430e`

## 1. Post-#490 deployed production verification

Source: [Live public read-only readiness run 52546157353](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52546157353), job `live-filled-demo`, terminal SUCCESS on the exact main SHA `de9ad29cfbc9b574d64eb947cf1fc6a980037b19`.

- Origin: `https://wirdacademy.pages.dev`.
- `version.json`: version `2.0.0`; expected and deployed SHA both equal `de9ad29cfbc9b574d64eb947cf1fc6a980037b19`.
- Live bundle `/assets/index-D--jf9YD.js`: HTTP 200; expected/live path parity and content parity true. Both SHA-256 values: `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`.
- Home and `/login` directly captured at 390px and 1440px. Document/body widths matched the viewport; language/direction `ar/rtl`.
- Home hero: `رحلتك مع القرآن تبدأ بوِرد`.
- Three admin-managed dynamic plans observed at both widths: 8 sessions / 40 USD, 12 / 55 USD, 16 / 70 USD. No plan or price was edited.
- Three quick-access role buttons (admin/teacher/student) visible at both widths. Visibility only; no click and no authentication.
- All four public route/viewport captures: `rawBackendError=false`; `consoleErrors=[]`; `runtimeErrors=[]`; public home mascot count zero.
- `authentication=none`; `productionWrites=0`; `productionDeletes=0`; `supabaseMutations=[]`.
- The two POSTs were read-only `public_academy_plans` RPC reads, not mutations.
- Limitation: `strictConsoleErrors=false`; no strict-console pass is claimed.

Artifacts:
- [Readiness screenshots + summary](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52546157353/artifacts/18154048915), ZIP SHA-256 `41dfa8e5815f6bcb2e8adfcec1c6668a27dae66f0eb1bf10cae729963b267367`.
- [Live bundle parity](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52546157353/artifacts/18155472025), ZIP SHA-256 `8af0af0c7d55bd24a07bbd804927488eb1c8ac40acc82b2af2580713eba04319`.
- [Live price freshness](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52546157353/artifacts/18154424644), ZIP SHA-256 `ef7e07f5807b46f0383a9629a2f318dcd167f2e48565eb48c460f2d85765ea30`.
- [Home 390 screenshots](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52546157353/artifacts/18154703870), ZIP SHA-256 `0502662c271ce4f6940f8bedbb7dcc4ee0b0106189c6cc1b928efadc69695cd3`.
- [Home desktop English screenshots](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52546157353/artifacts/18155541846), ZIP SHA-256 `72cd8c38c4e8567e5a15a291a18d6df7613cf25434c220df8088c9b2a731700e`.

Classification: **شفت حي** through the exact-origin Playwright workflow and its archived screenshots/JSON; not an independent local browser session.

## 2. WIRD-18 — new executable evidence and bounded fix

Inspection found `timestampOf` previously called `Date.parse(value)` on any non-empty string. Date-time strings without `Z` or a numeric UTC offset are interpreted in the runner/device local timezone. The same pending queue therefore produced different orderings:

- Before fix, `Pacific/Kiritimati`: `timezone-less → explicit-offset → explicit-z`.
- Before fix, `America/Los_Angeles`: `explicit-offset → explicit-z → timezone-less`.

The helper now accepts only ISO date-time values with an explicit `Z` or `±HH:MM` offset for chronological ordering. Missing-offset/date-only/malformed values are treated as invalid metadata and placed after valid timestamps within their status group; invalid ties retain original input order. Search, status grouping, pending-first behavior, and input immutability are unchanged.

A regression test runs the same mixed queue in subprocesses under `Pacific/Kiritimati` and `America/Los_Angeles`; it asserts identical output:
`explicit-offset → explicit-z → timezone-less → date-only`.

- Reproduction of the pre-fix timezone divergence was run locally with Node.
- Post-fix equivalent ordering was also run locally with Node and asserted identical in both zones.
- The committed regression test is included in `npm run check` via `scripts/teacher-postponement-triage.test.mjs`.
- On implementation head `913e4b05b4f5b60d5ab7009217e02989429d430e`, TypeScript workflow step `npm run check` completed SUCCESS in both PR and push build runs; final-head results are recorded in the PR evidence packet.

This advances only the deterministic display/sort safety subcriterion. It does not prove an owner-designated real non-zero postponement request, a persisted admin decision, or the end-to-end lifecycle. No production request was created/read for mutation, decided, updated or deleted.

**WIRD-18 remains PARTIAL.** Overall map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. No map promotion is claimed.

## 3. Exact PR checks and review boundary

PR #491 is one Draft PR on branch `fix/post490-wird18-timezone-order-2026-12-29`, based on `de9ad29cfbc9b574d64eb947cf1fc6a980037b19`. The final exact-head SHA and terminal check/artifact table are maintained in the PR's exact-head evidence comment.

- Authenticated WIRD-17/18 audit, LIVE_DEMO routes, class lifecycle, role screenshots and Nusuk authenticated parity checks were SKIPPED by the read-only UI/UX-only routing. SKIPPED is not evidence or PASS.
- No authentication, LIVE_DEMO credentials, class/session creation/reuse, postponement submission/decision, production writes/deletes, Supabase mutations, schema/RLS/migrations/secrets, payment/finance action or cleanup.
- #200 remains deferred and untouched.
- Public landing, admin package settings, prices, Bottom Sheets and app UI design were not changed. Nusuk remains the ready-made UI/UX reference; `parityStatus=not_signed_off`.

## 4. Next partial item — preparation only

WIRD-18 is not complete, so no second partial item was advanced in this branch. The next practical candidate remains WIRD-17 (real assigned teacher/student session and natural waiting-state proof), but it remains owner-blocked until the owner designates an existing real session. Do not create or reuse a session as a substitute. The other natural-state items retain their existing credential/provenance gates.

## 5. Verdict

Keep PR #491 Draft. Publish one final exact-head evidence bundle only after all applicable checks and artifacts terminate on the frozen final head. Stop for Boss's independent verdict. No Ready transition, no assistant PASS, no self-merge.
