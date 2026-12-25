# Plan — WIRD-14 natural authenticated learning-state observation

Date: 2026-12-26
Base/main: `3dfe8dbb8881c223b9bc077fef268f400dcf8566`
Branch: `qa/wird-14-28-natural-live-state-audit-2026-12-25`
Target: WIRD-14 (next non-owner-gated partial item)
Adjacent observation: WIRD-28, recorded separately without status promotion
Scope: evidence-only, authenticated read-only production observation. No product runtime, CSS, landing, database, secrets, pricing, sessions, or data cleanup.

## Inspection findings before execution

- Current map after #384/#385 is 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- WIRD-14 remains PARTIAL because the prior natural observation showed loading and empty states but no natural backend error; `error=not_observed`.
- WIRD-28 remains PARTIAL because injected client-side states do not establish natural backend error/empty behavior.
- The repository already contains `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs`, which authenticates existing student/teacher/admin accounts, pins exact production SHA and bundle, captures 390/1440, does not fulfill/rewrite responses, allows only auth and designated read-only RPCs, blocks all other Supabase mutations, and records zero-write/delete evidence.
- The live workflow already routes this exact branch through read-only UI/UX QA and requires natural-state evidence. No workflow or product changes are needed for this evidence pass.
- Cloudflare Pages production deployment for #385 is SUCCESS on main SHA `3dfe8dbb8881c223b9bc077fef268f400dcf8566`.

## Execution plan

1. Run exact-head validate, build ×2, GitGuardian and read-only live-production QA.
2. Require the natural-state audit to run against the exact deployed production SHA/bundle for student, teacher and admin at 390 and 1440.
3. Record every observed/not-observed loading, empty and error state, screenshot path, route, auth identity, request outcome, blocked mutation ledger, runtime error/raw backend leak ledger, and production write/delete count.
4. Do not induce errors, fulfill or alter responses, create sessions, save data, or upgrade WIRD-14/28 unless natural evidence meets the row's acceptance criterion.
5. Review artifacts and add a concise evidence report; preserve 20/7/2 if no natural backend error is observed.
6. Merge only when all required checks are SUCCESS on one fixed head. Verify the Cloudflare Pages deployment and post-deploy read-only evidence, then delete the branch.

## Safety and acceptance

- Production writes = 0 and deletes = 0.
- Supabase non-GET mutations are blocked; only auth and two existing read-only RPCs are permitted.
- No production data cleanup, session creation, pricing edits, secrets, schema, RLS or API changes.
- No landing-page changes; the 22:55 owner gate remains binding.
- Nusuk remains the reference; `parityStatus=not_signed_off`.
- `SKIPPED`, `OWNER_BLOCKED`, and `NOT_OBSERVED` are not PASS.
- The evidence must be pinned to the exact production SHA and bundle; natural error not observed means WIRD-14 remains PARTIAL.
