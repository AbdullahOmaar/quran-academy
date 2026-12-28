# Live preview branch policy — plan (2026-12-28)

## Goal

Replace per-branch local candidate-preview Vite flag exceptions in
`.github/workflows/live-production-role-mushaf.yml` with one fail-closed
same-repository PR namespace policy. A qualifying PR may enable only the
existing local fixture flags `VITE_ACADEMY_DEMO_MODE` and
`VITE_ACADEMY_QUICK_ACCESS`; `VITE_ACADEMY_DEMO_ACCESS` remains explicitly
false. Forks and unapproved branch namespaces must be rejected before the
credential-bearing live-QA job starts.

No preview namespace may receive production-write authorization, even if its
branch is separately present in an owner-managed exact allowlist. Existing
authenticated read-only access remains an independent exact-branch owner gate.

## Approved local-preview namespaces

The initial approved branch prefixes are:

- `qa/`
- `fix/`
- `feat/`
- `feature/`
- `test/`
- `evidence/`
- `review/`
- `docs/`
- `chore/`

The PR head repository must exactly equal `github.repository`, and the PR base
must be `main`. No branch-name exceptions are added.

## Planned files

- `.github/workflows/live-production-role-mushaf.yml`: add a no-permissions,
  no-checkout eligibility preflight; make the live-QA job depend on it; replace
  per-branch preview expressions with its output; set demo-access explicitly
  false.
- `apps/web/scripts/production-write-allowlist.mjs`: deny production writes
  for every approved local-preview namespace before evaluating owner allowlist
  inputs.
- `apps/web/scripts/production-write-allowlist.test.mjs`,
  `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`,
  `apps/web/scripts/live-role-audit-contract.test.mjs`, and
  `apps/web/scripts/admin-pricing-mushaf-contract.test.mjs`: replace stale
  branch-specific preview assertions and add negative fork, prefix, demo-access,
  credential, and production-write assertions.
- `docs/evidence/2026-12-28-post-458-live-preview-policy.md`: record exact
  live-QA evidence and any limitations after the PR workflow runs.

## Verification

1. Live read-only QA against deployed base SHA
   `aab74df4ad8347ee25d555e50c07c69e562aea3f`: Home/Login at 390px and 1440px,
   approved hero, public 8/12/16-session prices 40/55/70, no public mascot,
   no raw runtime/backend errors, no authentication, zero production mutations,
   and zero populated `LIVE_DEMO_*` credentials.
2. Negative preflight tests: same-repository approved prefix accepted; fork
   rejected; unapproved prefix rejected; invalid base/event rejected; preflight
   has no token permissions, checkout, or secret access.
3. Preview tests: demo-mode and quick-access consume only the preflight output;
   demo-access is explicitly false; the candidate build step contains no
   `LIVE_DEMO_*` credentials.
4. Production-write tests: every approved preview prefix is denied even when
   exact branch, approval reference, and opt-in secret are supplied; the
   non-preview exact owner allowlist behavior remains intact.
5. Run existing complete validation/build workflows unchanged. Keep the initial
   JS gzip ceiling at 210000 bytes; no assertion or gate is weakened.
6. Verify truthful PR-body marker against the actual executable diff, publish
   exact-head evidence, and stop for Boss review. No Ready transition or
   self-merge.

## Explicit exclusions

No landing-page changes, no #200 changes, no production writes/deletes,
no `LIVE_DEMO_*` use, no secrets or schema/RLS changes, no owner-only blockers
(#06/#07/#11, #438/#439) touched. Evidence map remains 20/7/2 and Nusuk remains
`not_signed_off`.
