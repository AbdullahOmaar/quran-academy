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


## Demo execution card — role-by-role, 390px first

This is an operator checklist for the existing session and meeting controls, not a new product flow. Reuse the current session detail route and existing provider selector; do not create a second meeting form or navigation entry.

| Actor | Entry and expected view | Actions allowed | Must remain hidden/blocked |
|---|---|---|---|
| Admin | Open the existing session detail from the current schedule | Inspect session metadata; configure provider/link only through the already-authorized existing control | Student/teacher impersonation; assessment authoring; exposing a join URL as proof |
| Assigned teacher | Open the same assigned session from the teacher route | See provider label and join state; join only when the server confirms eligibility | Editing provider configuration unless current policy explicitly allows it; seeing unrelated sessions |
| Assigned student | Open own session from the student route | See provider label and eligible join action | Provider configuration, other students, raw URL before eligibility |
| Unassigned teacher or unrelated student | Direct-open the session URL | Receive existing denied/not-found behavior | Session metadata, provider URL, roster, or proof that a protected record exists |

### Visual and interaction contract

- Reuse the current session-detail layout and Nusuk visual language: compact hierarchy, semantic light/dark surfaces, restrained accent, consistent touch targets, and no decorative redesign.
- Keep the app bar limited to profile photo, notifications, and language; keep the hamburger separate. Do not add guardian entry points, filters, or role-switch controls.
- The provider selector is a short, single-purpose configuration action: if the existing control opens an overlay, use one named Bottom Sheet, closed by default, with one primary save action and explicit cancel. Do not open it automatically.
- If provider setup requires multiple stages, troubleshooting, or a long configuration review, move that work to a dedicated page; do not stack sheets or squeeze it into the session view.
- At 390px, the session identity, provider label, availability explanation, and primary eligible action must fit without horizontal scrolling. Respect RTL/LTR, safe-area insets, keyboard, focus, and visible save/error states.
- Before eligibility, render an explanatory unavailable state with no clickable anchor, no raw URL in visible text, and no URL exposed through client-rendered attributes. Do not treat a disabled-looking link as sufficient protection.

### Time and authorization truth

- The documented 15-minute lead window is a client-side presentation rule found in source; it is not authorization evidence. Server-side authorization and current session state remain authoritative for revealing/joining.
- Evaluate the scheduled instant using the canonical session timezone/time source. Do not compare browser-local wall-clock strings or trust a client countdown to grant access.
- Re-check assignment and session eligibility at the action boundary. A stale page, cached role, or previously rendered join control cannot preserve access after assignment/session changes.
- On denial, stale session, missing owner URL, invalid provider/host pair, or terminal session, fail closed and show the existing safe reason without echoing the URL.
- A successful provider setting save and a successful meeting join are distinct events. Do not label configuration as “meeting tested” unless the authorized role actually completed a real join; do not claim live verification from fixtures.

### Minimal demo evidence packet

Capture only redacted evidence and record the exact route, role, viewport, locale/theme, and observation time. Keep fixture and authenticated live evidence in separate folders/labels.

1. Admin session detail at 390px: provider label and configured/unconfigured state; redact URL.
2. Teacher session before eligibility: no join action/URL; visible reason.
3. Student session before eligibility: same safe behavior, scoped to own session.
4. Teacher and student during the eligible window: provider-specific join action appears only after server authorization; redact destination in screenshot and logs.
5. Completed/cancelled session: no join action.
6. Unassigned role direct URL: denied/not-found with no private session details.
7. If owner-controlled setup is unavailable, capture the fail-closed state and mark the live join check **BLOCKED — owner prerequisite**, not pass.

For every evidence item, record: `LIVE_AUTHENTICATED` or `FIXTURE_ONLY`, role, route, viewport (390px), locale, theme, timestamp, expected result, observed result, and artifact filename. Never include tokens, credentials, student personal data, or the unredacted meeting URL.

### Stop conditions

Stop the meeting portion of the demo rather than improvising if the owner-approved accounts, assignment, scheduled session, provider URL, or server-side authorization cannot be confirmed. Continue with the remaining demo using the existing unavailable-state explanation. No account repair, URL substitution, database write, policy change, or secret rotation is authorized by this runbook.
