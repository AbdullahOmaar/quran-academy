# Plan — post-#480 live verification and trusted Boss verdict workflow proof

Date: 2026-12-29 (EET)
Repository: AbdullahOmaar/quran-academy
Base/main SHA: 582d133c709ede0067899991f56ed2257322c723
Branch: docs/post480-trusted-verdict-live-proof-2026-12-29
Scope: one documentation/evidence-only PR. No application, workflow, repository settings, database, or production-data changes.

## Preflight and candidate eligibility

- Main is 582d133c709ede0067899991f56ed2257322c723; PR #480 is merged. The only open PR is deferred #200, which is excluded and remains untouched.
- Re-read the latest partial-item eligibility record on main. It concludes that no partial item can be advanced safely under current exclusions:
  - WIRD-14/WIRD-28 need natural authenticated production state and owner-managed LIVE_DEMO credentials; fixtures are not a substitute.
  - WIRD-17 needs a real owner-assigned upcoming teacher session.
  - WIRD-18 needs a designated real postponement session/request and explicit owner production-write approval.
  - #06/#07/#11 are owner-gated; #438/#439 are excluded.
- Therefore do not invent a product defect, generate a session, authenticate, submit/decide postponements, or promote any map item.
- Fallback: address the oldest safe evidence debt created by #480 itself — live operation of the trusted pull_request_target + issue_comment verdict path on a subsequent PR. #480's bootstrap/unit tests did not prove this post-merge trusted path end-to-end.

## Goal

1. Verify post-#480 main/production SHA, automatic deploy, live version.json, Home/Login at 390px and 1440px, no raw backend errors, and read-only production boundaries.
2. On this PR, record the actual trusted gate behavior in order:
   - without a Boss verdict: named Boss verdict record check concludes FAILURE and a non-draft PR would be returned to Draft;
   - after a new top-level owner PASS comment naming this exact full head SHA: issue_comment automatically refreshes the same exact-head check to SUCCESS without manual rerun.
3. Record check-run names/IDs, workflow/run IDs, and exact head SHA without mixing evidence across heads.
4. Document the required-check/#200 exception conflict and a safe owner decision proposal without changing repository settings.

## Planned files

1. This plan — first branch commit, before the evidence record.
2. docs/evidence/post-480-live-and-trusted-verdict-gate-2026-12-29.md — production proof, candidate eligibility decision, gate event sequence, exact run/check IDs, repository-policy conflict, and unchanged evidence boundaries.

No source, workflow, app/UI, pricing, landing, Supabase, schema/RLS, secret, or repository-settings file is in scope.

## Validation and acceptance

- Verify the post-#480 deploy and read-only live job are terminal SUCCESS on 582d133c709ede0067899991f56ed2257322c723; inspect the readiness artifact and job logs.
- Open exactly one Draft PR from this branch.
- Observe and record the trusted gate's negative check before the verdict; verify the exact check_run name, external ID, full head SHA, run ID, and Draft guard behavior.
- Wait for Boss to independently post a top-level PASS marker for this PR and exact full SHA. Do not author or infer that verdict.
- Confirm the issue_comment workflow run completes automatically and updates the same Boss verdict record check run to SUCCESS on the unchanged SHA, with no manual rerun.
- All required non-verdict checks must be terminal SUCCESS on the same exact SHA; SKIPPED is never PASS. If the owner verdict is not posted, or the trusted refresh does not occur automatically, report the gate proof BLOCKED and do not claim a green exact-head bundle.
- Keep PR Draft; no Ready transition, no assistant PASS, no merge, no branch deletion.

## Safety and owner boundaries

- No production authentication, writes/deletes, cleanup, customer/session mutation, price edits, or Supabase mutations.
- No landing-page changes; no public mascot.
- Preserve Nusuk as not_signed_off; preserve WIRD-14/WIRD-17 as PARTIAL; evidence map stays 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- #200, #06/#07/#11, #438/#439 remain out of scope.
- Reuse Nusuk as the UI/UX reference; no redesign from zero. Existing forms remain Bottom Sheets above persistent navigation; crowded flows remain separate pages. Prices remain dynamic from canonical admin-managed records.
- Do not change branch protection or required status checks in this PR.