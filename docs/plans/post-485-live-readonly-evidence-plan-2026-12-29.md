# Plan — post-#485 live release verification and partial eligibility

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `048e328d490229d7a236fab9852696ba5e59705e`
Branch: `docs/post485-live-readonly-evidence-2026-12-29`
Scope: one documentation-only Draft PR; no product, workflow, database, or production mutation.

## Goal

Record exact-main post-#485 deployment and live public read-only verification. Reassess the remaining PARTIAL items, excluding WIRD-14 and WIRD-17 as directed, for genuine safe progress. If none is eligible, close only the newest safe evidence debt.

## Preflight findings and selection

- PR #485 was owner-approved on its exact head and squash-merged to main as `048e328d490229d7a236fab9852696ba5e59705e`; GitHub main branch API independently resolves to this full SHA.
- The only open PR observed is deferred #200; it remains excluded and untouched.
- Automatic Cloudflare Pages deploy run [52505066792](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52505066792) completed SUCCESS on the exact main SHA.
- Post-deploy public read-only readiness run [52505110550](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52505110550) completed SUCCESS; its `live-filled-demo` job checked out the same exact SHA.
- Live job log reports `version.json` version `2.0.0`, `expectedSha=deployedSha=048e328d490229d7a236fab9852696ba5e59705e`, served bundle `/assets/index-D--jf9YD.js` HTTP 200, and exact local/live bundle SHA-256 parity `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`.
- Home and `/login` were captured at 390px and 1440px; Arabic RTL, approved hero, three admin-managed public plans, and public route raw-backend-error checks were observed. No authentication, role activation, production writes/deletes, or Supabase mutations occurred.
- Console/runtime arrays were empty for the readiness run, but `strictConsoleErrors=false`; do not claim strict-console pass. Authenticated role routes, admin Bottom Sheet, Mushaf two-account sync, and postponement lifecycle remain `BLOCKED-OWNER`.
- The separate exact-main TypeScript build run [52505066763](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52505066763) was still IN_PROGRESS at preflight. Its completed steps included build, check, evidence/archive guards and multiple preview audits, but the responsive profile screenshot/shell-geometry step remained active; record only its terminal result if later observed.
- The controlling partial-item audit `docs/evidence/post-478-live-readonly-and-partial-gate-2026-12-29.md` was re-read. Excluding WIRD-14/WIRD-17:
  - #06/#07 require owner-supplied raw Nusuk in-app reference/token source; current store artwork is not equivalent evidence.
  - #11 requires owner-authorized account and safe non-production media target for the complete upload/save/reload trace.
  - WIRD-18 requires a designated existing real postponement request/session and explicit owner approval for production persistence; none may be created or decided here.
  - WIRD-28 still requires natural authenticated loading/empty/error state evidence from owner-managed identities; local fixtures, public-only captures, and induced errors are not substitutes.
- No remaining non-excluded PARTIAL item is eligible for genuine safe advancement under current owner boundaries. Do not invent test identities or records, weaken evidence requirements, or promote a classification.
- Selection: one safe evidence debt — exact-main post-#485 deploy/live read-only verification and artifact provenance. Documentation only; no product implementation or evidence-map promotion.

## Files

1. This plan, committed first before the evidence record.
2. `docs/evidence/post-485-live-readonly-and-partial-gate-2026-12-29.md` — exact main/deploy/live SHA, version/bundle parity, viewport/plan observations, artifacts and digests, read-only limits, partial eligibility decision, and preserved project boundaries.

## Verification and acceptance

1. Reconfirm main remains `048e328d490229d7a236fab9852696ba5e59705e`.
2. Record deploy and live-readiness terminal results on that exact SHA, with their distinct evidence classifications.
3. Inspect the live job log for version.json, bundle parity, Home/Login at 390/1440, RTL, approved hero, live dynamic plans, raw backend error and mutation boundaries.
4. Record the exact terminal state of the separate main TypeScript build if observed before the PR evidence package; do not mix CI/build, deploy, and live observations.
5. Confirm only the two planned documentation files changed; create one Draft PR only.
6. Wait for every required exact-head PR check to reach a terminal result on one unchanged SHA. Publish one exact-head evidence package, then stop for Boss's independent verdict.

## Preserved boundaries

- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; no classification promotion.
- WIRD-14 and WIRD-17 remain PARTIAL.
- Nusuk remains `not_signed_off` and the ready-made UI/UX reference; no greenfield redesign or parity claim.
- Forms remain Bottom Sheets from beneath the visible/pressable bottom bar with internal scrolling; crowded flows remain separate pages.
- Prices remain dynamic from admin-managed records; no hardcoded or changed prices.
- Landing page remains unchanged; no public mascot.
- No production authentication, writes/deletes, session/customer mutation, cleanup, Supabase mutation, migrations, schema/RLS, secrets, account changes, price edits, or repository settings changes.
- #200 remains deferred and untouched.
- Keep the PR Draft. No Ready transition, assistant-authored PASS, self-merge, or push after the exact-head evidence package.
