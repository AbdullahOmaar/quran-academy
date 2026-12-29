# Protected-route session restore gate — 2026-12-29

## Baseline and source inspection
- Base: `main` at `74cad8e4296266361660b408cd39f88f14594578` (post-#499).
- Only open PR before this batch: deferred #200; untouched.
- `App.tsx` initializes `booting=true` and starts `restoreAcademySession()` asynchronously when Supabase auth is configured. On a full reload of a protected deep link, `user` begins null while restoration is pending.
- The three protected top-level routes pass `user` and role to `RoleRoute`, but not `booting`. `RoleRoute` immediately redirects to `/login` when `user?.id` is absent. This is the race: it treats an unresolved initial state as a confirmed logged-out state.
- `restoreAcademySession()` already returns a verified identity or null for invalid/missing sessions. No Supabase behavior needs changing.
- Existing `auth-restore-gate.test.mjs` covers manual-login invalidation and local-demo identity preservation, but not the protected route's initial loading decision.

## Goal
During a protected-route reload, render a designed loading status until session restoration settles. Render only a valid matching role identity; redirect expired/missing sessions to login after restore; preserve role mismatch routing.

## Implementation
1. Add a small pure route-decision helper: loading, login, role-home, render.
2. Pass existing `booting` state to all three `RoleRoute` instances. Use the existing branded `AcademyLoader` while the route decision is loading.
3. Extend the existing auth-restore test to execute the helper across reload transitions for a valid session, expired session, and absent session; verify login redirect happens only after restore settles.
4. Preserve the existing restore-generation guard and local-demo behavior.
5. No package-script change: the existing `auth-restore-gate.test.mjs` is already in `npm run check`.

## Files
- `apps/web/src/App.tsx`
- `apps/web/src/lib/auth-route-guard.mjs` (new)
- `apps/web/src/lib/auth-route-guard.d.mts` (new)
- `apps/web/scripts/auth-restore-gate.test.mjs`
- This plan and a post-merge evidence record.

## Acceptance
- Unit tests cover pending restore + valid identity, expired session, and absent session, including before/after transitions.
- Source contract confirms student/teacher/admin routes all receive `booting` and use the same decision helper.
- Existing manual-login generation and local-demo tests remain.
- Full `npm run check` and `npm run build` locally where available; exact-head CI must reach terminal green for build×2, validate×2, live-production-qa, preview eligibility, GitGuardian, and applicable guards. SKIPPED is not PASS.
- Candidate preview deep-link reload may be tested without production auth/writes if the existing fixture supports it. Do not invent QA credentials; owner blockers #06/#07/#11 and dedicated QA account remain owner dependencies.
- No production login, account/session creation, Supabase mutation, or cleanup.

## Exclusions
No landing, prices/packages, admin pricing, forms/Bottom Sheets, schema/RLS/RPC, secrets, or production-data changes. Nusuk remains the UI/UX reference and `not_signed_off`; evidence map remains 20 proven / 7 partial / 2 blocked. #200 and #06/#07/#11 remain untouched.
