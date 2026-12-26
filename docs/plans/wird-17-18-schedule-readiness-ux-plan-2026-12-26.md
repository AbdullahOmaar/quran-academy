# WIRD-17/18 — Schedule readiness and rescheduling UX plan

Date: 2026-12-26  
Base: `main` at `1fc613e08943c463c983d0a066d96e9ffd648d7c`  
Branch: `feat/wird-17-18-schedule-readiness-2026-12-26`

## Why this product batch

The post-deploy read-only audit passed on the pinned production release, but WIRD-17 remains owner-blocked because no real upcoming teacher-assigned session is visible. The live UI currently falls back to short generic copy in the teacher home card and calendar. WIRD-18 remains partial because the owner-designated postponement session and explicit production-write opt-in are absent. The student postponement form is correctly unavailable when there is no planned session; this batch must explain that state clearly rather than fabricate a session or enable a write.

## Product scope

1. **Teacher schedule readiness (WIRD-17)**
   - Replace the generic no-class sentence in the teacher home "Today's classes" card with a designed, localized waiting state.
   - Make the teacher calendar's no-upcoming-session state distinguish "no session assigned yet" from "no class on this selected date".
   - State clearly that the academy must assign a real class before lesson details or a verified meeting link can appear.
   - Preserve the existing calendar controls, route navigation, and verified meeting-link gate. Never show or invent a meeting URL.

2. **Student schedule readiness**
   - Improve the student home "Next class" empty state and the student classes page so a learner can tell whether no class has been assigned or simply no class is upcoming.
   - Keep previous/completed class history visible and separate from the upcoming empty state.
   - Preserve the existing rule that only a real planned class can expose the postponement request form.

3. **Rescheduling readiness (WIRD-18)**
   - Improve the no-eligible-class state in the student postponement panel with concise next-step guidance and a path back to the calendar.
   - Preserve the existing future-date/time and schedule-conflict checks, pending-request duplicate guard, and server-side atomic request contract.
   - Keep teacher and admin request queues localized and status-readable; do not change approve/reject behavior or request persistence.

4. **Shared presentation**
   - Reuse the approved internal Wird empty-state/mascot components and existing app design tokens; do not invent a new visual system.
   - Preserve the shared Bottom Sheet policy: short forms use a sheet rising from above the bottom navigation, with internal scrolling and the bottom bar visible/pressable; crowded forms use a dedicated page.
   - Keep the landing page untouched. Mascot art remains inside the app only.
   - Do not change package prices or admin-managed pricing behavior.

## Explicit exclusions / owner gates

- No production writes, deletes, session creation/reuse, meeting-link creation, attendance, assessment, homework, postponement submission/decision, or account mutation.
- Do not attempt to resolve WIRD-17 by creating a teacher session.
- Do not attempt WIRD-18 persistence proof without the owner-designated `LIVE_DEMO_POSTPONEMENT_SESSION_ID` and explicit `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` approval.
- #06 (raw in-app Nusuk 390 screenshot) and #11 (writable non-production test environment) remain owner blockers; do not claim parity sign-off or writable-flow proof.
- Keep the 29-item map at 20 proven / 7 partial / 2 blocked unless new independent evidence justifies a change. Keep `parityStatus: not_signed_off`.

## Implementation sequence

1. Add this plan as the first branch commit.
2. Inspect the existing teacher home, teacher calendar, student home/classes, and student postponement states; identify the smallest reusable role-aware empty-state component.
3. Implement the localized product UI without changing persistence or schedule logic.
4. Add focused source-contract tests for role-specific copy, no-session/no-meeting-link behavior, and the existing postponement eligibility guard.
5. Add a focused post-deploy read-only Playwright audit for student and teacher schedule readiness at 390×844 and 1440×1000, pinned to the exact deployed SHA and bundle; assert no horizontal overflow, no raw backend text, no fabricated meeting link, and zero mutating requests.
6. Retain the existing authenticated three-role 390/1440 route matrix and the student/teacher/admin Bottom Sheet matrix as mandatory CI gates; those matrices continue to cover the admin role and sheet interactions without production submissions. Preserve the existing Arabic/English and light/dark comparison workflow; do not downgrade its coverage.
7. Run all required CI checks on one final head. Fix any failure at its root on this branch; do not weaken assertions or use retries/allowlists.
8. Open one PR only after the implementation and tests are complete. Merge only when validate, both builds, live-production-qa, and GitGuardian are SUCCESS on the same exact head SHA. After merge, verify automatic Cloudflare deployment and post-deploy live evidence.

## Acceptance criteria

- Teacher and student see a clear, localized waiting state when no real upcoming class is assigned.
- A real lesson detail or meeting link is never fabricated or exposed from an empty state.
- Student postponement is clearly unavailable until a real planned class exists; the form remains governed by the existing shared sheet/page policy.
- Teacher/admin rescheduling queues continue to show accurate empty/pending/approved/rejected states without raw errors.
- No landing-page, pricing, mascot-animation, database-schema, or production-data changes.
- Read-only UI evidence passes at 390 and 1440 for all relevant roles; WIRD-17/18 evidence classifications remain partial where owner data is still missing.
