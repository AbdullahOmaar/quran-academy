# Plan — post-#497 live release verification and bounded clean-code pass

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `c2b0210dca11f2db92cd548d108d039306e72df1`
Branch: `chore/notification-badge-formatting-post497-2026-12-29`

## Goal

1. Verify that the automatic post-#497 Cloudflare deployment reached the exact main SHA using the repository's read-only post-deploy workflow evidence.
2. Re-evaluate the remaining PARTIAL items against the latest eligibility audit. If none has a complete owner-independent acceptance path, preserve the owner gates and do not fabricate product evidence.
3. Perform one bounded clean-code pass with zero runtime behavior change: normalize formatting only in `apps/web/src/lib/notification-badge.ts`, preserving every expression, branch, comparison, fallback, comment, and exported API.
4. Keep one Draft PR, wait for all required checks to become terminal on one immutable exact head, publish the exact-head evidence bundle, and stop for Boss's verdict. Do not merge.

## Initial inspection

- Confirmed `refs/heads/main` = `c2b0210dca11f2db92cd548d108d039306e72df1`.
- Confirmed #497 is squash-merged; only open PR is deferred #200, which remains untouched.
- Cloudflare deploy-request workflow `52584488392` is SUCCESS.
- Main TypeScript build `52584488267` and post-deploy public read-only readiness workflow `52584575376` were running at plan creation. Their terminal outcomes and artifacts must be inspected before the evidence report is finalized.
- The latest partial eligibility audit `docs/evidence/post495-partial-eligibility-audit-2026-12-29.md` explicitly identifies owner prerequisites for WIRD-28, WIRD-14, WIRD-18, WIRD-17, #11, #06, and #07. No partial is promoted.
- Direct outbound DNS from this execution environment is unavailable; do not describe an independent manual browser/curl observation. Use exact-SHA GitHub Actions public read-only QA logs/artifacts, and state the evidence provenance precisely.

## Bounded source area and files

- Source-only formatting target: `apps/web/src/lib/notification-badge.ts`.
- Existing regression contract inspected: `apps/web/scripts/wird-098-102-notification-account-safety.test.mjs`; leave it unchanged.
- Add this plan before source edits.
- Add one final evidence report: `docs/evidence/post-497-live-release-and-notification-helper-clean-code-2026-12-29.md`.

Formatting-only constraints:
- No logic, API, identifier, type, condition, return value, ordering, or comment-text changes.
- No dependency, formatter, lint-rule, workflow, test, UI, pricing, landing, database, schema/RLS, secret, or configuration changes.
- Verify the final source diff is whitespace-only with `git diff --ignore-all-space` (or an equivalent exact comparison) and the existing notification contract remains unchanged.

## Verification and acceptance

- Record exact full main SHA, deployment run, public live-readiness run, exact version marker, route/viewport observations, bundle parity result, and artifact IDs/digests when available.
- Keep deploy-request SUCCESS, CI/build SUCCESS, live route observation, and bundle parity as separate claims.
- Run `npm run check` and `npm run build` through the repository CI; require both independent build jobs, both validate jobs, live-production-qa, preview eligibility, and GitGuardian to finish SUCCESS on the same exact PR head. SKIPPED is never PASS.
- Confirm no production authentication, writes/deletes, account/session/request creation or reuse, uploads, Supabase mutations, or cleanup.
- Confirm only the plan, formatting-only helper change, and evidence report are in scope.
- Preserve evidence map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk remains `not_signed_off`; #200 remains deferred and untouched.
- Keep Draft. No Ready transition, no assistant PASS, no self-merge, and no push after the exact-head evidence package.
