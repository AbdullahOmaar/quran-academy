# Plan — post-#482 exact-main live read-only verification

Date: 2026-12-29 (EET)
Repository: AbdullahOmaar/quran-academy
Base/main SHA: 98afdddd60e49a1df618478dbb0f0896dd19db16
Branch: docs/post482-live-readonly-evidence-2026-12-29
Scope: one documentation-only Draft PR. No application, workflow, database, configuration, pricing, or production-data changes.

## Preflight and eligibility decision

- PR #482 is merged as squash commit 98afdddd60e49a1df618478dbb0f0896dd19db16; main points to this exact commit.
- Automatic Pages deployment run 52485499092 is terminal SUCCESS.
- Exact-main public live read-only workflow run 52485531887 is terminal SUCCESS and targets this exact SHA.
- Main TypeScript build run 52485499195 is currently IN_PROGRESS and must be polled to terminal; do not infer build success from deploy or live QA.
- Only open PR is #200, explicitly deferred and untouched. No other execution PR/branch is active.
- Re-read the controlling partial audit `docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md`. No partial item other than excluded WIRD-14/WIRD-17 is safely eligible: #06/#07/#11 are owner-gated; WIRD-28 needs natural owner-authenticated production state; WIRD-18 needs a designated real request/session and explicit production-write approval. No fixture, invented session, synthetic error, or unapproved write may substitute.
- Therefore this batch uses the oldest safe evidence debt: exact post-#482 main-to-production public read-only verification. This does not advance or promote any product item.

## Goals

1. Keep main pinned to 98afdddd60e49a1df618478dbb0f0896dd19db16; confirm PR #482 merge, deployment run 52485499092, live workflow 52485531887, and main build 52485499195 independently.
2. Poll run 52485499195 to terminal and inspect its jobs/steps. Record exact result; pending, skipped, or failed is not success.
3. Inspect run 52485531887 job logs and artifacts. Verify exact `version.json` SHA/version and served bundle; Home and `/login` at 390px and 1440px; approved hero; dynamic admin-managed prices (read-only); role-button visibility only; no raw backend errors; runtime/console arrays and strict-console flag separately.
4. Confirm the read-only boundary from the exact live evidence: no authentication, production writes/deletes, or Supabase mutations. Distinguish read-only catalogue RPC POSTs from mutations.
5. Record any skipped/owner-blocked authenticated flows explicitly. Do not claim role journeys, Nusuk parity, or strict-console success without their own evidence.
6. Re-read main/head and exact PR checks before publishing one complete exact-head package; keep Draft and stop for Boss's independent verdict.

## Planned files

1. This plan file, committed first before collecting or writing the new evidence record.
2. `docs/evidence/post-482-live-readonly-verification-2026-12-29.md` — exact merge/deploy/build/live proof, artifact references/hashes, eligibility fallback, limitations, and preserved boundaries.

No app/source, workflow, design, landing, pricing, database/schema/RLS, secrets, account, or repository-setting changes.

## Validation and acceptance

- Confirm all evidence refers to exact main SHA 98afdddd60e49a1df618478dbb0f0896dd19db16; no mixed-head artifacts.
- Main build, deployment, and live observation are separate results. The PR's own required checks must later be terminal SUCCESS on one exact PR head; SKIPPED is never PASS.
- Verify `version.json` and bundle SHA from the live workflow, and review actual 390/1440 Home/Login evidence and canonical live prices.
- State strict-console enforcement only if the explicit strict flag proves it; empty console arrays alone are not a strict pass.
- Preserve zero production writes/deletes and zero Supabase mutations; do not authenticate or activate role buttons.
- No map promotion: 20 PROVEN / 7 PARTIAL / 2 BLOCKED. WIRD-14/WIRD-17 remain PARTIAL. Nusuk remains `not_signed_off`.
- PR remains Draft. No Ready transition, assistant-authored PASS, self-merge, or post-package push. Stop for Boss's exact-head verdict.

## Preserved owner boundaries

- #200 remains deferred and untouched.
- Nusuk is the ready-made UI/UX reference, not a from-zero redesign.
- Forms remain Bottom Sheets; crowded flows remain separate pages.
- Admin-managed prices remain dynamic; no commercial edits.
- Landing page remains unchanged; no public mascot.
- No production writes/deletes, auth/session changes, cleanup, Supabase mutations, migrations, schema/RLS, secrets, account, or repository-setting changes.
