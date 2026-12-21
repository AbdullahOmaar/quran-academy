# Follow-up plan — repair the post-#316 SPA drawer gate

Date: 2026-12-21 EET
Repository: AbdullahOmaar/quran-academy
Single active branch: feat/wird-live-role-mushaf-sync-2026-12-21
Base: main after PR #316 merge 5590643741bd45c2f19cd2fecf0a2b5f9d3bef1a

## Original drawer diagnosis and implementation
The previous post-deploy run failed logout because the old helper depended on DOMMatrixReadOnly.m41. PR #318 replaced that with observable drawer usability: open state, visible/pointer-enabled style, in-viewport geometry, settled animations, timeout diagnostics, real pointer click, and exact same-document route assertion. Regression tests and branch workflow allowlisting were added.

## New evidence from head 3ea2299dad3853afb2d3a755665f5a4bdd7e908e
Run 50770090035 reached authenticated role screenshots but the role capture steps failed. The uploaded nusuk-theme-matrix/summary.json records the student Supabase Auth /auth/v1/token request returning HTTP 504 on all three attempts (attempts 1–3), with zero screenshot evidence and zero browser runtime errors. This is an upstream transient gateway/service failure, not evidence of bad credentials or a drawer geometry defect. The downstream route audit and Nusuk theme matrix also failed as a consequence of missing authenticated sessions. Official Nusuk reference assets were captured successfully.
The same workflow remains active through the Bottom Sheet audit and has not yet reached its class lifecycle / two-session Mushaf proof steps. The separate build workflow remains active. No failure logs have been fabricated and no gates have been waived.

## Planned next change — resilience without weakening acceptance
1. Preserve the exact HTTP 200 success requirement, exact authenticated user ID/email match, route checks, all screenshot assertions, and all downstream live proofs.
2. Keep each Auth request timeout at 30 seconds. Expand only the bounded retry budget for transient network failures and HTTP 5xx (including 504) from 3 to 5 attempts, with capped exponential backoff and honor a valid Retry-After response header where present. Do not retry 4xx/invalid credentials, and do not treat retries or exhausted attempts as success.
3. Record each attempt's HTTP status or network failure and sanitized Retry-After/backoff diagnostics; never log credentials, tokens, session IDs, or user data.
4. Add deterministic unit coverage: retry 504 then accept only HTTP 200; exhaust 5 consecutive 504s as failure; fail fast on 401/403; retry network failure; honor bounded Retry-After; preserve exact auth identity assertions in callers.
5. Keep the same single branch and PR #318. Run npm run check, npm run build, GitGuardian, and full live-production-qa on one exact head. Do not remove/skip any gates, use continue-on-error, or mark skipped work green.
6. Merge FIFO only when all mandatory checks are green on one exact head. Verify automatic deployment and inspect the live site. Distinguish Supabase upstream availability from application readiness; if 504 persists after bounded retries, report blocked and do not claim authenticated proof.

## Safety
No paid services, browser credit top-ups, workflow gate weakening, credentials exposure, database/schema/RLS changes, or #200 work. No direct main writes. Keep deployment automation enabled.
