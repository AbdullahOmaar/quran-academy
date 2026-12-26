# Student lesson readiness + calendar discoverability — plan-first batch

**Base/main:** `14431fd8c97e9203af885654337c7aa32223f316` (PR #405 merge)
**Branch:** `feat/student-lesson-readiness-2026-12-26`
**PR:** one PR on this branch only.
**Production writes:** prohibited. No session creation, attendance, assessment, homework, postponement, cleanup, schema, RLS, RPC or Supabase connector writes.

## 1. Audit findings

- #398 already shipped the authenticated student learning-insights panel, today's Wird, streak, monthly aggregates, and top-two recurring teacher-selected error categories.
- #404 already changed “ركّز على” to the student's top two recurring categories and added a local PNG preview/share/download for “شهرك في وِرد”. No QR is included.
- #405 is now merged and deployed at `14431fd8c97e9203af885654337c7aa32223f316`; the 30-juz map uses the documented default Hafs ranges and only approved assessment evidence.
- The #403 calendar change selects the next upcoming student session when today has no class. However, once a student taps an empty calendar date, the selected-day panel still only says “لا توجد حصص في هذا اليوم”; there is no direct path back to the next upcoming session from that empty-day state.
- The reported 27 Dec 10:00 EET session appeared in the academic profile but not in the calendar. The prior single permitted read-only Supabase query was denied; that one-time allowance is consumed. Do not retry or broaden access. Profile and calendar both receive the same filtered `mySessions` collection in `StudentPage`; profile lists up to eight by date, while `CalendarView` displays only the selected date. This points to a discoverability gap, not proof that a production row is missing.
- `SessionDetailPage` already shows the selected lesson, Quran reader, session details and the assessment linked to that exact session. For a planned upcoming session, the student has no concise “prepare for this lesson” surface that combines the latest assigned homework with the already-existing top-two recurring focus.
- The current top-two focus logic is centralized in `deriveStudentLearningInsights`; error reads are already student-scoped through `loadLearningAssessmentErrors(studentId)`, which selects only student-visible fields (`correction_plan`, `student_feedback`) and does not select private teacher notes.
- `DailyWirdCard` already selects the latest assigned homework using `selectLatestAssignedHomework` and marks it explicitly reviewed locally. Reuse that selector; do not create a parallel homework model or duplicate the daily-Wird action.
- Only open PR is deferred #200. Do not touch it. Evidence map remains 20 proven / 7 partial / 2 blocked; Nusuk parity remains `not_signed_off`.

## 2. Product scope

### A. “استعد لحصتك” on the student's planned lesson detail

- On a student-owned planned session detail page only, add a compact prep card immediately below the lesson header and before the existing reader/details.
- Show the earliest-due outstanding teacher-assigned homework from the existing RLS-scoped homework lifecycle view. Query by the current student ID and filter by the same ID again before display; never fall back to another student's assignment.
- Load the student's existing assessment errors through the current read-only, RLS-scoped loader; derive the top two recurring categories with the same helper/ranking as the student insights panel.
- Show only the latest student-visible correction plan and up to two passages per category. Never read or render private teacher notes, never use AI/audio analysis, and never include another student's records.
- Provide a link to the existing `/student/learning` route. The general Learning page does not duplicate the card. No new form, submission, local persistence, or database record is added.
- If the account is not authenticated or data is unavailable, show a designed “قريبًا” / safe unavailable state; never expose raw backend errors. If no homework or recurring focus exists, show an honest empty state.

### B. Calendar discrepancy — explicitly deferred

- No calendar/session filtering or display changes in this PR. The 27 Dec 10:00 EET profile/calendar discrepancy remains unverified as a production data fact because the single permitted read-only Supabase query was denied and its one-time allowance is consumed.
- Keep #403's existing next-upcoming default selection unchanged. Reopen this only with a new owner-approved read-only evidence path; do not retry the denied query or modify production session data.

## 3. Design and safety constraints

- Reuse the existing Nusuk-inspired `lesson-detail-card`, typography, spacing and button tokens. No new visual system.
- 390px and 1440px; Arabic/English; light/dark; no horizontal overflow.
- No new forms. If a future change needs a form, use the existing Bottom Sheet from beneath the persistent bottom bar, with internal scrolling; crowded flows become a page.
- Keep bottom navigation visible and pressable.
- Admin packages/prices remain dynamically sourced and unchanged.
- No landing page, mascot, pricing, QR, leaderboard, AI, or #200 changes.
- Any unavailable capability shows “قريبًا” or a clear designed retry state, never a raw backend error.
- All hosted reads remain student-scoped and read-only; no writes of any kind.

## 4. Implementation and verification

- Extract `deriveStudentRecurringFocus` from the existing insights derivation so the lesson prep card reuses identical top-two ranking and student-assessment scoping.
- Render `StudentLessonPrepCard.tsx` from `SessionDetailPage` only when `user.role === 'student'`, the session is `planned`, and the existing `mine` ownership check passes. Load homework with `loadLearningHomework(user.id)`, plus `loadLearningAssessments(user.id)` and `loadLearningAssessmentErrors(user.id)`; keep all calls read-only.
- Add contract tests for latest-homework semantics, student isolation, private-note exclusion, top-two ranking parity, no raw error rendering, and calendar shortcut conditions.
- Add browser assertions for student planned-session detail at both 390px and 1440px, verify no card on active/completed sessions or teacher/admin routes, and verify no duplicate card on the general Learning page.
- Merge only when validate, both builds, GitGuardian and read-only live-production QA are SUCCESS on the exact latest PR head. Skipped checks are not passes.
- After merge, verify Cloudflare deployment SHA and live bundle/version evidence, home/login, and authenticated student schedule/session routes at 390px and 1440px. Delete the merged branch only after closure.
