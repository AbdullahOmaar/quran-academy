# Protected-route session restore gate — 2026-12-29

## Baseline and source inspection

- Base: `main` at `74cad8e4296266361660b408cd39f88f14594578` (post-#499).
- Only open PR before this batch: deferred #200. It remains untouched.
- `apps/web/src/App.tsx` initializes `booting=true`, and when Supabase auth is configured starts `restoreAcademySession()` asynchronously in an effect. Until it resolves, `user` is initially null on a full document reload.
- The three protected top-level routes currently mount `RoleRoute` with `user` and role only. `RoleRoute` immediately returns `<Navigate to="/login" replace/>` whenever `user?.id` is absent. It does not consult the existing `booting` state. Thus a protected deep-link can redirect before the pending restore resolves.
- `restoreAcademySession()` already distinguishes a verified identity from a missing/invalid session by returning an identity or null; no Supabase auth behavior needs changing.
- Existing `auth-restore-gate.test.mjs` covers stale restore versus manual login and local-demo identity preservation, but not route-level boot/restore decisions.

## Goal

Keep a direct reload of a protected route in a deliberate loading state while session restoration is pending. After restoration, render the requested role route only for a valid matching identity; send expired/missing sessions to login; preserve role mismatch routing.

## Implementation

1. Add a tiny pure route-decision helper with four outcomes: loading, login, role-home, and render.
2. Pass the existing `booting` flag into all three `RoleRoute` instances and consult the helper before any redirect. While loading, show the existing branded `AcademyLoader` with an accessible status label.
3. Extend the existing auth restore gate test to exercise a full-reload sequence with a valid session, an expired session, and no session. Assert that both invalid-session cases remain loading until restore completes and only then resolve to login; valid matching identity resolves to render.
4. Keep the existing manual-login generation guard and local-demo behavior unchanged.
5. Add the helper test to the already-wired `auth-restore-gate.test.mjs`; no package-script changes are needed.

## Files

- `apps/web/src/App.tsx`
- `apps/web/src/lib/auth-route-guard.mjs` (new)
- `apps/web/src/lib/auth-route-guard.d.ts` (new TypeScript declaration)
- `apps/web/scripts/auth-restore-gate.test.mjs`
- This plan and a post-merge evidence record.

## Acceptance and verification

- Unit tests cover pending restore + valid session, expired session, and absent session, including the before/after transition.
- Source contract confirms all student/teacher/admin protected routes receive `booting` and use the same route decision helper.
- Existing auth generation/local-demo tests remain.
- Run the complete app `npm run check` and `npm run build` locally where available, then exact-head CI: build×2, validate×2, live-production-qa, preview eligibility, GitGuardian, and all applicable required guards. SKIPPED is not PASS.
- Capture a candidate preview deep-link reload in CI if an eligible fixture can be used without production auth or writes. Do not invent QA credentials; owner-blocked #06/#07/#11 and dedicated QA account remain owner dependencies.
- After the merge/deploy owner authorizes it, verify production read-only; no production login, account/session creation, Supabase mutation, or cleanup in this batch.

## Explicit exclusions

- No changes to public landing, prices/packages, admin-managed pricing, Bottom Sheets, forms, database/schema/RLS/RPC, secrets, production data, or auth credentials.
- Nusuk remains the UI/UX reference and `not_signed_off`; no redesign or sign-off.
- Evidence map remains 20 proven / 7 partial / 2 blocked; no upgrade without live evidence.
- #200 and owner blockers #06/#07/#11 remain untouched.
