# WIRD — owner-reported Mushaf opening failure (390px)

Date: 2026-12-21
Base: main at ecb3d1bc2355793109f4ee9c295b0e69df3e334a
Working branch: fix/live-g3-spa-navigation-2026-12-21 (existing canonical PR #316 only)

## Inspection before implementation
- The lesson detail route deliberately rendered `LiveMushafPanel` only under `!isAdmin`; an admin opening a class detail had no Mushaf control at all.
- `LiveMushafPanel` accepted only teacher/student roles and subscribed to the teacher/student private Realtime channel.
- Existing checkpoint read policy allows admin read-only access, while admin is not a Realtime publisher/subscriber for the private teacher/student channel. Admin must therefore use persisted checkpoint polling only.
- The current CI live proof is blocked: production Auth returned no HTTP response in the role-matrix run, and the authenticated Mushaf proof lacks owner-designated `LIVE_DEMO_MUSHAF_SESSION_ID`. This is not evidence that teacher/student reader is broken or fixed.
- Browser Use and TinyFish interactive sessions are unavailable due insufficient credits. No login or record mutation was attempted.
- Preserve the licensed, build-verified Quran.ws Hafs QVP assets and same-origin loading; do not bypass corpus gates, invent session IDs, or weaken RLS.

## Implementation plan
1. Add the existing reader to admin lesson detail as read-only, with the exact lesson/session context.
2. Extend the reader role type to admin; skip private Realtime subscription for admin and use the existing persisted checkpoint read/poll path while the sheet is open.
3. Keep all page navigation and word publishing teacher-only. Admin must never write checkpoints or broadcast.
4. Preserve teacher/student Realtime behavior, student read-only follow behavior, bottom-sheet stacking above the bottom bar, and the public landing page unchanged.
5. Add/adjust source contract tests for admin visibility, read-only role, polling, and teacher-only publishing.
6. Run build/check and CI on the exact PR head. Require fresh green required checks before merge.
7. Verify the deployed SHA/bundle and capture a 390px admin lesson screenshot after deployment. Authenticated student/teacher sync proof remains blocked until the owner supplies the designated disposable Mushaf session ID.

## Explicit exclusions
- No changes to public landing page, prices/packages, Supabase URL/secrets/RLS/migrations, automatic deploy, triple quick-login, deferred PR #200, or publishing/Boss workflow.
- No Nusuk images copied. Nusuk all-screen sample remains a separate approved design batch after the urgent Mushaf issue.
