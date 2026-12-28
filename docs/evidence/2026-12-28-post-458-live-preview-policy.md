# Post-#458 live baseline and local preview namespace policy

## Baseline
- Expected deployed production SHA: `aab74df4ad8347ee25d555e50c07c69e562aea3f`.
- The deployment workflow for that exact SHA completed successfully (run 52342901293).
- The PR's live-production-qa run must independently confirm the deployed SHA, Home/Login captures at 390px and 1440px, hero and public 8/12/16-session packages priced 40/55/70, no public mascot, no raw runtime/backend errors, no production mutations, and no populated `LIVE_DEMO_*` values. This file is updated with exact artifact/run identifiers after the PR run completes.

## Preview eligibility
- One no-permissions preflight checks `pull_request`, base `main`, exact same-repository head full name, and an approved namespace prefix.
- Approved prefixes: `qa/`, `fix/`, `feat/`, `feature/`, `test/`, `evidence/`, `review/`, `docs/`, `chore/`.
- Forks, missing head repository metadata, other events/bases, and all other prefixes fail before checkout, secrets, or the credential-bearing QA job.
- Local candidate previews consume only `VITE_ACADEMY_DEMO_MODE` and `VITE_ACADEMY_QUICK_ACCESS` from the preflight output. `VITE_ACADEMY_DEMO_ACCESS` is explicitly `false`.
- Every approved local-preview prefix is denied production-write authorization even if it appears in the owner-managed exact allowlist with approval reference and opt-in secret. The separate owner exact-match gate remains required outside preview namespaces.

## Negative coverage
- Same-repository approved prefix accepted.
- Fork repository rejected.
- Unapproved prefix rejected.
- Non-main base and non-PR event rejected.
- Demo-access locked.
- No preview namespace receives production-write authorization.

## Boundaries
No landing-page changes, no #200 changes, no production writes/deletes, no `LIVE_DEMO_*` use, no changes to bundle ceilings or required CI gates. Evidence map remains 20/7/2 and Nusuk remains `not_signed_off`. Owner blockers #06/#07/#11 and #438/#439 remain untouched.
