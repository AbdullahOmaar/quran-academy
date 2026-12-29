# Post-#480 production proof, partial eligibility, and trusted verdict gate

Date: 2026-12-29 (EET)
Repository: AbdullahOmaar/quran-academy
Production/main SHA: 582d133c709ede0067899991f56ed2257322c723
Branch: docs/post480-trusted-verdict-live-proof-2026-12-29
Status: evidence record; no product completion or map promotion is claimed.

## 1. Post-#480 merge, deployment, and live public observation

- Main resolves to 582d133c709ede0067899991f56ed2257322c723 (squash merge of #480).
- Automatic Cloudflare Pages deployment: run [52478033929](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52478033929), SUCCESS on the exact main SHA.
- Live read-only readiness: run [52478066401](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52478066401), SUCCESS; job live-filled-demo completed.
- Readiness artifact live-public-readiness-390-1440: ID 18126666552. Its summary reports status=passed, expectedSha=deployedSha=582d133c709ede0067899991f56ed2257322c723, version 2.0.0, deployed bundle /assets/index-D--jf9YD.js with HTTP 200.
- Direct live captures covered Home and /login at 390px and 1440px. For each capture viewport/document/body widths matched exactly; root lang=ar and dir=rtl.
- Home displayed the approved hero. Canonical active admin-managed plans were read-only: 8 sessions / 40 USD, 12 / 55 USD, 16 / 70 USD at both widths. No price or plan was edited.
- Three quick-access role buttons were visible at both widths, but visibility only: no click, authentication, session injection, or role activation.
- All four public captures reported rawBackendError=false. consoleErrors=[] and runtimeErrors=[]; public Home mascot count=0.
- Limitation: strictConsoleErrors=false. This record does not claim a strict-console gate passed.
- Safety evidence: authentication=none; productionWrites=0; productionDeletes=0; supabaseMutations=[]. The two POSTs were read-only public_academy_plans RPC reads.
- The local container could not resolve the public host, so the live observation is attributed to the GitHub Actions live job and its uploaded artifact, not to a separate local curl.

## 2. Partial-item eligibility and fallback

The latest main evidence record, docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md, audited the 29-item map and found no partial item safely eligible under the current owner exclusions. This refresh rechecked the same blocker categories:

- WIRD-14/WIRD-28: natural authenticated production states require existing owner-managed LIVE_DEMO credentials. Local/seeded fixtures are not natural production evidence.
- WIRD-17: requires a real owner-assigned upcoming teacher session; do not create or assume one.
- WIRD-18: requires a designated real postponement request/session and explicit owner production-write approval; no request may be created, approved, rejected, or persisted here.
- #06/#07/#11 remain owner-gated; #438/#439 remain excluded; #200 remains deferred and untouched.

Eligibility conclusion: no remaining partial item can be advanced safely under the present exclusions. WIRD-14 and WIRD-17 stay PARTIAL; the evidence map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. This is an eligibility finding, not a completion claim.

Fallback evidence debt: prove the post-#480 trusted verdict workflow on a subsequent PR. The #480 bootstrap and evaluator tests did not establish that the privileged workflow on main receives the real PR and issue_comment events, publishes the exact-head check, and automatically refreshes it after a new owner verdict. This is the oldest safe, owner-independent evidence task available without touching the excluded product evidence.

## 3. Trusted workflow contract to be exercised on this PR

The workflow is present on main at .github/workflows/boss-verdict-record.yml. Its trusted jobs check out main only; the PR-head bootstrap is read-only and checks out the PR head with persist-credentials=false.

- Expected exact check name: Boss verdict record.
- The trusted runner binds a check run to external ID wird-boss-verdict:pr:<PR_NUMBER>:sha:<FULL_HEAD_SHA>.
- Before an exact-head owner PASS, the trusted gate writes conclusion=failure. If the PR is non-draft, it converts it back to Draft.
- On issue_comment created/edited for a main-target PR, the workflow re-reads the current PR and top-level comments, evaluates the latest owner-authored comment, and updates the same check run for the unchanged full head SHA. Exact-head PASS must become SUCCESS; stale, missing, malformed, wrong-PR, or non-PASS records must remain FAILURE.
- The PR timeline and Actions check-run records are the run-specific evidence source for the negative and automatic positive event sequence. Record those IDs in the exact-head review package after they are terminal. Do not push a documentation update after the owner PASS, because a new head must invalidate that PASS.
- No manual rerun is part of the positive path. No assistant-authored PASS or fabricated owner verdict is allowed.

## 4. Required-check policy conflict with deferred #200

The current workflow intentionally excludes PR #200 from bootstrap, trusted PR gate, and issue_comment refresh. If Boss verdict record were made a globally required main status check now, #200 could not produce the required check because the workflow deliberately skips it. A skipped job is not a passing required check; this would make the protected deferred PR incompatible with a global requirement.

Proposal for the owner, without changing settings in this PR:

1. Keep the check advisory/non-required on main until the #200 exception is explicitly designed and tested.
2. Before making it required, add an explicit trusted exemption path for PR #200 that publishes a clearly named, auditable not-applicable success for the exact PR identity, performs no PR mutation, and does not read or modify its content beyond what is needed to identify the exemption. Preserve the current exclusion from verdict evaluation and Draft mutation.
3. Test both paths on non-production test PRs: normal PR requires exact-head Boss PASS; deferred #200 receives only the explicit exemption result. Then the owner may decide whether to require the check.
4. Do not rely on SKIPPED as the exemption, and do not use a broad bypass that silently weakens the gate for other PRs.

No branch protection, ruleset, required-check, or repository setting is changed by this evidence PR.

## 5. Preserved project boundaries

- WIRD-14/WIRD-17 remain PARTIAL; map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- Nusuk remains not_signed_off. It remains the UI/UX reference; this work does not redesign from zero or claim parity.
- Existing forms remain Bottom Sheets above persistent navigation; crowded flows remain separate pages.
- Pricing remains dynamic from canonical admin-managed records; no prices, plans, or activations changed.
- Public landing page is unchanged; public mascot count remains zero.
- #200, #06/#07/#11, #438/#439 remain out of scope.
- No production auth, writes/deletes, session/customer mutation, cleanup, Supabase mutation, migration, schema/RLS, secret/account, pricing, or repository-settings change.

## 6. Review boundary

This PR is documentation/evidence-only because no safe partial product item was eligible. It must remain Draft. Exact negative and positive trusted-gate run IDs are to be stated only after observing the actual PR events on one unchanged full head SHA. No Ready transition, assistant PASS, or self-merge.