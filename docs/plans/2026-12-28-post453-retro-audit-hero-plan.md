# Post-#453 production readback, retrospective evidence audit, and public hero copy verification

Date: 2026-12-28
Base SHA: `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`
Branch: `docs/post453-retro-audit-hero-2026-12-28`
Status: inspection-first; no production mutation.

## Goal

Produce one exact-head, reviewable evidence record for the post-#453 release and the requested historical evidence audit. Confirm the public hero's copy mechanism from source and live proof. Do not change the landing-page design or copy unless the source proves unintended rotation/variant behavior.

## Pre-change inspection findings

- GitHub main points to merge commit `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`; the #453 merge commit message is present on main.
- Cloudflare deploy run and post-deploy public read-only 390/1440 run are available on that exact SHA; the post-deploy log records exact version/bundle parity and public checks.
- #446 is titled as an owner-cleared single-active-PR gate. The workflow and contract test contain an exact owner clearance marker, but the #446 PR body itself does not contain that marker; the title is not treated as proof that #446 itself received owner clearance.
- PRs #447–#452 each have a top-level exact-head Boss PASS comment; the audit will bind each PASS to its SHA and preserve the limits and debts in its own comment.
- Codex comments 8149314249 and 8149315120 on #452 are bot status/quota events, not a detailed code finding or a PASS.
- #425 adds a lazy-loaded teacher postponement triage UI; the audit will classify its source and build chunk separately from the initial bundle and from live production evidence.
- The current HomePage hero is a fixed Arabic/English JSX branch controlled by the explicit persisted locale selector. No timer, randomizer, rotating-copy component, or hero variant selector was found in the inspected HomePage source.

## Scope and files

1. `docs/evidence/post453-postdeploy-retro-audit-hero-2026-12-28.md`
   - Exact #453 merge SHA and deployment/live evidence.
   - #446 owner-clearance source verdict.
   - Per-PR #447–#452 exact-head PASS coverage and evidence limits.
   - Codex comment classifications.
   - #425 teacher-triage and bundle fingerprint classification.
   - Hero mechanism finding and explicit no-change decision.
   - Named debts where source evidence is absent or historical proof is incomplete.
2. `.github/workflows/live-production-role-mushaf.yml`
   - Classify this documentation/audit branch as workflow-only so the required live QA job runs read-only and skips all authenticated/production-write paths.
   - Do not add this branch to any authenticated-read allowlist, demo credential selector, or production-write allowlist.
3. `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`
   - Assert this exact branch is workflow-only and explicitly excluded from authenticated `LIVE_DEMO_*` access.
4. This plan remains the first commit on the branch.

## Acceptance

- `main` and the post-deploy `/version.json` must both identify `9c52a1ab8ac99c381eb86b2e3246da8cfba0bf16`.
- Production Home and `/login` at 390 and 1440, dynamic admin plans 40/55/70, quick-access visibility only, no authentication, no raw backend error, no public Home mascot, zero production writes/deletes.
- Historical PASS entries must cite exact PR, comment ID, and reviewed SHA. No claim is inferred from a title, bot message, or an older head.
- Hero copy is considered intentional locale selection only if source shows a fixed Arabic/English pair and no time/random/variant rotation. If that is confirmed, record it and leave app UI unchanged.
- Required CI gates must be terminal SUCCESS on one exact PR head. SKIPPED is not SUCCESS.
- Keep PR Draft until Boss independent PASS on the exact head. No Ready transition or self-merge.
- Roadmap remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk remains `not_signed_off`; #200 untouched.
- No production writes, no `LIVE_DEMO_*`, no deployment, no pricing/schema/RLS/secrets changes, no landing redesign, no unapproved content, no bundle cap increase or assertion weakening.

## Out of scope

- No live authentication, session creation/reuse, postponement decision, file upload, production cleanup, or Supabase mutation.
- No changes to hero copy/design unless the investigation disproves the current fixed-locale implementation.
- No map promotion or Nusuk sign-off.
- No changes to deferred PR #200.
