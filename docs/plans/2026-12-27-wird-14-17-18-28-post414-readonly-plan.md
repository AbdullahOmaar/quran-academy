# Plan — post-#414 WIRD-14/17/18/28 read-only evidence closeout

Date: 2026-12-27
Base / deployed SHA: `c0619973de24d686fd167c2a46d101803248ada1`
Branch: `qa/wird-14-17-18-28-post414-readonly-audit-2026-12-27`

## Goal

Run the existing natural WIRD-14/28 audit and authenticated WIRD-17/18 schedule-readiness audit against the exact post-#414 production release, both from the PR preview/live baseline and after this batch merges. Capture student/teacher/admin natural states and student/teacher schedule readiness at 390×844 and 1440×1000. Keep the 29-item map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED unless full item-specific acceptance criteria are genuinely met.

## Inspection findings

- #414 merged as PR head `7d926310341abf59040d6861c342115fbc130bbf`, merge/main/deployed SHA `c0619973de24d686fd167c2a46d101803248ada1`.
- The five required PR checks for #414 were all SUCCESS on the exact head: validate, GitGuardian, and both independent builds, plus live-production-qa.
- Cloudflare deployment, post-merge TypeScript build, live-filled-demo, and post-deploy live role verification all completed SUCCESS on the exact merge SHA.
- PR natural WIRD-14/28 artifact `17949308956` passed six authenticated role/viewport captures (student/teacher/admin × 390/1440), 24 visual captures, natural loading and empty observed, natural error not observed, and zero production writes/deletes, blocked mutations, runtime errors, or raw backend leaks.
- Post-deploy run `52044892986` succeeded and proved Home/Login at 390/1440 plus the authenticated 94-route role matrix at both viewports. However, its WIRD-14/28 natural audit and WIRD-17/18 readiness steps were SKIPPED because the #414 branch was not wired into the merged-PR mode selectors. Those skipped steps are not proof.
- Existing `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` performs real, authenticated, non-intercepted observations and blocks Supabase mutations. Existing `apps/web/scripts/wird-17-18-schedule-readiness-live.mjs` pins exact SHA/bundle and records authenticated student/teacher waiting states at 390/1440 without writes.
- #17 still needs an owner-assigned real upcoming teacher session for lifecycle proof. #18 still needs the owner-designated postponement session and explicit production-write authorization. No synthetic session, meeting link, postponement request, decision, or write is allowed.
- #14/#28 remain partial unless a natural backend error is actually observed. Never manufacture an error or use response interception/client-side fault injection.

## Planned changes

1. This plan is the first commit on the single branch.
2. Update `.github/workflows/live-production-role-mushaf.yml` to include this exact branch consistently in:
   - PR workflow trigger allowlist;
   - explicit production-write opt-out;
   - PR UI/UX-only classifier;
   - PR selectors for `wird14_28_natural` and `wird17_18_readonly`;
   - exact merged-PR resolver, UI/UX-only classification, and post-deploy selectors for both read-only audits.
3. Extend `wird-14-28-natural-live-state-audit-contract.test.mjs` and `wird-17-teacher-waiting-dark-contract.test.mjs` to assert the exact branch is consistently read-only and both audits run before and after deployment. Do not alter either audit script's assertions, retries, or timeouts.
4. Add a post-#414 readback containing only exact-SHA results, artifact IDs/digests, and explicit skipped/owner-blocked dispositions. Do not promote any map item without complete acceptance evidence.

## Validation and acceptance

- Focused contract tests and validate must pass.
- Required PR checks: validate, GitGuardian, both independent builds, and live-production-qa must all be SUCCESS on the same exact final PR head. SKIPPED is never PASS.
- PR live audit must run both existing read-only audits against exact deployed SHA/bundle; natural audit covers 6 authenticated captures and schedule readiness covers student/teacher at 390/1440.
- After merge, Cloudflare deployment, build, live-filled-demo, and post-deploy live role verification must complete; the post-deploy run must execute and upload both WIRD-14/28 natural and WIRD-17/18 read-only evidence, not skip them.
- Keep WIRD-14/28 PARTIAL if natural backend error is not observed. Keep WIRD-17/18 PARTIAL/BLOCKED-OWNER if owner-assigned real records are absent. Map stays 20/7/2 unless item-specific criteria are fully met.
- Nusuk remains `parityStatus=not_signed_off`; #06/#07/#11 owner requirements remain unchanged.
- No production writes/deletes, class/session creation, attendance/evaluation/homework writes, postponement, Mushaf sync, account/pricing changes, secrets/schema/RLS changes, cleanup, landing-page edits, or #200 changes.
