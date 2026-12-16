# وِرد أكاديمي — Release health and rollback runbook

## Scope and safety

This runbook covers Cloudflare Pages static deployments only. It does not roll back Supabase schema, migrations, Edge Functions, authentication, storage, queue state, or user data. Database recovery requires a separately approved owner procedure.

## Identify the current release

1. Open the deployed admin surface and read the small release indicator.
2. Fetch `/version.json` from the deployed origin and record `version` and the full `sha`.
3. Compare the SHA with the intended `main` commit and the successful `Deploy wirdacademy` workflow run.
4. Record the Cloudflare Pages deployment ID and timestamp from the Pages dashboard.

If the SHA is `unknown`, do not claim deployment parity; inspect the Pages build environment for `CF_PAGES_COMMIT_SHA` and rerun the normal automatic deployment.

## Component health

- Static app: `/version.json` and the deployed app shell must return HTTP 200.
- Supabase Auth / REST: **BLOCKED-OWNER** until a read-only health endpoint and safe public probe policy are approved. Never expose service-role credentials.
- Edge Functions: **BLOCKED-OWNER** until the owner approves a non-mutating health endpoint for each function.
- Monitoring provider, retention, ingestion destination, and monthly budget: **BLOCKED-OWNER**. No paid SDK or remote event transmission is configured.

## Roll back the frontend

1. Identify the most recent known-good Cloudflare Pages deployment and verify its exact source SHA.
2. In Cloudflare Pages, use the deployment rollback/republish action for that prior deployment. Do not change GitHub branch protection or disable automatic deployments.
3. Wait for Cloudflare to report deployment success.
4. Verify `/version.json` matches the known-good SHA and `/`, `/login`, and the 390px Arabic/English smoke suite pass.
5. Record the failed SHA, restored SHA, deployment IDs, and verification evidence.

## Stop conditions

- Never run database rollback from this runbook.
- Never restore old static bundles against a changed database schema without an explicit compatibility check.
- Never mark Supabase or function health green when only the static app probe passed.
- If the prior deployment cannot be matched to a SHA, mark rollback **BLOCKED** and ask the owner before proceeding.