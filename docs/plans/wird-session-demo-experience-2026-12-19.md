# Wird session and public demo experience — execution plan

**Base:** `50c2d5198efe73a877fd7af881a373c9f864b60d`  
**Branch:** `feat/wird-session-demo-experience-2026-12-19`  
**Scope:** one PR; reuse existing Wird/Nusuk surfaces and canonical records. No parallel lesson page, no new role, no price edits, no hosted data mutation.

## Audit findings

1. `SessionDetailPage`, `TeacherQuickActions`, attendance receipts, recitation assessments, homework, admin read-only view and the server-verified meeting join RPC already exist. Extend them; do not rebuild.
2. `TeacherQuickActions.updateSession` currently changes `sessions` only in React state. The canonical offline-operation allowlist currently contains only `session.schedule`, `attendance.mark`, and `recitation.submit`; there is no server-authoritative start/complete operation. The `sessions` table does not grant teachers direct UPDATE. Do not treat local status changes as persisted.
3. The meeting RPC returns `server_now` and returns `join_url` only when the assigned authenticated student/teacher is eligible. Its release window is 15 minutes before `starts_at`. The UI currently shows status copy but does not render the approved blurred countdown preview.
4. The public homepage already calls the canonical active-plan RPC and has a friendly empty/unavailable fallback. The latest production screenshot captured the loading state before it settled; update the live screenshot check to wait for a settled published/empty state. Do not hardcode plans or prices.
5. The public header still renders a text `EN/عربي` pill; replace it with the existing outline language icon and accessible label, consistent with the app shell.

## Implementation slice

- Add a server-time-derived, monotonic countdown to the meeting card. Before the 15-minute window, show only a decorative blurred placeholder and countdown; do not put a URL in DOM, accessibility text, logs, or clipboard. Show the actual join action only when the server RPC returns eligible.
- For authenticated users, remove the local-only success path for Start/End. Until an approved server transition RPC exists, show a calm `قريبًا` state instead of changing local session status. Keep local fixture simulation isolated to unauthenticated demo fixtures only.
- Keep attendance and recitation writes receipt-backed. Require attendance before enabling recitation scoring. Allow attendance only inside the existing planned/active session time window in the UI; the server operation still remains the authority for role and roster.
- Keep teacher/student/admin information architecture: teacher controls only, student sees their own records, admin is read-only.
- Replace the public header language text pill with an icon-only accessible control.
- Make live-home screenshot capture wait until public plans are either loaded as real cards or have reached the designed empty/unavailable state. Preserve dynamic admin-managed pricing and the existing friendly fallback.

## Explicit server gate

A durable Start/End action needs a new server-authoritative transactional operation/RPC and a corresponding database/worker contract. No such operation exists in the current allowlist. This PR will not invent a direct REST update, widen teacher table permissions, or apply a hosted migration. Authenticated Start/End stays `قريبًا` until the owner authorizes that narrow backend change.

## Acceptance

- 390px and 1440px, Arabic RTL and English LTR, light and dark.
- Countdown derives from RPC `server_now` plus monotonic elapsed time, never device wall-clock time.
- No join URL before server eligibility; admin never receives a join action.
- Authenticated Start/End never claims a local-only state change was saved.
- Attendance and assessment remain server-receipt-backed; assessment requires attendance.
- Student cannot view another student's result; admin cannot author teacher assessment.
- Bottom Sheets remain closed by default, anchored above the bottom nav, with internal scrolling and no bottom-nav occlusion.
- Public plans are sourced only from the active admin-managed RPC; no hardcoded prices. Screenshot records either published cards or the designed empty/unavailable state, never a captured loading spinner.
- Exact-head CI, live production role/mushaf QA, no increase to the existing JavaScript budget.
