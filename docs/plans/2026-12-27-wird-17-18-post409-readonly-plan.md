# Plan — WIRD-17/18 post-#409 authenticated schedule-readiness evidence

Date: 2026-12-27
Base: `f7b61bcd985ca584d582f5e4d5f7aeddc06e57f3`
Branch: `qa/wird-17-18-post409-schedule-readiness-2026-12-27`

## Goal
Run the existing authenticated, read-only WIRD-17/18 schedule-readiness audit on the current post-#409 release and its PR preview. Capture student and teacher home/calendar/classes readiness at 390×844 and 1440×1000. This is a distinct follow-up evidence batch; it does not repeat #406, #407, #408, or the WIRD-11 profile batch in #409.

## Inspection findings
- #409 is merged as `f7b61bcd985ca584d582f5e4d5f7aeddc06e57f3`; automatic Cloudflare deployment is verified at that exact SHA and bundle `/assets/index-C3EThIAR.js`.
- The existing `apps/web/scripts/wird-17-18-schedule-readiness-live.mjs` already performs authenticated student/teacher capture at 390 and 1440, pins `version.json` and the bundle, asserts role-aware waiting states, no fabricated meeting links, no horizontal overflow, no raw backend errors, no mutating requests, and zero writes/deletes.
- The current workflow routes that audit only for two older branch names. This new branch must be added consistently to PR UI/UX classification, the explicit read-only write-guard exclusions, the WIRD-17/18 batch-mode selector, and the post-deploy merged-PR resolver. No general workflow behavior is to be weakened.
- #17 still requires an owner-assigned real upcoming teacher session for lifecycle proof. #18 still requires the owner-designated postponement session and explicit production-write opt-in for persistence proof. Both remain owner-gated; no synthetic session, meeting link, postponement request, decision, or write is allowed.

## Planned changes
1. This plan as the first branch commit.
2. `.github/workflows/live-production-role-mushaf.yml`: route this exact branch through the existing WIRD-17/18 read-only audit on PR preview and post-deploy; retain write opt-out and all existing assertions.
3. `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs`: assert the new branch is consistently classified as UI/UX-only/read-only and post-deploy-resolved, and that the existing exact-SHA 390/1440 schedule audit remains wired.
4. Add a post-merge evidence readback only after inspecting the exact merge-SHA artifact.

## Validation and acceptance
- Focused Node contract tests, validate, both builds, GitGuardian, and live-production-qa must all be SUCCESS on one exact PR head before merge; SKIPPED is not success.
- Live audit must cover student and teacher at 390 and 1440 with exact release SHA/bundle, no runtime errors, no raw backend leaks, no fabricated links, no overflow, and zero production writes/deletes.
- Preserve the exact screenshots and JSON records from CI artifacts.
- Keep the map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED unless the stated acceptance criteria are fully met. WIRD-17 and WIRD-18 remain PARTIAL/BLOCKED-OWNER if there is no real owner-provided session.
- Nusuk remains `parityStatus=not_signed_off`; #06/#07 owner requirements remain unchanged.
- No landing-page edits, price edits, mascot behavior changes, schema/RLS/secrets changes, production data changes, class/session creation, or cleanup. #200 remains deferred and untouched.
