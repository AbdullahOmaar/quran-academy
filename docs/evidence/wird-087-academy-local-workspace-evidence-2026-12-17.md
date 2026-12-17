# WIRD-087 — academy-local workspace dates evidence

Base commit: `8f3d60886ab243193bc7643ad51e041dfb6798c9`
Branch: `fix/wird-087-academy-local-workspace-dates`

## Scope completed

- Persistent role shell topbar date uses the academy timezone.
- Notification timestamps use the academy timezone.
- Student/teacher/admin profile post dates use the academy timezone.
- Admin attendance timestamps use the academy timezone.
- Teacher "today" sessions are keyed to the academy-local date; if timezone is not yet available, no device-local date is substituted.
- Admin operations "today" panel no longer silently falls back to the browser timezone; it shows an explicit configuration status.
- Date-only schedule labels are formatted as UTC calendar dates so browser timezone cannot shift the calendar day.

## Validation

This file is populated with exact commit SHA, workflow run, deployment ID, and artifact links after CI and production verification complete. Do not treat source contracts or local fixtures as authenticated production proof.

## Proof boundaries

Authenticated production role routes remain BLOCKED-OWNER until the six LIVE_DEMO_* credentials are supplied. PR #200, Worker closeout items, Mushaf source/license, pricing activation, WIRD-048/050/051, WIRD-061, WIRD-062, and WIRD-071 remain out of scope.
