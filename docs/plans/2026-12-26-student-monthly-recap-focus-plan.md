# Student next-step focus + shareable monthly recap — plan-first batch

**Base/main:** `f9a8a8c5096a6fe830a54bb61c79881d1c88c70b`
**Branch:** `feat/student-monthly-recap-focus-2026-12-26`
**Owner scope:** one student-facing product batch, one PR, no parallel writer.
**Production writes:** prohibited. Existing student-scoped records are read-only; sharing/export is generated locally after an explicit student action.

## 1. Audit findings (before implementation)

- #403 is merged and deployed at `f9a8a8c5096a6fe830a54bb61c79881d1c88c70b`; its branch is deleted. #200 is the only open PR and remains deferred/untouched.
- #398 already shipped the four learning insights: today's plan/streak, 30-juz map, repeated-error focus, and monthly summary. Do not recreate these modules.
- `StudentLearningInsightsPanel.tsx` is rendered only for the authenticated student in `LearningLoopPanel.tsx`. It receives student-scoped plans, days, assessments, and errors.
- `deriveStudentLearningInsights` filters plans by `studentId`, days by those plan IDs, errors by the student's assessment IDs, derives month counts in academy timezone, and fails closed on juz mapping because no verified ayah-to-juz corpus ships in this repository.
- Current repeated-error UI groups by category + passage and shows up to five rows. The user-research idea is specifically the student's top two recurring error types before the next lesson; current data already contains teacher-selected category, repeatCount, correctionPlan, and studentFeedback. Private teacher notes are not part of the student error type and must never be surfaced.
- Current monthly summary is text-only (completed days/amount, assessment count/average, error count); it has no explicit shareable image action.
- No trusted ayah-to-juz metadata was found in the shipped repo. Keep all 30 positions unassessed; do not infer juz from surah/ayah or add an unverified mapping.
- Canonical UI contract: `docs/ui-ux-reference-nusuk.md`. Official Nusuk App Store listing currently identifies Ministry of Hajj and Umrah and version 11.19.7; Google Play listing was updated 23 Dec 2026. Reuse the existing Wird learning-insights card hierarchy, restrained outline-action treatment, existing semantic tokens, and the approved Nusuk-inspired shell. No new design system or visual imitation. Official sources: https://apps.apple.com/eg/app/nusuk-%D9%86%D8%B3%D9%83/id6469515422 and https://play.google.com/store/apps/details?gl=EG&id=com.moh.nusukapp
- Post-#403 official-store comparison artifacts were captured from official Apple App Store and Google Play assets. Parity remains `not_signed_off`; this PR cannot change that.
- Existing app Bottom Sheet contract remains unchanged: any compact future form opens from below the persistent bottom bar; the bar remains visible/pressable and the sheet scrolls internally. Crowded flows are pages. This batch introduces no form and should not add a modal that violates the contract.
- Pricing/packages remain admin-managed and untouched; landing page and mascot untouched; no QR certificates.

## 2. Product scope

### A. “ركّز على” — top two recurring categories
1. Aggregate the authenticated student's persisted assessment errors by teacher-selected category, not by another student's records.
2. Rank categories by total recorded repeats, then number of error records; show at most two categories.
3. For each category show honest counts and at most two distinct affected passage references when available. Show the latest student-visible `correctionPlan` only; never show private teacher notes.
4. Do not fabricate an item when there are no repeated errors. Preserve a calm, designed empty state.
5. Keep the wording “محورا مراجعة مقترحان” rather than promising a specific next lesson date; this is guidance from recorded assessment history, not a scheduled assignment.

### B. “شهرك في وِرد” — student-controlled shareable image
1. Reuse the existing academy-timezone monthly aggregates: completed days, completed amount/unit, assessment count, average score only when real scored assessments exist, and recorded error count.
2. Add a preview card generated entirely in the browser from those derived values; no new API, storage, analytics event, or database write.
3. Add explicit “تحميل الصورة” and native share actions only after the student asks. Use a PNG image; when native file sharing is unavailable, fall back to downloading the PNG. Do not auto-share or expose another student's identity/data.
4. Keep the share card factual: month key, actual aggregates, and clear “من سجلات الأكاديمية” attribution. Hide unavailable values instead of substituting zero or inventing progress.
5. Use the existing visual tokens and compact card rhythm; Arabic/English and light/dark. No QR, public leaderboard, or ranking.

## 3. UI constraints

- Reuse `StudentLearningInsightsPanel`, its existing panel/metric styles, i18n helper, and authenticated student route. No new app shell.
- The share preview is an inline card, not a form or modal. Buttons have accessible names and explicit action feedback.
- No public landing route changes. No mascot changes. No raw backend errors; no new dormant feature surface.
- No pricing/package changes.
- If a future edit form is introduced in a later batch, it must use the existing Bottom Sheet standard below the persistent bottom navigation; crowded flows become a page.
- Preserve the 30-juz map's “غير مُقيّم” state for every position until verified metadata exists.

## 4. Expected files

- `apps/web/src/lib/student-learning-insights.ts`: category-level top-two aggregation with safe student scoping and latest visible correction plan.
- `apps/web/src/StudentLearningInsightsPanel.tsx`: top-two focus presentation and monthly recap entry point.
- `apps/web/src/StudentMonthlyRecapCard.tsx` (or equivalent small component): browser-only PNG preview/share/download.
- `apps/web/scripts/student-learning-insights-contract.test.mjs` and a new monthly-recap contract test if needed: category ranking, student isolation, no private note exposure, empty states, image data source, explicit share/download only, no API writes.
- This plan updated with final diff and exact test/CI/live outcomes.

## 5. Acceptance and verification

- Contract tests prove only current student's errors are considered, categories rank deterministically, only two categories render, latest student-visible correction plan is used, no private notes are read, and no repeated-error data yields a designed empty state.
- Monthly recap uses only existing derived monthly aggregates and academy timezone; missing average score remains absent, no data is not misrepresented as progress, and export/share is user-triggered.
- Test PNG generation at 390px and 1440px; assert no horizontal overflow, correct Arabic/English, light/dark contrast, accessible controls, and no raw errors.
- Run `npm run check`, `npm run build`, validate, GitGuardian, both build workflows, and read-only live production QA on this exact PR head. No assertions or workflow conditions may be weakened.
- Live QA must not write production data. Any read-only RPC/network request must remain read-only; no session creation, assessment, attendance, homework, upload, cleanup, or pricing writes.
- Merge only after every required check is SUCCESS on the exact latest PR head. After merge, wait for automatic Cloudflare Pages deployment (do not disable it), verify main/live SHA and bundle, home/login, authenticated student screen at 390px and 1440px, and no raw errors. Delete the merged branch only after merge/deploy/live proof.
- Do not promote the evidence map: keep 20 proven / 7 partial / 2 blocked. Keep Nusuk parity `not_signed_off`.

## 6. Explicit non-goals

- No QR certificates.
- No 30-juz strength calculation until a verified ayah-to-juz metadata source is approved and shipped.
- No AI audio analysis, AI scoring, leaderboards, or cross-student comparisons.
- No server-backed writes, migrations, RLS changes, production cleanup, or Supabase connector calls.
- No pricing/package changes, landing-page edits, mascot changes, or PR #200 changes.
