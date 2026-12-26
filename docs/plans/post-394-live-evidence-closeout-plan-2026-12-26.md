# Plan — post-#394 live evidence and Nusuk closeout

Date: 2026-12-26
Base main SHA: `95b3dff531b8e79f160d9165207bcd30e05197cf`
Branch: `docs/post394-live-evidence-closeout-2026-12-26`
Scope: evidence-only; no application runtime or production data changes.

## Preflight evidence inspected

- PR #394 merged at 2026-12-26T09:10:58Z; merge commit/main SHA `95b3dff531b8e79f160d9165207bcd30e05197cf`.
- The only open PR is deferred #200. No other work branch/PR is active.
- Cloudflare Pages project `wird-academy-demo` serves `https://wirdacademy.pages.dev`, production branch `main`; deployment `ee8c7a02-e230-4673-977d-270507388f55` completed build and deploy SUCCESS on exact SHA `95b3dff531b8e79f160d9165207bcd30e05197cf`.
- Post-merge build run `51926374605`: SUCCESS, including `npm run build`, `npm run check`, and responsive/Bottom Sheet validations.
- Post-merge deploy run `51926374760`: SUCCESS.
- Post-merge live-filled-demo run `51926400385`: SUCCESS; exact bundle parity and live home/login captures at 390/1440.
- Post-deploy live-production QA run `51926802490`: SUCCESS with explicit status `passed_with_external_dependencies`; exact expected/deployed SHA matched and bundle `/assets/index-CMAM8f74.js` returned HTTP 200.
- Authenticated role matrix: 94 route/viewport captures, student/teacher/admin at 390 and 1440, no runtime errors.
- Bottom Sheet matrix: 18 evidence records; authenticated role context, 390/1440, zero runtime errors; plan editor save action not invoked.
- Natural WIRD-14/WIRD-28: six authenticated role/viewport captures, loading and empty observed, natural error not observed; production writes/deletes 0/0.
- Bottom-nav end-scroll: student 44.75px, teacher 49.25px, admin 15.63px clearance at 390px.
- Public plans read from admin-managed source at 390/1440: 8/40 USD, 12/55 USD, 16/70 USD. No price editing or save.
- Official Nusuk comparison remains directional store-asset comparison only; parity remains `not_signed_off`.

## Goal

Record the exact post-#394 Cloudflare deployment and read-only live evidence in a durable readback and append the same facts to the canonical 29-item ledger without promoting any item. Preserve the owner gates and ensure this evidence-only branch is forced UI/UX-only in pre-merge and exact-merge post-deploy QA.

## Files

1. Add `docs/evidence/post-394-readback-2026-12-26.md` with merge/deploy/build/live QA identifiers, exact bundle, responsive role evidence, Bottom Sheet results, plan read/no-save evidence, natural-state limits, all skipped/owner-blocked flows, and 0/0 production writes/deletes.
2. Append a post-#394 addendum to `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`; preserve 20 PROVEN / 7 PARTIAL / 2 BLOCKED and `parityStatus=not_signed_off`.
3. Update `.github/workflows/live-production-role-mushaf.yml` to route this exact branch through existing read-only live QA, exclude it from production-write opt-in, classify it UI/UX-only, and preserve post-merge WIRD-22/WIRD-28/natural-state/quick-access evidence routes. Do not weaken assertions or enable writes.
4. Extend `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` with an exact branch contract for pre-merge and post-merge routing and the write opt-out.

## Checks

- Focused workflow contract tests.
- Full `npm run check` and `npm run build` through CI.
- Require validate, build x2, GitGuardian, and live-production-qa SUCCESS on the same final PR head; SKIPPED is not success.
- Inspect live QA job steps and artifacts; require exact deployed SHA/bundle parity, responsive role and Bottom Sheet evidence, and 0 production writes/deletes.
- After merge, verify exact main SHA, Cloudflare deployment source SHA/build/deploy, live origin, bundle/version marker, and post-deploy QA.
- Any failure is diagnosed from its own run/job logs and fixed on this branch only.

## Fixed constraints and owner gates

- No app/runtime, landing, schema, RLS, migration, secret, session, class, attendance, assessment, homework, postponement, avatar-upload, price, or cleanup changes.
- No production writes/deletes. No admin price save.
- Dynamic package prices remain admin-managed, never hardcoded.
- Forms retain the existing Bottom Sheet contract: from below the bottom bar, bar visible/pressable, internal scrolling; crowded forms remain pages.
- Nusuk remains the ready-made UI/UX reference; no from-scratch design and no parity sign-off.
- #06 remains owner-blocked pending raw in-app Nusuk 390px screenshot.
- #11 remains owner-blocked pending a non-production writable test environment.
- #07 needs owner-approved source tokens; #14/#28 lack a naturally observed backend error; #16 needs the owner-designated Mushaf session/two-account proof; #17 needs a real assigned teacher session; #18 needs the owner-designated postponement session; #25 remains an owner authorization decision.
- Keep the canonical 29-item total unchanged unless an exact acceptance criterion is met by suitable evidence.
- PR #200 is deferred and must not be changed, merged, or closed.


## Codex review triage added during failure repair

- Added `docs/evidence/codex-review-triage-393-394-2026-12-26.md` before merge. Both PR discussions contain a failed Codex review summary and an explicit usage-limit comment, but no actionable inline finding, file, line, or proposed correction. Both are rejected as actionable code findings (operational review failures), and neither is treated as Codex approval. CI/GitGuardian remain separate required gates.
- The #395 check failure was traced to four overly specific assertions that required standalone shell `if` statements. The workflow uses grouped OR conditions containing the exact branch and the intended read-only flags. The test now asserts branch+flag presence without requiring a shell formatting shape; workflow logic and safety gates are unchanged.
