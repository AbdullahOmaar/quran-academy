# OS-209 — meeting provider demo preflight

**Purpose:** make the meeting-provider portion of the 2026-12-15 customer demo repeatable without inventing meeting details or changing live configuration.

**Scope:** acceptance/runbook only. This document does not authorize a database migration, account creation, secret change, meeting-link change, merge, or deployment.

## Evidence already present in the repository

Reviewed against `main` at `e763105f868d3dc6325c2a8b70b835100ee45b7a`.

- `supabase/migrations/20261214020000_os209_meeting_provider.sql` adds the persisted `meeting_provider` contract for sessions and validates the provider/link pair.
- `supabase/tests/os207_operation_authorization.sql` covers valid Zoom and Google Meet persistence and rejects a provider/host mismatch.
- `apps/web/src/App.tsx` supports Zoom and Google Meet URL validation. The existing client-side eligibility helper rejects completed/cancelled sessions and makes a join action eligible only from 15 minutes before the scheduled start through the scheduled duration.
- `apps/web/src/lib/sync.tsx` selects `meeting_provider` with session rows and maps it into the workspace session model.
- `apps/web/scripts/scenario-flow.mjs` exercises both provider selectors and verifies that invalid links are not persisted in the demo fixture.
- `apps/web/scripts/language-direction.test.mjs` asserts that invalid meeting URLs are not exposed as join actions and that availability is explained separately.

These are source/test findings, **not** proof of a live authenticated customer session or a working owner-configured meeting URL.

## Customer-demo preflight

Only the owner supplies or approves real demo identities and the actual meeting URL. Never put credentials, tokens, secret values, or an unredacted meeting URL in this repository, screenshots, issue comments, or logs.

1. **Identity and assignment**
   - Owner confirms the real demo student, teacher, and admin accounts are ready.
   - Confirm the student is actively assigned to the selected teacher/session.
   - Do not use a fixture-only role switch as evidence of live authentication.

2. **Session configuration**
   - Admin selects the actual provider (Zoom or Google Meet).
   - Admin enters the owner-provided URL for that provider.
   - Confirm the scheduled session has the intended student, teacher, date, time, duration, and online/hybrid mode.
   - Do not create a synthetic URL to make the join button appear.

3. **Before the join window**
   - Open the same session as the assigned student and teacher.
   - The real join URL must remain undisclosed before the eligible window.
   - The UI should show a clear not-yet-available state, not a raw URL or a dead link.

4. **Eligible window**
   - At the permitted time, verify the server-side eligibility check and assignment authorization before revealing the join action.
   - Verify the provider-specific label matches the configured provider.
   - Verify the student and teacher see only the session they are authorized to access.

5. **Terminal states**
   - A completed or cancelled session must not expose a join action.
   - An invalid URL or provider/host mismatch must fail closed.
   - If the owner has not supplied a valid URL, demonstrate the explicit unavailable state; do not claim that live joining was verified.

## Acceptance record

| Check | Pass condition | Evidence to capture |
|---|---|---|
| Provider selection | Zoom and Google Meet are selectable for online/hybrid sessions | Redacted 390px admin screenshot |
| Provider validation | A URL for the wrong host is rejected | Automated test output; no real URL in artifact |
| Persistence contract | The selected provider and matching URL are stored together by the authorized operation path | Disposable/local database test output; no hosted write for this preflight |
| Assignment | Only the assigned student and teacher can reach the session join flow | Authenticated role evidence from the real demo accounts |
| Timing | Link is hidden before eligibility and available only after server verification | Before/eligible-window screenshots with URL redacted |
| Terminal state | Completed/cancelled sessions have no join action | 390px screenshot or Playwright assertion |
| Missing owner setup | UI remains fail-closed and explains the missing link | Redacted screenshot |

## Demo safety boundaries

- Keep PR #147 open, clean, green, and unmerged until the owner completes the customer demo.
- Keep #145 frozen and do not modify it.
- Do not change workflow triggers to manufacture CI runs.
- Do not merge or deploy before the demo.
- Do not mutate hosted Supabase data, policies, migrations, auth users, storage, secrets, or meeting URLs as part of this preflight.
- Do not change pricing or demo-account decisions; those belong to the owner.
- No guardian role, no filters, and no new navigation. Preserve the Nusuk-inspired app bar (avatar, notifications, language); keep forms closed by default and use a named Bottom Sheet for any new compact form. A genuinely crowded workflow belongs on a separate page.

## Current blocker

Repository evidence proves provider validation and fixture coverage. The live demo remains blocked until the owner confirms real role accounts, active assignment, a scheduled session, and the matching real provider URL. This PR does not configure or claim any of those owner-controlled items.
