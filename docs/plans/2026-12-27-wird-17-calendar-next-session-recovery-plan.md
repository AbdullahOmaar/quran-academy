# Plan — WIRD-17 student/teacher calendar next-session recovery

Date: 2026-12-27
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `cab7b80cccf632c4e297c6a041aeed7057f23971`
Branch: `fix/wird-17-calendar-next-session-recovery-2026-12-27`

## Preflight inspection

- #436 is merged and main is at the exact base SHA above. The only open PR is owner-deferred #200; it remains untouched.
- The conservative 29-item map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. WIRD-17 remains partial; #06/#07/#11 remain owner gates; Nusuk remains `not_signed_off`.
- `CalendarView` already receives the role-scoped session list, computes `upcomingSessions` with the shared academy-time-aware helper, and selects the next upcoming class by default when today has none.
- A remaining discoverability gap exists after a student or teacher manually selects a date with no sessions: the selected-day panel only says “No classes on this day”, even when a real upcoming session exists elsewhere in the same role-scoped list. The list view similarly reports no upcoming classes after the selected date without a direct recovery action when an upcoming class exists before that selected date.
- The shared `getUpcomingSessions` helper sorts real planned/active sessions by their persisted start time. No new data query, timezone fallback, meeting-link inference, or write is needed.

## Goal

When a student or teacher selects an empty calendar date while a real upcoming class exists, provide a concise next-class summary and a single action that returns the calendar to that session's actual academy-local date. Preserve the existing empty/waiting state when no upcoming session exists.

## Planned changes

1. In `apps/web/src/App.tsx`, derive the first item from the already role-scoped `upcomingSessions` and reuse it for an empty-day recovery surface in calendar and list layouts.
2. Show the actual safe class title, academy-local date and saved time; do not fabricate meeting links or change session eligibility/status.
3. Add an accessible button for student and teacher roles only. It sets the selected calendar date to the existing upcoming session date; it does not create, update, postpone, attend, or otherwise mutate a session.
4. Keep admin calendar behavior unchanged. If no upcoming session exists, retain the existing `ScheduleWaitingState` and designed empty state.
5. Add focused contract coverage for student/teacher recovery, no-upcoming behavior, admin exclusion, role-scoped source reuse, and no mutation/session creation.
6. Preserve Arabic/English, light/dark, responsive 390px/1440px behavior and existing calendar navigation. No form is introduced; existing Bottom Sheet behavior is untouched.
7. Route this exact branch through the existing read-only UI/UX live QA classifier and exact merged-PR post-deploy resolver, without enabling natural-auth/session workflows or production-write opt-in.

## Validation and acceptance

- Focused calendar recovery contract test and existing schedule/timezone tests.
- Full `npm run check`, repository validate, GitGuardian and both independent TypeScript build workflows.
- `live-production-qa` must be SUCCESS on the exact final PR head; SKIPPED is not success.
- Inspect the exact diff and workflow logs. No raw backend error, invented class, device-timezone fallback, session/demo environment variable, or production mutation.
- Merge only when every required check is SUCCESS on the same final SHA.
- After merge, verify automatic Cloudflare Pages deployment and exact merge SHA. Reuse read-only live evidence only; do not invoke any workflow that creates sessions or enables production writes.
- Keep the 29-item map at 20/7/2 and Nusuk `not_signed_off` unless separate item-specific acceptance evidence is independently met.

## Explicit exclusions

- Do not touch PR #200, #06/#07/#11 owner blockers, the public landing page, pricing/packages, mascot behavior, Facebook, schema/RLS/secrets, or Supabase data.
- Do not set or alter any `LIVE_DEMO_*` session variables/secrets.
- No session creation/reuse, attendance, assessment, homework, postponement, account mutation, production writes/deletes, cleanup, or new demo sessions.
- Reuse the existing Wird/Nusuk visual language and components; no redesign from scratch.
