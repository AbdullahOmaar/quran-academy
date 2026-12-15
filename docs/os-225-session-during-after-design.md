# OS-225 — Session during/after experience design

**Status:** Design contract only; implementation intentionally gated until the demo is complete and the canonical task ledger is available.  
**Reference baseline:** #147 `SessionDetailPage`, current teacher/student role routes, existing teacher assessment flow, #148 Live Mushaf transport contract.  
**UI contract:** `docs/ui-ux-reference-nusuk.md` is authoritative. Reuse current Wird components and tokens; do not rebuild the lesson page.

## 1. Product outcome

A teacher can run a Quran lesson from one focused page, follow the reading, mark attendance, and record an individual assessment plus homework for each eligible student. A student sees the same lesson context and only their own feedback/homework. Admin schedules and monitors the lesson but does not impersonate the teacher or author a student assessment.

The page has two clear states:
- **During:** active lesson, live/selected Quran passage, participant context, attendance and recitation actions.
- **After:** completed lesson, per-student evaluation and homework, student-facing result and next assignment.

No guardian role or guardian route is introduced. Filters remain paused.

## 2. Reuse map — avoid duplicate product surfaces

| Existing source | OS-225 treatment |
|---|---|
| `SessionDetailPage` in `apps/web/src/App.tsx` | Extend this page; keep existing role guards and `mine` assignment check. |
| `TeacherQuickActions` | Extract/reuse attendance and participant selection logic; do not keep a second competing form. |
| Teacher completed-session evaluation flow (`saveAssessment`) | Move/reuse the same validation and scoring model inside the after state; preserve existing behavior until parity tests pass. |
| `MeetingJoinControl` and `verifyAcademySessionMeetingJoin` | Reuse unchanged. Join URL remains server-verified and hidden before eligibility. |
| #148 `LiveMushafPanel` / private broadcast contract | Integrate only when corpus and live authorization gates are satisfied; no parallel transport. |

## 3. Page information architecture

### Shared session header
- Back navigation to role calendar/classes.
- Session title, group, teacher, date, local time, duration and status.
- Timer/countdown using the existing session clock behavior.
- Meeting card uses the existing server verification state machine.
- Compact participant selector for teacher only; student sees their own identity and cannot switch students.

### During state — teacher
1. Quran reading surface occupies the primary content area.
2. Current surah and ayah range are visible above the text; current selected word/ayah has a restrained Wird highlight.
3. Participant strip shows each assigned student and attendance state.
4. Attendance and recitation controls open as named Bottom Sheets, closed by default.
5. Teacher can choose one participant, record attendance, then record the passage/result. Prevent duplicate submission for the same student/session unless an explicit edit flow is added.
6. Start/end actions obey existing server/session time rules. No client-only bypass.

### During state — student
1. Same session title, schedule, teacher and Quran passage.
2. Only the current student's attendance and reading context are visible.
3. No teacher controls, no participant switcher, no other student's notes or results.
4. Meeting join appears only after server eligibility; otherwise show the existing hidden/pending explanation.

### After state — teacher
- Summary of attendance and passage covered.
- One evaluation panel per eligible student, selected through a compact participant selector.
- Four independent 1–5 scores: memorization, tajweed, fluency, focus.
- Required short teacher note; optional homework field with a clear empty state.
- Save action persists an assessment tied to `sessionId + studentId + teacherId`.
- Show saved/unsaved state per student; switching student must never carry an unsaved assessment into another student's record.
- Completed assessment can be edited only through a deliberate, audited edit action; no silent overwrite.

### After state — student
- Read-only score breakdown, teacher note and homework for this student only.
- If no assessment exists, show a calm “not yet recorded” state.
- Homework is rendered as readable text with due date only if a real due date exists; never invent one.
- No access to another student's assessment, attendance, or homework.

### Admin
- Admin remains responsible for scheduling and roster assignment.
- Admin session detail is a read-only operational view: schedule, participants, status, attendance/assessment counts. No teacher evaluation controls and no meeting URL disclosure beyond the same verified join policy.

## 4. Quran surface — word-level preferred, honest fallback

### Preferred: verified word-level corpus
- Reuse the #148 corpus contract: stable word IDs, e.g. `riwayah:surah:ayah:word`, with explicit riwayah, provenance, version, checksum and license.
- Render supplied word records as discrete selectable tokens; do not derive word boundaries or IDs by splitting Arabic verse strings.
- Selecting a word highlights only that token and records a stable reference (surah, ayah, word ID).
- Teacher position broadcast uses the existing private per-session channel; payload contains only session-scoped Quran position and sequence metadata, never names, email, attendance, homework, or meeting URLs.
- If corpus provenance/license or authorization cannot be verified, disable word-level live mode and explain why.

### Safe fallback: ayah-level selection
- Render verified verse records as whole ayah blocks from an approved source, with surah/ayah labels.
- Tap/click selects and highlights the entire ayah; teacher can mark a start/end ayah range.
- Store only canonical surah/ayah coordinates and source/version metadata.
- Do not visually simulate word highlighting, tokenize strings, or invent a Quran corpus.
- This fallback is preferable to fabricated word-level behavior and still supports a useful classroom walkthrough.

## 5. Interaction and visual rules

- Follow current Nusuk reference patterns: compact hierarchy, dark/light semantic surfaces, restrained gold accent, outline icon family, consistent touch targets, and no decorative gradients.
- Keep the existing Wird typography and brand identity.
- Mobile 390px first: one-column content, no horizontal overflow, primary reading surface visible without a long preamble.
- Teacher actions and assessment forms use named Bottom Sheets; all sheets closed by default.
- Avoid dense tables. Use compact student cards/rows and clear selected states.
- Loading, no-session, no-corpus, not-yet-assessed, save-success, save-error, offline, and permission-denied states are explicit.
- English/Arabic labels must be localized; Quranic text and user-authored notes are not translated.
- Respect keyboard focus, accessible labels, contrast, reduced-motion preferences, and safe-area insets.

## 6. Data and authorization contract — no assumptions

Before implementation, inspect the current canonical schema and typed operation allowlist. Do not assume a new assessment operation exists.
- Assessment ownership: active assigned teacher for the session; target student must be enrolled in that session.
- Student reads only their own assessment/homework.
- Teacher reads only assigned session participants.
- Admin read access follows existing admin policy; admin cannot write a teacher's evaluation.
- Every write must be idempotent and scoped by session/student/teacher. A successful UI save requires server acknowledgement; local cache alone is not proof of persistence.
- Realtime broadcast is ephemeral presentation state, not the source of truth for assessment, attendance or homework.
- No meeting URL, personal profile data, or private notes in broadcast payloads.

## 7. Acceptance matrix

| Scenario | Expected result |
|---|---|
| Assigned teacher opens planned session | Header, participants, countdown and verified meeting state; no premature join URL. |
| Unassigned teacher opens session URL | Access denied/empty state; no participant or Quran data leak. |
| Enrolled student opens session | Own lesson view only; cannot switch participant. |
| Teacher marks attendance | Explicit selection and acknowledged save; attendance scoped to selected student. |
| Teacher selects a different student | All controls and saved state re-scope; no cross-student carryover. |
| Teacher submits assessment/homework | Four scores validated 1–5, required note, idempotent persisted result, correct student linkage. |
| Student opens completed session | Only own assessment, note and homework; other students remain invisible. |
| Word corpus unavailable/unlicensed | Ayah-level verified fallback or explicit unavailable state; no generated word segmentation. |
| Realtime disconnected | Local reading remains usable; clear disconnected indicator; no false “synced” claim. |
| 390px Arabic/English, light/dark | No horizontal overflow; primary action and reading surface remain usable. |

## 8. Delivery sequence

1. **Audit after demo:** confirm schema, typed operations, assessment persistence and exact session ownership rules.
2. **UX shell:** extend current SessionDetailPage with during/after sections and role-specific states; capture 390px references before coding.
3. **Assessment reuse:** consolidate existing completed-session form into the session page; test every student in a multi-student session.
4. **Quran reader:** word-level only with verified corpus; otherwise ship ayah-level fallback.
5. **Realtime:** connect #148 only after its conflict resolution, migration review, corpus provenance/license, RLS and two-role round-trip tests are green.
6. **Evidence:** teacher/student/admin role journeys, negative access tests, 390px AR/EN light/dark screenshots, exact-head CI and persisted read-after-write evidence.

## 9. Explicit non-goals and release gates

- The owner's 12:42 order supersedes the earlier pre-demo merge freeze: merge only after exact-head CI is green, and verify the automatic Pages deployment after each merge. This design PR does not apply migrations or change hosted data, auth/secrets, meeting URLs, prices, payment settings or demo accounts; those remain separately gated.
- No new guardian role, no filters, no public teacher profile, no self-booking.
- No invented Quran text, derived word IDs, or claims of live broadcast before the corpus and RLS gates pass.
- This document is a design contract, not implementation or proof of runtime behavior.

## 9. Shell and form behavior — final UI guardrails

- The shared app bar contains only: profile photo, notifications, and language switch. The hamburger/navigation menu remains a separate control and is not folded into the app-bar action cluster.
- Do not add role switching, guardian entry points, or filter controls to the session shell. Guardian is not a supported role in this product scope; filters remain paused.
- Every short action form (attendance, recitation note, assessment, homework) opens in a clearly named Bottom Sheet and is closed by default. No sheet opens automatically on page entry or role change.
- A Bottom Sheet must stay focused on one short task. If the flow requires multiple stages, a long list plus detail editing, or dense comparison across students, move that flow to a dedicated page rather than nesting/stacking sheets.
- On a multi-student teacher session, the selected student is explicit in the sheet title and persistent selection summary. Closing/reopening a sheet must not silently switch the target student. Changing the selected student clears only unsaved draft input; it must never overwrite another student's saved assessment.
- Keep one primary action per sheet, explicit cancel/close behavior, and a visible saving/saved/error state. Disable duplicate submit while a write is pending; retry uses the same operation identity where the existing typed-operation contract supports it.
- On 390px, sheets respect safe-area insets and keyboard visibility. If content no longer fits a focused sheet without awkward nested scrolling, promote it to a dedicated page.

## 10. Pre-implementation decision and evidence gates

- Confirm whether the existing completed-session `saveAssessment` path persists all four dimensions and the required note under the canonical typed operation; do not infer persistence from the current form's success toast.
- Confirm the canonical meaning of the session's Quran passage (planned range versus teacher's actual covered range) and preserve both separately if the domain requires it; do not overwrite the planned range with live cursor position.
- Confirm whether homework is a field on the existing assessment or a separate assignment entity before choosing the write path. Do not duplicate homework records.
- Confirm how a session with multiple teachers or a substitute teacher resolves the authorized evaluator; do not broaden assignment permissions by UI convenience.
- Confirm the current session state machine and timezone source for start/end actions; use academy timezone and server authority, not browser-local assumptions.
- For every write, capture the operation ID, canonical record ID, authenticated role and server acknowledgement in test evidence without exposing tokens or private student data.
- Required negative tests: direct URL access by unassigned teacher; student attempting another student's record; admin attempting to write an assessment; duplicate retry; stale session; and a student switching IDs in the request.
- Keep fixture/browser evidence clearly separate from authenticated live JWT/RLS proof. A passing local role journey is not a substitute for the latter.



## 11. State transition and action visibility contract

This section specifies presentation behavior without defining new persisted session statuses. The implementation must map these views to the canonical status values already present in the application; it must not add a parallel client-side state machine.

| Canonical session condition | Teacher view | Student view | Admin view |
|---|---|---|---|
| Planned / not yet active | Schedule, roster and eligible pre-session actions only | Schedule and own session context | Operational summary |
| Active / in progress | Reading, attendance and participant-scoped recitation actions | Reading and own session context; no write controls | Read-only live status |
| Completed | After-session summary, per-student assessment and homework | Own saved result or not-yet-recorded state | Read-only completion and counts |
| Cancelled / unavailable / inaccessible | Existing canonical explanation; no start/join bypass | Existing canonical explanation; no private data | Existing operational explanation |

- The exact labels and enum values come from the current canonical session model. The table's terms are UX groupings, not proposed database enum values.
- A browser clock, countdown reaching zero, route parameter, or optimistic local state never authorizes a session transition or meeting join.
- If the server says the session is not eligible, keep the join URL hidden and show the existing safe reason. Never expose a URL in page data, DOM attributes, logs, or broadcast payload before eligibility.
- The page must distinguish **planned passage** from **actually covered passage**. During the lesson, a live cursor is presentation state; it must not silently rewrite the planned range. Persist an actual range only through an existing, authorized write contract.
- Attendance, Quran position, assessment, and homework have separate save states. A successful save in one area must not make another area appear saved.
- For any pending write, keep the selected student and session identity visible, prevent duplicate taps, and preserve the existing operation identity on a supported retry. If the current typed-operation API cannot safely retry, show an actionable error rather than inventing a client idempotency mechanism.
- On a failed or timed-out write, retain the unsaved draft only in the current authorized view, clearly mark it unsaved, and never imply server persistence. On role change, session change, logout, or selected-student change, clear or re-scope drafts so they cannot be submitted against a different identity.
- Student result rendering must be read-only and keyed to the authenticated student's server-authorized record, not a client-selected student ID. Admin controls remain read-only even if the admin can inspect assessment summaries.
- If a teacher is removed from the assignment or a student is removed from the session while the page is open, the next server-authorized read/write must re-evaluate access; stale page state is not continued authorization.

### Focused 390px acceptance checks

1. With Arabic RTL and the keyboard open, the selected student's name, sheet title, primary action and close control remain visible and reachable above safe-area insets.
2. Opening and closing a Bottom Sheet never changes the selected student or session.
3. Switching students clears only the unsaved draft; the previously saved student's result remains associated with that student.
4. A slow save shows a pending state and blocks duplicate submission; a failed save shows an error and does not display a saved confirmation.
5. A student deep-linking to another student's result receives the existing denied/not-found behavior without leaking whether that record exists.
6. A completed session never shows active attendance/start controls; a planned session never exposes after-session assessment controls unless the canonical server state explicitly permits them.
7. At 390px in Arabic and English, all state labels wrap naturally, no horizontal scrolling is introduced, and the Quran reading surface remains the primary content.
8. Repeat the same checks in light and dark themes and capture screenshots with fixture evidence clearly labeled as fixtures.

These checks are design acceptance criteria only. They do not claim authenticated live JWT/RLS coverage, persistence, or deployment readiness.
