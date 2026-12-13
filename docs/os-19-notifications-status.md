# Group 5 / item 19 — notifications persistence

Status: transplanted onto main 308fb383; replacement PR pending exact-head CI and responsive screenshot verification.

## Existing behavior verified in the app
- Admin can compose a notification to all academy users or one selected student/teacher.
- The app bar shows a notification bell, unread indicator, popover, and a mark-as-read action.
- Before this branch, the list and readBy state were stored in browser-local state, so delivery/read state was not shared across devices and authenticated users.

## Implemented on this branch
- Adds tenant-scoped quran_academy.academy_notifications and per-account quran_academy.academy_notification_reads.
- Broadcast uses a null recipient email; a direct notification stores the selected person's account email.
- Authenticated reads are limited by active academy membership and recipient email; academy admins can read the academy history.
- Only academy admins can create notifications.
- A read receipt is unique per notification and authenticated user; a recipient cannot mark an unrelated notification read.
- Authenticated app shell loads server notifications and writes read receipts; admin composer inserts server-side and refreshes the app shell.
- Demo/non-Supabase mode retains the existing local demo behavior.

## Validation and explicit gaps
- Database CI adds a structural RLS/read-receipt contract test; exact-head run must pass before claiming green.
- No live Supabase migration or real-account send/read test has been run; no Project Ref or academy ID has been supplied.
- The original 67-task source does not expose the full acceptance criteria for item 19. This slice preserves the currently implemented in-app behavior and makes its persistence tenant-aware; it does not assume push, email, SMS, browser push delivery, templates, scheduling, or retry requirements.
- Recipient mapping uses account email because the existing UI person selector exposes email but the available domain-person schema does not provide a stable person-to-membership mapping in this task slice.
- Cross-device and multi-role live verification remain open.

No task is closed. No merge, deployment, or hosted migration without owner approval.


Main reconciliation: PR branch includes main d48585f as a second parent in merge commit 79ce9d3; no force-push or dropped commits. The app-bar avatar navigation/order correction is being carried on this branch as well. Exact-head CI must be rerun after the correction.


CI repair follow-up: corrected literal escaped newline and template-literal characters accidentally introduced in AppShell/AdminNotifications, and aligned the menu smoke assertion with the current `mobile-toggle` control. Exact-head CI and 390px screenshot artifact are pending on this commit.
