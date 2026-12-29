# Post-#498 live release and persisted-session instant guard evidence

**PR:** #499 — [fix(schedule): validate persisted session timestamps](https://github.com/AbdullahOmaar/quran-academy/pull/499)  
**Branch:** `fix/session-persisted-instant-strictness-post498-2026-12-29`  
**Base/main SHA:** `cb409b402366fae5ee808f304fa526cb185af4e8`  
**Implementation head before this evidence-only record:** `dce662f0c077ae546ddc0f2e69b715bae048fe06`  
**Production origin:** https://wirdacademy.pages.dev

## 1. Post-#498 production release — read-only

- Deploy request workflow: `52590061225` — SUCCESS.
- Exact-SHA live readiness workflow: `52590096003` — SUCCESS on `cb409b402366fae5ee808f304fa526cb185af4e8`.
- The live `version.json` reported `version=2.0.0` and the exact expected SHA `cb409b402366fae5ee808f304fa526cb185af4e8`.
- Deployed bundle `/assets/index-DMZ9zCWh.js`: HTTP 200; exact source-build parity SHA-256 `25689601aab43cf4111c584ac8abd1a88a1b60f3a27fa5ff21e9ee6e5b3983eb`.
- Home and `/login` were checked in Arabic at 390px and 1440px; English desktop Home was checked. No horizontal overflow, raw backend error, strict console error, or runtime error was reported by the exact-SHA readiness check.
- Public admin-managed plans observed: 8 lessons / 40 USD, 12 / 55 USD, 16 / 70 USD. The values were read from the public plans RPC; no package or price was edited.
- Quick-access role buttons were observed only; no button was clicked and no authentication/session was initiated.
- Mutation accounting: authentication=none; productionWrites=0; productionDeletes=0; Supabase mutations=[].

### Price-freshness transport qualification

The PR #499 live QA workflow `52595716656`, job `162748474932`, also ran the 390/1440 price-freshness check against the same deployed SHA. It reported `LIVE ADMIN-MANAGED PRICE FRESHNESS PASS` and captured one successful live seed response (HTTP 200, three rows) with the same 8/40, 12/55, and 16/70 catalogue. The browser harness also recorded transient `net::ERR_FAILED` retry attempts: 20 RPC requests, 10 transport-blocked, one successful seeded response, and one empty response. The test's stale local-price fixture was ignored by the public loader. This is reported as a successful observed live catalogue plus intermittent test-harness transport failures, not as 20/20 successful RPC calls. Production writes, deletes, and mutations remained zero.

## 2. PR #499 implementation scope

The reviewed issue was narrow: persisted `startsAt` / `endsAt` values were passed directly to `Date.parse`, which can normalize impossible calendar dates and can interpret timezone-less values in the viewer's local timezone.

The implementation:
- Adds strict persisted-instant validation in the existing timezone utility.
- Accepts explicit-zone ISO timestamps with valid Gregorian date/clock/offset fields.
- Uses the existing academy-local `date` / `time` fallback when persisted start metadata is invalid; the existing non-negative duration rule remains for end-time fallback.
- Leaves the scheduling window, status policy, sort policy, UI, data model, and workflows unchanged.

Regression coverage includes valid UTC/offset/fractional timestamps, equivalent offsets, impossible dates, invalid clock/offset values, missing and timezone-less values, and session start/end fallback contracts. The exact-head build workflows completed successfully, so the repository's full check/build pipelines passed on the implementation head.

This is source and automated-test evidence only. It is **not** authenticated real-teacher-session proof and does not prove a live teacher calendar/session journey.

## 3. Exact-head CI and artifacts

Implementation head `dce662f0c077ae546ddc0f2e69b715bae048fe06` (before this evidence-only documentation commit):

| Check | Run / check | Terminal result |
|---|---:|---|
| Independent PR build | workflow run `52595716780`, job `162748394899` | SUCCESS |
| Independent push build | workflow run `52595704846`, job `162748354550` | SUCCESS |
| Validate #1 | check `162748393854` | SUCCESS |
| Validate #2 | check `162748394191` | SUCCESS |
| Live production role/Mushaf QA | workflow run `52595716656`, job `162748474932` | SUCCESS |
| Preview eligibility | check `162748394948` | SUCCESS |
| PR body change-claim guard | workflow run `52595716680` | SUCCESS |
| OS-213..215 live Mushaf workflow | workflow run `52595716711` | SUCCESS |
| GitGuardian | check `162748359036` | SUCCESS |

Build visual artifacts (ZIP SHA-256 digests as reported by GitHub):

- PR build `52595716780`:
  - [responsive-profile-visual-proof](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52595716780/artifacts/18176183467) — `0c265ff46bf680f68ce3024d0ffa8b532f71143253ecc4c7d87d039900ad5868`
  - [wird14-learning-matrix](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52595716780/artifacts/18175537952) — `99d0aec9ad14ca05a35c1aaebb6f915e09c9de186708caa88cc75beb66841908`
  - [wird17-teacher-waiting-dark](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52595716780/artifacts/18175178342) — `90c1b8a888960b758dca6318d8f4d629f043529ec72247acb746901db28b2df0`
- Push build `52595704846`:
  - [responsive-profile-visual-proof](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52595704846/artifacts/18177012488) — `49f066eb1b42ba0fea8ac2098ceec5834a3bf0ddfb130068feabd5c3e0683d2c`
  - [wird14-learning-matrix](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52595704846/artifacts/18177330899) — `70c43f54fc0b1eb90896a681be012187cc389a24bae2a44fe5646fbd588405f8`
  - [wird17-teacher-waiting-dark](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52595704846/artifacts/18176014258) — `a279768927ac720ccaa7e2939948682eaf749f0bbcf82e4a5ba3ef8c223b697b`
- Live production QA artifacts:
  - [live production role/Mushaf evidence](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52595716656/artifacts/18176262007) — `1627d125bfdccf6e9b73145d60f8f7ad02d282bcba903953a7c891509edddc12`
  - [candidate public price freshness](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52595716656/artifacts/18174304689) — `630537f2ac3694c2669fb0b6df74d9b277c76be1233285b85fb1b6e0465775b0`

## 4. Guardrails and evidence classification

- PR #499 remains Draft and unmerged pending the owner's exact-head verdict.
- #200 remains deferred and untouched.
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. WIRD-17 remains PARTIAL; no authenticated teacher session or real session journey is claimed.
- Nusuk remains the ready UI/UX reference and `not_signed_off`; no redesign or sign-off is claimed.
- Bottom Sheet behavior, dynamic package pricing, public landing, and production data were not changed.
- No production authentication, writes, deletes, uploads, account/session/request creation or reuse, Supabase mutations, schema/RLS/migration changes, or cleanup occurred.

The final PR head after this documentation commit and its exact-head CI rerun is recorded in the GitHub PR evidence comment. Boss's explicit PASS or CHANGES_REQUESTED verdict is still required; no merge is performed by this worker.
