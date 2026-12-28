# WIRD retrospective evidence — post-#453, PR #446–#452, #425 and Home hero

Audit base/main SHA: `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`
Production origin: https://wirdacademy.pages.dev
Evidence date: 2026-12-28
Branch: `docs/wird-446-452-hero-retrospective-2026-12-28`
Classification: source inspection / GitHub evidence / CI artifacts / live Playwright QA, as labeled below.

## 1. Post-#453 production verification

**PASS — live production is pinned to the exact requested SHA.**

- GitHub main ref: `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`.
- Live QA workflow: [run 52310878109](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52310878109), job `161780882776`, terminal SUCCESS.
- Job evidence reports expected deployed SHA = deployed SHA = `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`, version `2.0.0`, bundle `/assets/index-D2gXwDyC.js` HTTP 200 and matching build/deployed SHA-256.
- Home `/` and `/login` were captured at 390px and 1440px (four production captures); document/body width matched the viewport.
- Admin-managed packages observed at both widths: 8 sessions / USD 40, 12 / USD 55, 16 / USD 70.
- Admin, teacher and student quick-access entries were visible at both widths. The workflow labels this `visibility-only-no-auth-no-clicks`; none was clicked and no sign-in occurred.
- All four public route/viewport checks report `rawBackendError=false`; public Home mascot count is 0 at both widths; runtime/page errors are empty.
- `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`.

**Evidence class:** live Playwright checks against the production origin, recorded in the GitHub Actions job log and artifact. This is not candidate preview evidence. No production mutation was attempted.

## 2. Retrospective verdicts: #446–#452

Each PASS below is scoped to the exact PR head shown. The PASS comments are top-level PR conversation comments; GitHub displays the same company account `AbdullahOmaar` as their author. Their text identifies Boss as the independent reviewer. Under the project protocol, reviewer independence is agent/reviewer independence rather than a separate GitHub account; the GitHub account identity alone does not independently attest that separation.

### #446 — owner-controlled single-active-PR Draft gate

- PR: [#446](https://github.com/AbdullahOmaar/quran-academy/pull/446), merged as `826895b4458b826869197eed20f93364caeaf924`.
- Reviewed head: `0f5d403ae7cfdc534419c8a031eba14b3d6bd496`.
- [PASS comment 8140452755](https://github.com/AbdullahOmaar/quran-academy/pull/446#issuecomment-8140452755) records all five checks SUCCESS on that exact head and authorizes merge subject to unchanged-head confirmation.
- Source in `.github/workflows/single-active-pr-draft-guard.yml` uses a fixed exact marker `WIRD-EVIDENCE-DEBT-CLEARED`, checks PR author equals repository owner and `author_association == OWNER`, and requires no other active PR (excluding #200). The workflow uses the trusted TypeScript-build `workflow_run` lifecycle, no checkout and only pull-request write permission for Draft conversion. Its tests pin the marker and default-deny behavior.
- The PR body describes the owner-authored exact-marker mechanism, but the body retrieved for #446 does not itself contain that exact marker. The retrieved GitHub review-submission list is empty; the PASS is a top-level comment by the owner account, not a separate GitHub review object.
- **Verdict:** implementation of an owner-authored clearance mechanism is evidenced. The title's stronger implication that a separate explicit owner decision had already cleared the underlying audit/hardening/live debts is **not independently proven by the retrieved PR body/comment/review record**. Record that provenance as unverified; do not treat the hard-coded marker or title alone as an external owner approval.

### #447 — natural backend errors vs transport failures

- PR: [#447](https://github.com/AbdullahOmaar/quran-academy/pull/447), merged as `cb230cd3393035f8b76e9710c3cde91255fbacc9`.
- Exact PASS head: `9feb06dbb256f55cf5e63f1730c491b23f3e3007`.
- [Boss PASS comment 8141893697](https://github.com/AbdullahOmaar/quran-academy/pull/447#issuecomment-8141893697).
- **Verdict:** PASS. Tests distinguish real failed HTTP reads from transport failures; only the exact approved read-only RPC POST can count; disallowed writes and successful/unknown responses do not count. No natural backend error was fabricated or observed; #14/#28 correctly remained PARTIAL. Five exact-head checks were reported SUCCESS.

### #448 — shared profile-media validator

- PR: [#448](https://github.com/AbdullahOmaar/quran-academy/pull/448), merged as `87b9b0364883f47c69bdf04e3532923e9a21eee1`.
- Exact PASS head: `4f76fd9742eac2ecf670c8bc1731c816e8bd8126`.
- [Boss PASS comment 8143115552](https://github.com/AbdullahOmaar/quran-academy/pull/448#issuecomment-8143115552); evidence packets [8142646400](https://github.com/AbdullahOmaar/quran-academy/pull/448#issuecomment-8142646400) and [8142946088](https://github.com/AbdullahOmaar/quran-academy/pull/448#issuecomment-8142946088).
- **Verdict:** PASS. One shared JPEG/PNG/WebP/AVIF validator, 1 byte through 3 MiB inclusive, used by picker and upload helper; exact Arabic/English rejection-message parity and negative boundaries tested. No real upload/save/reload was claimed; #11 remains PARTIAL pending an owner-approved writable non-production target. Candidate role UI proof remained separate from production public Home/Login proof. Five checks SUCCESS.

### #449 — 29-item evidence reconciliation

- PR: [#449](https://github.com/AbdullahOmaar/quran-academy/pull/449), merged as `582145489c4db29889d1670d8486f20ef4b17e4c`.
- Exact PASS head: `5fd837ca6f92538a0097baded4abe6a91227526e`.
- [Boss PASS comment 8143753888](https://github.com/AbdullahOmaar/quran-academy/pull/449#issuecomment-8143753888); evidence packet [8143743206](https://github.com/AbdullahOmaar/quran-academy/pull/449#issuecomment-8143743206).
- **Verdict:** PASS. Documentation and narrow workflow-only preview classification; the five gates passed. The evidence explicitly did not establish authenticated role journeys, natural #14/#28 backend states, #17/#18 live sessions, same-word independent Mushaf sync, live Bottom Sheet interaction or Nusuk sign-off. No item was promoted; 20/7/2 and Nusuk `not_signed_off` remained.

### #450 — post-#449 guard / QA evidence reconciliation

- PR: [#450](https://github.com/AbdullahOmaar/quran-academy/pull/450), merged as `1c05111efe188b28113d2ce62ac2d07a3a57afbc`.
- Exact PASS head: `33b70dc62ec757c7c09dc9fb4dc8b4e0eb220eb4`.
- [Boss PASS comment 8144860485](https://github.com/AbdullahOmaar/quran-academy/pull/450#issuecomment-8144860485); evidence packet [8144691474](https://github.com/AbdullahOmaar/quran-academy/pull/450#issuecomment-8144691474).
- **Verdict:** PASS. Four-file documentation/workflow/test scope; no app, pricing, schema/RLS, secret or production data change. Run 52216594602 is accurately classified as `startup_failure` before job creation with no job logs, so the cause and end-to-end auto-conversion are unproven—not a logic pass. #444's unique work is documented as transferred to #443 before closure; the cancelled credential incident is retained in the audit. #425 is classified as read-only postponement triage. Five checks SUCCESS.

### #451 — malformed schedule metadata / teacher triage ordering

- PR: [#451](https://github.com/AbdullahOmaar/quran-academy/pull/451), merged as `c7d800fd15987d9a8eb78781b66b52e09bcc4ce5`.
- Exact PASS head: `58ad44c9ff24316793cd65ebf47bfff43450d30e`.
- [Boss PASS comment 8146831394](https://github.com/AbdullahOmaar/quran-academy/pull/451#issuecomment-8146831394); evidence packet [8146791539](https://github.com/AbdullahOmaar/quran-academy/pull/451#issuecomment-8146791539).
- **Verdict:** PASS. Strict Gregorian date-only validation and safe fallback, 24-hour time validation, postponement triage remains display-only. Five checks SUCCESS; budget remained under the unchanged 210000-byte hard cap. #17/#18 remain PARTIAL pending genuine owner-designated session/request evidence.

### #452 — postponement dedupe and malformed ordering

- PR: [#452](https://github.com/AbdullahOmaar/quran-academy/pull/452), merged as `38dac4fc1a4c49c0db04aca17116294f0a0909ed`.
- Exact PASS head: `18f72337ba33ef0489f2c2d25ab3a970208c62b7`.
- [Boss PASS comment 8149280346](https://github.com/AbdullahOmaar/quran-academy/pull/452#issuecomment-8149280346); evidence packet [8149126092](https://github.com/AbdullahOmaar/quran-academy/pull/452#issuecomment-8149126092).
- **Verdict:** PASS. Identity-aware dedupe and malformed timestamp ordering are tested; teacher triage remains display/search-only; query ordering is pinned; five checks SUCCESS; hard cap 210000 unchanged. #18 remains PARTIAL because no genuine non-zero postponement lifecycle was evidenced.
- Two explicitly non-blocking debts are recorded by Boss:
  1. Tested `postponement-dedupe.mjs` and shipped identity dedupe in `session-utils.ts` are separate implementations; unify them so tests execute the shipped implementation directly.
  2. Production-write workflow uses a growing per-branch denylist; replace with a positive exact allowlist that fails closed.
- These debts are not silently resolved by #453 or by this audit; they are carried forward with the original scope.

## 3. Codex comments on #452

- [Comment 8149314249](https://github.com/AbdullahOmaar/quran-academy/pull/452#issuecomment-8149314249): machine metadata says code-review status `failed` and `has_unresolved_findings=true`, but the human-readable body says the review could not be completed and asks to retry. No concrete finding text or actionable code location is included. **Classification: failed/incomplete review invocation, not a code finding and not a PASS.** The metadata flag is not sufficient evidence of an actual defect.
- [Comment 8149315120](https://github.com/AbdullahOmaar/quran-academy/pull/452#issuecomment-8149315120): Codex review quota exhausted. **Classification: usage-limit/operational block; no review result.** Neither comment substitutes for Boss's exact-head PASS.

## 4. #425 code and bundle fingerprint

- PR: [#425](https://github.com/AbdullahOmaar/quran-academy/pull/425), head `eac39b9715aa1cde992fb72060c95ff5b1d5ac34`, merge `6ed753553e3ce1541770b21df22688738376376f`.
- Source diff adds lazy-loaded `TeacherPostponementTriage.tsx`. It only filters and displays existing requests (all/pending/approved/rejected); it has no approval/decision action, persistence, or session lifecycle. **Classification: read-only UI triage, not a write feature.**
- TypeScript build run [52110038187](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52110038187), job `161130667026`, emitted:
  - `TeacherPostponementTriage--dqdtALy.js` — 2.81 kB raw / 1.32 kB gzip; initial bundle `index-CqpN_yOJ.js` Vite line 743.70 kB raw / 210.14 kB gzip; the authoritative budget script separately reported 204.77 KiB against unchanged `initialJsGzipBytes: 210000`.
  - A later build in the same job emitted `TeacherPostponementTriage-D9cIVbnF.js` — 2.81 kB raw / 1.32 kB gzip; initial bundle `index-3R364Xpz.js` Vite line 743.46 kB raw / 209.99 kB gzip; the budget script separately reported 204.63 KiB against the same 210000-byte cap.
- The different hashed asset names show two build outputs, not one stable production fingerprint. The budget script's gzip-level-9 result is the cap gate; Vite's informational gzip line is a different measurement and must not be substituted for it.
- Live QA run [52110038199](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52110038199), job `161130667217`, was pinned to the then-deployed main baseline `7cc57d70cdc65a1531217d92b08286b1d5670419` and expected bundle `/assets/index-o0hWP-nQ.js`. That bundle belongs to the deployed baseline, not the PR candidate.
- **Fingerprint verdict:** candidate build fingerprints above are evidenced; the retrieved #425 QA record does not establish the production bundle fingerprint deployed specifically from merge SHA `6ed75355`. That post-merge fingerprint is **unverified**, not inferred from the candidate build or baseline bundle.
- The historical live-QA run included authenticated read-only role journeys; it reported `productionWrites=0` and `productionDeletes=0`. Those historic checks are not authorization to sign in or mutate production in the present task.

## 5. Public Home hero — intentional language variant, not rotation

**Source inspection at current main `9c52a1ab`:**

- `apps/web/src/App.tsx` `HomePage()` renders one fixed Arabic JSX phrase when `language === 'ar'`: `رحلتك مع القرآن<br/><em>تبدأ بوِرد</em>`. The line break/emphasis is presentational; the complete approved phrase is exactly **«رحلتك مع القرآن تبدأ بوِرد»**.
- The English branch renders `Your Quran journey<br/><em>starts with Wird</em>`.
- `PublicHeader()` exposes an explicit language button that calls `setLanguage(language === 'ar' ? 'en' : 'ar')`. Locale strings also exist in `apps/web/src/i18n.ts`.
- No carousel, timer, interval, random selection, variant list, or automatic text rotation is present in the Home hero implementation inspected.
- **Verdict:** the observed copy change is the intended Arabic/English language toggle, not an accidental rotating headline. The approved Arabic copy is already present. No code or landing-page change is justified; keep the design unchanged.

## 6. Debt register and roadmap integrity

1. **#446 owner-clearance provenance:** workflow mechanism is proven by source/tests; separate explicit owner approval of the marker's underlying debt was not found in the retrieved PR body/comment/review record.
2. **#425 production bundle fingerprint:** merge-SHA production asset fingerprint not found; candidate build hashes and deployed baseline hash are recorded separately.
3. **Codex review availability:** #452 code review did not complete; quota exhausted. No actionable Codex finding text was retrieved.
4. **#452 dedupe implementation unification:** remains a named follow-up debt.
5. **Production-write allowlist:** remains a named follow-up debt.

No debt is promoted to a roadmap item or treated as completed product evidence. Roadmap remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; Nusuk parity remains `not_signed_off`; PR #200 remains deferred and untouched.

## 7. Guardrails applied

- No application code, public landing design, public mascot, pricing, package, schema, RLS, secrets, or deployment settings changed.
- No authentication, no quick-access clicks, no production writes/deletes, no uploads, no session/class creation or reuse, no Supabase mutations, no `LIVE_DEMO_*`.
- Nusuk remains the ready UI/UX reference, not a from-scratch redesign. Existing forms remain governed by the Bottom Sheet pattern.
- Dormant features must retain designed “قريبًا” states rather than raw errors.
