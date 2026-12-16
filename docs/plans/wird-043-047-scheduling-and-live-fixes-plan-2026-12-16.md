# WIRD-043..047 — Scheduling and lesson operations batch 4
Date: 2026-12-16
Repository: AbdullahOmaar/quran-academy
Branch: feat/wird-043-047-scheduling-and-live-fixes-2026-12-16
Base: 6b1911cb372c971d7c5ccb5cfaacd03b0e60d6de

## Baseline inspection
- Main is at 6b1911cb372c971d7c5ccb5cfaacd03b0e60d6de; no open PR existed at inspection time.
- The immediately-triggered live 390 workflow for that SHA built successfully but failed at "Compare live production bundle with the exact deployed commit"; all subsequent live visual and role checks were skipped. This is a deployment-evidence blocker, not proof the live UI passed.
- Existing app already has session detail and join-verification foundations, shared Supabase client, role-aware routes, admin PlansAdmin, and a global Bottom Sheet stylesheet. Reuse them; no parallel session model.
- Existing LiveMushafPanel is only a teacher/student realtime position component and intentionally shows "قريبًا" when no verified word corpus is supplied. The Quran reading route must not send users to quran.com.
- Owner-provided live findings: postponement requests not visible to admin; plans admin reports 401; admin reports show technical unavailable; Arabic/English digit inconsistency; online sessions lack real meeting URL; chat and notifications are empty; student first screen is crowded; assessment/create-session sheets hide nav; date/validation locale defects; group meeting URL input clips.
- No task-list source file for WIRD-043..052 was found in the repository tree at this baseline. This batch follows the task definitions in the owner instruction and records missing downstream task definitions as a scope risk.

## Goals and work order
1. WIRD-043 — teacher availability with IANA timezone and localized weekday/time controls; enforce server-side teacher availability.
2. WIRD-044 — reject teacher/student/session overlaps transactionally; suggest valid alternatives without disclosing other students' details.
3. WIRD-045 — recurring session creation and all-or-nothing bulk rescheduling; never mutate completed/cancelled/in-progress sessions.
4. WIRD-046 — implement request/review workflow only. OWNER DECISION REQUIRED: absence policy, grace/deadline, eligibility and make-up entitlement remain undefined; no automatic entitlement, deadline, fee or session creation.
5. WIRD-047 — lesson-room before/during/after states, safe meeting-link visibility and lifecycle. OWNER DECISION REQUIRED: post-session meeting-link grace window; keep link hidden after end until approved. No fabricated meeting URLs.
6. Owner live issues ordered by severity: fix 401/RLS root cause for plans and postponement review; fix bottom-sheet geometry/nav persistence for all short forms; ensure no raw errors for unavailable reports; fix internal Mushaf route; fix locale digits/date/validation; add explicit safe meeting-link status; improve chat/notification truthful empty states and activity sources; reduce student home duplication/clutter; fix meeting URL field layout.
7. Add contract tests and update 390px visual workflow to test the live app only after exact deployment/bundle parity is established. Do not bypass a failed bundle comparison.

## Files expected
- apps/web/src/App.tsx, apps/web/src/lib/sync.tsx, apps/web/src/styles.css, apps/web/src/bottom-sheet-standard.css, apps/web/src/i18n.ts, apps/web/src/PlansAdmin.tsx, apps/web/src/LiveMushafPanel.tsx as required by inspected ownership.
- New scheduling UI component and SQL migration/RLS tests only if existing session schema supports it.
- docs/evidence and docs/plans for exact evidence and remaining owner decisions.
- Existing GitHub Actions workflows and visual contracts only; do not disable auto deployment.

## Validation / acceptance
- Run npm run check and npm run build on the exact final head.
- Validate clean-schema and ordered migrations plus adversarial role/RLS tests.
- Ensure no TypeScript errors, no raw backend messages, no hardcoded prices, no invented live meeting links, and no new PII/analytics tracking.
- Verify the exact SHA deployment independently from the live bundle, then 390px Arabic/English and all three roles; capture screenshots/artifacts. A failed bundle parity check blocks claims of live visual verification.
- Merge only after all required CI checks are green for the exact head; then verify auto-deploy and live 390px evidence.

## Owner decisions / blockers (not to be guessed)
- WIRD-046: absence policy, deadline/grace, makeup eligibility/limits and fee treatment.
- WIRD-047: post-session meeting-link grace duration.
- Live demo secrets LIVE_DEMO_* and OS207_WORKER_SECRET: owner-controlled; no secret reads or writes.
- Meeting-provider credentials/real booking integration: requires approved provider credentials; do not invent a URL.
- Existing paid/price values remain untouched.
