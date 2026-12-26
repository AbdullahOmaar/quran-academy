# Student learning insights — inspection and implementation plan

Base: afdf58cd019a785e944f47295ecf6fe23d0f8f1a
Branch: feat/student-learning-insights-2026-12-26
Status: plan-first inspection; no production data writes.

## Verified existing foundations
- LearningLoopPanel.tsx already loads student learning plans, daily plan days, assessments, recitation errors, sessions, and halaqa progress through the existing sync layer.
- WirdCard.tsx already presents approved daily Wird records in fresh / near-review / long-term-review buckets.
- Existing form disclosures use the shared Bottom Sheet CSS; admin/crowded forms can use the existing page presentation.
- Admin pricing is handled by the existing admin-managed plans flow and must remain data-driven. This batch will not alter pricing or package configuration.

## Product scope
1. Today's Wird + streak: show today's planned and actually completed amounts from the authenticated student's persisted learning-plan days; derive streak only from consecutive academy-local dates with recorded completed work. Opening the app earns no credit.
2. 30-juz memorization map: show per-juz strength only where existing approved records can be mapped through a verified Quran metadata source already shipped in the repository. Do not infer juz from surah/ayah without trusted mapping. Unmapped or insufficiently assessed juz say not assessed.
3. Focus on repeated errors: aggregate the student's persisted errors by category and passage; distinguish repeat counts from unique errors and never expose another student's records.
4. Monthly student summary: academy-timezone aggregation of persisted completed Wird, assessments, and errors; missing data states must not imply fabricated performance.

## UX and safety acceptance
- Reuse the authenticated role shell, design tokens, card patterns, localization, and existing data functions; do not create a new app or redesign the landing page.
- Interactive forms remain Bottom Sheets opening from below the fixed bottom navigation; navigation stays visible and pressable; sheet content scrolls internally. Crowded/admin workflows use a page.
- Dormant/unavailable capabilities show a designed Coming soon state, never raw backend errors.
- Admin prices/packages remain dynamically sourced; no hard-coded prices and no pricing changes.
- No QR certificates.
- No production writes, demo-session creation, production cleanup, or changes to deferred PR #200.
- Keep evidence map at 20 proven / 7 partial / 2 blocked and Nusuk parity not_signed_off until independent evidence and owner sign-off exist.

## Inspection and implementation sequence
1. Confirm trusted juz metadata in the repo and inspect student home composition, localization contracts, and learning data access boundaries.
2. Implement derived read-only insights on existing records; keep role scoping enforced by data access and display only the authenticated student's records.
3. Add contract tests for academy-local streak boundaries, missing records, repeated-error aggregation, month boundaries, and trusted juz mapping/fail-closed behavior.
4. Verify Bottom Sheet and page presentation contracts; add no forms unless existing workflows require them.
5. Run full validation/build and required live QA on this exact PR head. Merge only when all required checks are SUCCESS on the same SHA.
6. After merge, verify Cloudflare deployment commit marker, version.json, home/login, and authenticated student/teacher/admin UI at 390px and 1440px; record explicit PASS/FAIL. No evidence-map promotion without matching live proof.

## Explicit non-goals
- QR certificates.
- Automatic AI recitation scoring or external audio upload.
- New pricing/package logic.
- Landing-page edits.
- Production mutations or demo fixture writes.
