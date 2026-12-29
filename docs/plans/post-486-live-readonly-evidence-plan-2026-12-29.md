# Plan — post-#486 live verification and exact-head evidence debt

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `48c897f5b168809685faf707cfd58ae5d33e955b`
Branch: `docs/post486-live-readonly-evidence-2026-12-29`
Scope: one documentation-only Draft PR; no application, workflow, database, configuration, or production mutation.

## Goal

Verify the post-#486 production release from public routes in read-only mode; re-evaluate the oldest eligible PARTIAL item while excluding WIRD-14/WIRD-17 and all owner-gated items; if none is eligible, document only genuinely new evidence debt and its observed disposition.

## Preflight and selection

- PR #486 is closed/merged; its squash merge is the exact main SHA `48c897f5b168809685faf707cfd58ae5d33e955b`, parent `048e328d490229d7a236fab9852696ba5e59705e`.
- GitHub main branch resolves to that full SHA. The only open PR is deferred #200; it is not part of this work.
- Automatic Cloudflare Pages deploy run [52510927092](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52510927092) completed SUCCESS on the exact main SHA.
- Post-deploy public read-only readiness run [52510963981](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52510963981) completed SUCCESS; its `live-filled-demo` job checked out the same exact SHA and completed its public route, price-freshness, and bundle-parity steps.
- At plan time the separate main TypeScript build [52510926952](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52510926952) was still IN_PROGRESS. Record only its terminal outcome if observed before the exact-head PR package.
- The controlling partial audit on main says #06/#07 need owner-supplied raw Nusuk screen/token provenance; #11 needs an owner-authorized test identity and safe non-production media target; WIRD-18 needs an existing designated request/session and explicit write approval for persistence; WIRD-28 needs natural authenticated owner-managed states. LIVE_DEMO and all production writes remain excluded. WIRD-14/WIRD-17 are excluded by instruction.
- Therefore no non-excluded PARTIAL is currently eligible for safe genuine advancement. Do not create identities/records, induce backend states, or promote the 20 PROVEN / 7 PARTIAL / 2 BLOCKED map.
- The new safe evidence debt is the exact post-#486 live verification plus the disposition of two observed CI signal gaps from #486: `pull_request_target` startup_failure (run [52507518388](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52507518388)) and external Vercel/Semaphore/Greptile suites that were queued. Record only what the APIs/logs prove; no speculative root cause and no claim that queued means passed. Recheck branch-protection required contexts and the external suites at evidence capture.

## Files

1. This plan, committed first before the evidence record.
2. `docs/evidence/post-486-live-readonly-and-ci-signal-disposition-2026-12-29.md` — exact main/deploy/live SHA, version/bundle parity, Home/Login 390/1440, admin-managed plans, zero-auth/write/delete boundary, current CI/build status, artifact provenance, and the partial/CI-signal disposition.

## Verification and acceptance

1. Reconfirm main remains exact SHA `48c897f5b168809685faf707cfd58ae5d33e955b`.
2. Inspect completed deploy and live-readiness run/job logs and artifacts on that exact SHA. Keep CI, build, deploy, and live observations distinct.
3. Verify Home and `/login` at 390px and 1440px, Arabic RTL, hero, and three dynamic admin-managed plans (8/$40, 12/$55, 16/$70). Role quick-access visibility is observational only; never click or authenticate.
4. Record exact `version.json` version/SHA, bundle HTTP status and local/live digest parity, route error observations, and explicit production write/delete/authentication counts.
5. Record the terminal main build result only if observed. Audit the prior startup_failure and queued external suites with exact refs; disclose unresolved states and whether they are required checks.
6. Confirm the PR changes only the two planned documentation files. Create one Draft PR and wait for the required exact-head checks: build×2, validate×2, live-production-qa, preview eligibility, and GitGuardian.
7. Once all required checks are terminal on the same unchanged head, independently reread PR metadata, diff, check-runs, check-suites, jobs, and artifacts; publish one exact-head evidence package and stop for Boss's independent verdict.

## Preserved boundaries

- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; no promotion.
- WIRD-14/WIRD-17 remain PARTIAL and excluded from candidate selection.
- #06/#07/#11, LIVE_DEMO, WIRD-18, and WIRD-28 remain owner-gated as described above.
- Nusuk remains `not_signed_off` and the ready-made UI/UX reference, not a greenfield design target.
- Forms remain Bottom Sheets beneath the visible/pressable bottom bar with internal scrolling; crowded flows remain separate pages.
- Prices remain dynamic from admin-managed records; no hardcoding or edits.
- Public landing page remains unchanged; no public mascot.
- No production authentication, writes/deletes, session/request creation, Supabase mutation, cleanup, migrations, schema/RLS, secrets, account changes, price edits, or repository settings changes.
- PR #200 remains deferred and untouched.
- Keep the PR Draft. No Ready transition, assistant-authored PASS, self-merge, or push after the exact-head evidence package.
