# Student daily Wird + calendar discrepancy — plan-first batch

**Base/main:** `a8706a08110e0187e22c53ee12b6195b393d7cc5`
**Branch:** `feat/student-daily-wird-home-calendar-2026-12-26`
**Owner scope:** first competitor-research priority only; one PR, one branch, no parallel writer.
**Production writes:** prohibited. All hosted-data inspection is read-only; no session creation, attendance, assessment, homework, or cleanup writes.

## 1. Audit findings (read before implementation)

- PR #402 is merged at `a8706a08110e0187e22c53ee12b6195b393d7cc5`; the post-merge role audit completed successfully at 390px and 1440px, including the route audit and learning-route audit. The merged #402 branch is absent. #200 is the only open PR and remains deferred/untouched.
- Post-merge CI build completed successfully. The post-deploy live-production workflow checked out the exact merge SHA, verified the deployed SHA and JS bundle, and captured the public home/login plus authenticated role routes at 390px and 1440px.
- The live-production workflow also contains separate optional proofs that were **SKIPPED** because owner-approved demo session credentials were not configured: authenticated live mascot states, the demo quick-access captures, class lifecycle/assessment/homework, and independent teacher/student Mushaf sync. These are not treated as passes.
- Student home composition in `apps/web/src/App.tsx`: next class + latest assessment note, then lazy `W` component, then attendance/Wird counters and achievements.
- `apps/web/src/W.tsx` currently derives its three buckets only from approved `WirdEntry` rows. It has no assignment from the latest teacher assessment, no “راجعت” action, and no streak state. `apps/web/src/components/DailyWirdCard.tsx` is another display-only variant.
- `StudentLearningInsightsPanel` already displays “ورد النهاردة”, but it derives the amount only from persisted learning-plan days; it does not use the latest teacher assessment's homework field. Its streak is derived only from completed plan days. This explains why an assessment-assigned daily task can be absent even when the student has a latest assessment.
- Existing authenticated learning data already exposes student-scoped plans, plan days, assessments and assessment errors. Existing approved homework flows use the current learning modules and Bottom Sheet surfaces; do not create a parallel form system.
- `CalendarView` in `App.tsx` builds calendar event dates and selected-day rows from `SessionRecord.date`; ordering/countdown use `startsAt`/academy timezone via `sessionStartEpoch`. The snapshot mapper already converts `starts_at` to `SessionRecord.date/time` using the academy timezone, so the UTC/local date conversion itself is consistent in source. The discoverability gap is that the student calendar initially selects today even when today has no class; the month grid only marks the next class date, while its detail panel shows the selected day. The batch therefore selects the next upcoming student class by default when today has none, without changing teacher behavior or the shared timezone mapper.
- One narrow read-only Supabase query against project `xcgyepborwglivrmyyto` was attempted for the 27 Dec 10:00 EET session window and was denied by connector permissions. The one-time Supabase access allowance has been consumed; do not retry or broaden access. No production data was changed.
- The exact production row remains **unverified** because the single permitted read-only Supabase query was denied. The source-level calendar discoverability gap is deterministic and is fixed narrowly by selecting the next upcoming student class when today has none. A local Cairo timestamp contract covers the reported 27 Dec 10:00 boundary; no live session mapping or production data is changed.

## 2. Product implementation scope — priority 1\n\n**Implemented on this branch (not yet CI-verified):** the home `W` card now receives the authenticated student's filtered assessments and shows only the newest eligible assessment homework; explicit review marks are tied to the assessment ID, stored per student on this device, and counted as academy-local day streaks. The student calendar selects its next upcoming class when the current day has none. Two contract tests have been added to `npm run check`.

1. Extend the existing student-home `W` card to surface the latest eligible teacher-assigned homework/instruction from the student's latest real assessment (exclude unapproved DEMO assessments and empty homework).
2. Add a clear “راجعت” / “Reviewed” action tied to that assessment identity, with a calm completion state and a restrained streak. Streak counts only consecutive academy-local days on which the student explicitly marked the assigned work reviewed; merely opening the app never earns credit.
3. Until a dedicated server-backed review record and RLS contract are owner-approved, keep the acknowledgment device-local and user-scoped (local storage keyed by the authenticated student id). Label/structure the implementation so it cannot be mistaken for cross-device/server sync. Do not write production data or repurpose plan-day rows as if they were homework acknowledgments.
4. Preserve the existing approved memorization/revision buckets; do not fabricate a task if the latest assessment has no homework. Show a designed empty state with the existing Wird mascot inside the authenticated app only.
5. Keep the home card concise and in the current home hierarchy. Reuse approved Wird/Nusuk patterns and existing tokens; no public landing-page edits.

## 3. Calendar discrepancy — conditional scope

- Reproduce the reported 27 Dec 10:00 EET case in a local demo fixture using an academy timezone and a timestamp that crosses a UTC date boundary.
- Compare profile-history date formatting, `SessionRecord.date`, `startsAt`, and calendar `eventDates`/selected-day rendering.
- If a deterministic source-level mismatch is reproduced, fix the date-key derivation once in the shared session mapping/utility and add a regression test at 390px and 1440px. Preserve academy-local date semantics.
- If the fixture does not reproduce the reported missing event, leave production calendar code unchanged and document the exact remaining evidence needed. Do not invent a live session or write demo/production records.

## 4. UI and design constraints

- Nusuk is the ready-made UI/UX reference. Re-inspect its relevant student task/completion pattern and reuse the current approved Wird/Nusuk surface rather than designing from scratch.
- RTL/LTR and light/dark support; 390px and 1440px; no horizontal overflow.
- Any future edit form must use the existing Bottom Sheet rising from below the bottom navigation; navigation remains visible and pressable; scroll stays inside the sheet. Crowded flows become a dedicated page.
- Admin packages/prices remain dynamically sourced; no price/package changes.
- Any dormant capability must show a designed “قريبًا / Coming soon” state, never a raw error.
- Public home/landing page unchanged.
- Animated mascot only inside authenticated app, with existing separated body/cover/arm/scarf/page motion; respect reduced-motion.
- No AI audio analysis, no leaderboards, no public social ranking, no QR certificates in this batch.

## 5. Files expected

- `apps/web/src/App.tsx`: pass the latest eligible student assessment context to the existing home card; keep the public route untouched.
- `apps/web/src/W.tsx` (or a small extracted student-home card if separation is cleaner): task text, explicit reviewed action, local user-scoped acknowledgment, calm streak and honest empty state.
- `apps/web/src/lib/student-daily-wird.ts`: pure helpers for eligibility, stable assessment identity, local-day key and streak derivation if needed.
- `apps/web/scripts/student-daily-wird-contract.test.mjs`: latest assessment selection, demo exclusion, empty homework, explicit-only completion, per-user isolation, day-boundary/streak behavior, no backend writes.
- Calendar test/utility files only if the local 27 Dec fixture proves the mismatch.
- This plan updated with final diff, test outcomes, and evidence classification.

## 6. Required checks and acceptance

- Unit/contract tests for latest assessment eligibility, homework extraction, per-user review isolation, duplicate clicks, local-day boundaries, streak reset, no-credit-on-open, empty state, and accessibility labels.
- If calendar fix is justified: regression test for 27 Dec 10:00 Africa/Cairo and adjacent UTC date, profile/calendar agreement.
- `npm run check`, `npm run build`, all repository required workflows, axe WCAG 2.1 A/AA and 12px audit.
- Playwright student home at 390px and 1440px, Arabic/English, light/dark; assert the fixed bottom navigation remains visible and no landing route changed.
- One PR only. Merge only when every required check is SUCCESS on the exact latest PR head; SKIPPED is not success. After merge: wait for Cloudflare deploy, verify exact main/live SHA and bundle, home/login, live role checks at 390px and 1440px, then delete the merged branch after verifying merge and deployment.
- No production writes throughout.

## 7. Next-batch backlog (not this PR)

2. 30-juz memorization map with evidence-backed retention strength and a per-juz Bottom Sheet; no strength without verified Quran metadata and teacher assessments.
3. “ركّز على” repeated-error aggregation with teacher-selected error categories at assessment time; show only the student's top two recurring types; no AI audio detection.
4. “شهرك في وِرد” monthly personal summary, shareable as an image, based only on persisted student records.
5. QR certificates after demo readiness and a separate owner-approved verification/security plan.

## 8. Completion report

Record merge SHA, branch deletion proof, exact required check conclusions, deployment/bundle/version evidence, live home/login status, 390px/1440px screenshots and route-audit outcomes. Clearly separate **read**, **tested**, and **seen live**. Record all skipped optional proofs and any calendar item left unverified.
