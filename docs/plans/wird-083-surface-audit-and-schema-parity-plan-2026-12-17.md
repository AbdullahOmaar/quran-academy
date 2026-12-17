# WIRD-083 — interactive calendar and notification acceptance plan

Date: 2026-12-17
Base: `main` at `b0fa7058e19e942d3e57d6892e40502bcd7e10f7`
Branch: `fix/wird-083-schema-parity`
Status: corrected audit plan, before implementation.

## Audit correction: schema baseline is intentional

The first pass noticed that `supabase/schema.sql` does not contain objects added by WIRD-053..057. Follow-up inspection of `supabase/README.md` and `.github/workflows/migrate.yml` establishes that this is intentional layering:
- `schema.sql` is the canonical clean-install bootstrap copy used by CI, not the fully migrated latest schema.
- Versioned SQL in `supabase/migrations/` is applied after bootstrap.
- The migration workflow is deliberately manual/opt-in during project transfer.
- `database-schema.yml` validates both the bootstrap and a separate clean ordered migration chain; the WIRD-053..057 contract is run after that migration chain.

Therefore the absence of WIRD-053..057 objects from the bootstrap alone is not a confirmed defect. No schema change will be made on that assumption. No hosted Supabase operation is authorized or needed.

## Confirmed gap: calendar interaction acceptance coverage

The calendar component implements day/week/month and list/calendar modes, but the existing browser scenario only captures the calendar route in the responsive matrix; it does not actually click through and assert all view transitions, selected-day behavior, or the list/calendar switch. Existing source-contract tests prove the control names and month-boundary clamp, but are not a browser behavior test.

The notification popover is geometrically checked at 390px by `bottom-sheet-visual.mjs`, and the unread dot is source-checked, but the end-to-end role scenario does not assert the empty-inbox state and bell open/close behavior.

This is a verification gap, not a claim that a runtime defect has already been reproduced.

## WIRD-083 scope

1. Add Playwright behavior checks to `apps/web/scripts/scenario-flow.mjs` at 390px for student, teacher and admin calendar routes:
   - switch month → week → day → month;
   - assert the corresponding calendar surface is present and the other view surfaces are absent;
   - select a visible month date and verify day view follows the selected date;
   - switch calendar/list and assert the active mode changes without route loss or horizontal overflow.
2. Add an admin notification empty-state interaction check:
   - with no notifications, the bell has no unread dot;
   - opening the bell shows the designed empty state, not a raw error;
   - Escape closes the popover and restores focus/normal navigation.
3. Reuse existing calendar, notification and Bottom Sheet implementations. Do not change product behavior unless a new failing assertion reproduces a specific bug.
4. Preserve the existing separate visual contract that checks social profile forms, admin notification form and notification popover against the 390px bottom navigation geometry.

## Already audited; no new defect confirmed

- Admin scheduling/group creation: academy-local date minimum, stable teacher/student IDs, future recurrence generation, all-or-nothing conflict rejection and provider URL validation are present. Scenario flow exercises actual group/session creation and meeting-provider input validation.
- Teacher assessment per student: the form selects a completed session and student participant; source contract requires attendance present/late, and scenario flow verifies the assigned roster and session-linked assessment workflow.
- Student/teacher profile/social/playlist: existing 390px `profile-social.mjs` covers posts, intro video, playlist and invalid URL rejection. The shared `FormPresentationPolicy` assigns each compact profile disclosure to the full-width Bottom Sheet; the dedicated `bottom-sheet-visual.mjs` verifies it remains above the bottom navigation with internal scrolling.
- Notifications: unread dot is conditional on actual unread count; authenticated reminder RPC enforces assigned participant, reminder window and idempotency in the versioned migration. Bottom-sheet visual checks the bell popover geometry and admin notification form.
- Calendar: all three calendar views, list mode, academy-local date selection, month-end clamping and mobile overflow guards exist. WIRD-083 adds the missing browser interaction assertions.
- Meeting link: client displays the join link only after server verification; provider and eligibility are enforced by the OS-209 migration and SQL contract. Scenario flow avoids inventing meeting URLs.

## Files expected to change

- `apps/web/scripts/scenario-flow.mjs`
- `docs/plans/wird-083-surface-audit-and-schema-parity-plan-2026-12-17.md`
- `docs/evidence/wird-083-interactive-calendar-notifications-evidence-2026-12-17.md`

No database migration, schema change, UI rewrite, price/package change, account/secret change, hosted data change, or deployment configuration change is planned.

## Validation and acceptance

1. `node --check scripts/scenario-flow.mjs`.
2. Run the existing full Playwright scenario in the PR build workflow against the local demo fixture.
3. The new checks pass at 390px for all three roles and assert no horizontal overflow.
4. Existing `npm run check`, TypeScript build, responsive matrix, accessibility, Bottom Sheet visual, profile-social visual and other PR CI jobs remain green on the exact PR head.
5. Merge only after exact-head CI is fully green; no skipped job is counted as passed.
6. Verify the automatic Cloudflare Pages deployment for the merge SHA and post-deploy bundle parity. The available live 390px workflow is used; authenticated production roles remain blocked if owner-managed credentials are absent.

## Owner and environment gates

- Do not use Supabase hosted API or change hosted schema/data/secrets. The project transfer remains manual/owner-controlled.
- Authenticated production role evidence requires the six owner-managed `LIVE_DEMO_*` secrets.
- OS-207 Worker HTTP proof requires `OS207_WORKER_SECRET`.
- Keep G1, #36 and #52 open until their independent operational acceptance evidence exists.
- Do not touch PR #200.
- Do not use public web, Browser Use or TinyFish.
- Preserve automatic Cloudflare Pages deployment.
- One branch and one PR only if WIRD-083 implementation is completed and CI validates it.
