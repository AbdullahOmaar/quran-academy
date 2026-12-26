# Wird teacher recitation form integrity — 2026-12-26

## Pre-change inspection

Base: `main` at `42cd67837a41941d9009cd011f3b0cdb542fdfba` (post-#399 production release).

Inspected:
- `apps/web/src/App.tsx` — `TeacherQuickActions`, recitation draft state, target-change effect, `canSaveRecitation`, and the existing `lesson-bottom-sheet`.
- `apps/web/scripts/lesson-detail-contract.test.mjs` — current assertions cover the Bottom Sheet/receipt contracts but do not assert a required teacher note, blank passage defaults, or reset of all recitation draft fields.
- `apps/web/scripts/scenario-flow.mjs` — fixture-only multi-student lesson flow and existing guard against unauthenticated attendance/recitation writes.
- `docs/os-225-session-during-after-design.md` — approved reference contract for required teacher note, optional homework, no unsaved assessment carry-over when switching students, and short-task Bottom Sheets.
- `docs/ui-ux-reference-nusuk.md` and official Nusuk assets — existing design reference; reuse existing components and spacing, do not redesign from scratch.

### Verified defects in current source

1. Recitation draft initializes with sample passage values (`سورة الفاتحة` and `الآيات 1 – 5`) and a preselected result (`جيد جدًا`) instead of requiring the teacher to choose the passage and result.
2. The teacher-note field is labelled optional in the UI and `canSaveRecitation` does not require a non-empty note, contrary to the approved OS-225 contract.
3. On `session.id` or `attendeeId` change, the reset effect clears note/homework and pending feedback but leaves passage, type/result, and the four score drafts intact. This can carry an unsaved assessment into another student's form.

These are source-level gaps; no production writes or production data changes are needed to fix or verify them.

## Planned scope (one branch / one PR)

- Keep the existing `TeacherQuickActions` and its current `lesson-bottom-sheet`; do not create a new lesson page or replace the UI.
- Initialize surah and verse range as empty strings and require an explicit result selection; no invented sample passage or preselected assessment result.
- Make the teacher note required in both languages: accessible visible label, required input semantics, and a trimmed non-empty value in `canSaveRecitation`. Keep next homework optional.
- On session/student target change, clear every unsaved recitation draft field (type, result, surah, range, note, homework, memorization, tajweed, fluency, focus), pending state and feedback. Keep the saved attendance status re-derived from the selected student's saved record.
- Preserve server-acknowledgement/idempotency behavior. Do not create local success, do not bypass `checkRecitationReceipt`, and do not change canonical operation payload or database schema.
- Preserve the existing Bottom Sheet contract: opens only on explicit action, sits above the visible bottom navigation, scrolls internally, and never hides/disables the bottom bar. If later flows become multi-stage/crowded, route them to a page rather than nesting sheets.
- Keep prices/packages admin-managed and unchanged; no commercial activation or hard-coded price changes.
- Preserve designed `قريبًا` states for dormant features; no raw backend errors.
- Do not touch the landing page or mascot. No QR certificates.
- Keep the four student learning-insight features already delivered in #398 (today's wird/streak, 30-juz map, recurring-mistake focus, monthly summary); do not duplicate them or fabricate progress.

## Regression/evidence plan

1. Extend `lesson-detail-contract.test.mjs` to assert blank passage defaults, required teacher note, optional homework, and complete target-scoped draft reset.
2. Extend the fixture-only teacher lesson scenario in `scenario-flow.mjs`: open the existing recitation sheet; prove blank note blocks save after the other required fields are populated; prove a filled note satisfies the note-specific gate; switch to another participant and prove all unsaved fields reset; switch back and confirm no local/remote write was created. Do not click a real save action.
3. Keep existing server-backed receipt tests unchanged and green.
4. Run validation, both required builds, GitGuardian, and live-production QA on the exact same head. No skipped required check counts as success.
5. After merge, verify the Cloudflare deploy and `/version.json` exact merge SHA; verify Home/Login, student/teacher/admin at 390 and 1440, Bottom Sheets and bottom navigation. Live QA remains read-only; no production session, attendance, assessment, homework, Mushaf or cleanup writes.

## Explicit non-scope / owner gates

- No session lifecycle state-machine rewrite, migration, new API, new meeting URL, or production write.
- No real assigned-class/assessment proof requiring missing owner-provided session IDs.
- #200 remains deferred and untouched.
- Nusuk parity remains `not_signed_off`; this batch reuses the reference and does not claim sign-off.
- Existing evidence map is not upgraded without new evidence.

## Acceptance

One branch and one PR only. Merge only when every required check is green on the exact PR head (including both builds and live-production QA); skipped checks are not success. Then delete the merged branch, verify the deployed merge SHA, and record a live PASS/FAIL with artifact evidence.
