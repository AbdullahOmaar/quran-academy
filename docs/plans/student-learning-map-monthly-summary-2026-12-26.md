# Student learning map + monthly share summary — plan-first batch

**Base/main:** `f9a8a8c5096a6fe830a54bb61c79881d1c88c70b`
**Branch:** `feat/student-learning-map-monthly-summary-2026-12-26`
**Owner scope:** one student-facing product batch, one branch, one PR.
**Production writes:** prohibited. All app data remains read-only in this batch; no migration, seed, demo creation, cleanup, or Supabase write.

## 1. Audit findings

- #403 is merged and deployed at the base SHA above. Cloudflare Pages reports the production deployment's `commit_hash` as the same SHA and deployment stage `success`.
- Post-deploy live-production QA passed on that exact SHA. Its readiness evidence reports `version.json.sha` equal to the expected SHA, bundle `/assets/index-D6eejCa9.js` HTTP 200, home/login captures at 390px and 1440px, and `runtimeErrors: []`.
- The live route and learning-route audits cover student, teacher, and admin at 390px and 1440px; Bottom Sheet matrix passed with 18 evidence captures and zero runtime errors. Public admin-managed plans remained data-driven; no price edits.
- One open PR remains: deferred #200. It is not part of this batch and must not be modified.
- `StudentLearningInsightsPanel.tsx` is already rendered only for the student role. It currently shows today's plan/streak, monthly counts, up to five repeated passages, and a static 30-tile map where every juz is honestly marked not assessed.
- `deriveStudentLearningInsights` already scopes plans/days to the supplied student ID and assessment errors to that student's assessment IDs. Error rows include category, passage, repeat_count, and timestamp. Monthly dates are derived in the academy timezone.
- Current monthly completed amount uses a single display unit chosen from the first relevant plan. Multiple plans with different units could be mixed or omitted; the new report must group amounts by unit and never add unlike units.
- The repository schema has a nullable `quran_ayahs.juz_number` column, but the inspected repository contains no seeded/verified ayah-to-juz mapping or client loader for it. The previous student-insights contract deliberately fails closed for this reason. The one permitted live Supabase read attempt in the prior batch was denied and is consumed; do not retry it. No strength percentage may be inferred from surah/ayah numbers or assumed from the nullable schema column.
- Existing UI uses the shared Wird/Nusuk internal theme and `bottom-sheet-standard.css`. At mobile width the shared sheet stops above the fixed bottom navigation, leaves the nav visible/clickable, and scrolls the sheet's inner panel. Reuse this rather than inventing a new modal system.
- No new npm dependency is needed. `apps/web/package.json` currently includes React, Framer Motion, and Quran.ws; no image export library is installed.

## 2. Product outcome

Improve the existing student learning summary as one coherent “رحلتك مع الورد” experience:

1. **30-juz map:** turn the current static 30 tiles into accessible, interactive per-juz details using the existing shared Bottom Sheet presentation. Keep every juz explicitly `غير مُقيّم` until a verified ayah-to-juz mapping and approved teacher assessment evidence exist. The sheet explains why strength is withheld and never fabricates progress. This is a deliberate truthful state, not a fake percentage.
2. **“ركّز على” repeated error types:** aggregate only the authenticated student's persisted assessment errors by teacher-selected category, distinguish assessment occurrences from teacher-recorded repeat_count, and show at most the top two recurring categories. Keep passage examples subordinate and student-scoped. No AI audio analysis.
3. **“شهرك في وِرد” shareable image:** add a compact monthly report card from persisted student plan days, assessments, and errors using academy-local month boundaries. Separate completed amounts by unit (ayah/page/juz/minute); never sum unlike units. Include completed days, assessment count, average score only when present, and recorded error count. Generate a shareable/downloadable image locally in the browser; omit student name, email, teacher details, or other personal identifiers.
4. Preserve today's plan/streak semantics and current student-only rendering.

## 3. Design and implementation constraints

- Nusuk is the ready-made UI/UX reference. Reuse existing tokens, card rhythm, typography, RTL/LTR, light/dark treatment, and authenticated role shell; do not create a new design system.
- Keep the public landing page untouched.
- Every per-juz detail uses the existing Bottom Sheet: opens above/below the navigation boundary according to the shared standard, bottom nav stays visible and pressable, content scrolls inside the sheet. No form is introduced.
- The share card is a concise, private, student-triggered image; no auto-sharing, social feed, public ranking, or leaderboard.
- Missing mapping/assessment data must show a designed not-assessed state. Dormant or unavailable capabilities use a designed “قريبًا” state, never a raw backend error.
- Admin plans/prices stay dynamically sourced and unchanged. No hard-coded price/package edits.
- No migrations, DB writes, RLS changes, production sessions, or #200 changes.

## 4. Files expected

- `apps/web/src/lib/student-learning-insights.ts`: robust per-unit monthly aggregation and top-two recurring error-category derivation; retain explicit fail-closed juz status.
- `apps/web/src/StudentLearningInsightsPanel.tsx`: interactive 30-juz tiles/details, improved “Focus on” section, monthly share card/action, RTL/LTR and accessible sheet close/keyboard behavior.
- `apps/web/src/lib/student-monthly-summary-image.ts` (or equivalent): pure safe SVG/image markup helper and browser export utility; escape all user-visible text and include no personal identifiers.
- `apps/web/scripts/student-learning-insights-contract.test.mjs`: add tests for category recurrence/ranking, student isolation, monthly unit separation, timezone month boundaries, empty/partial metrics, 30 unassessed juz, sheet contract, and safe share-image content.
- This plan updated with final diff, test outcomes, and evidence classification.

## 5. Acceptance and CI

- `npm run check`, TypeScript build, both required build workflows, validate, GitGuardian, and read-only live-production QA must be SUCCESS on the exact latest PR head.
- Keep all existing assertions intact; add root-cause fixes only if evidence proves a defect.
- Playwright evidence: student view at 390px and 1440px, Arabic/English, light/dark; all 30 juz are keyboard/touch accessible; each sheet opens above the bottom nav and scrolls internally; nav remains visible and pressable; no horizontal overflow or raw backend error; share image contains only the student's own aggregate metrics.
- Confirm teacher/admin routes are unchanged and the panel remains student-only.
- No production writes throughout. Skipped optional proofs are not passes.
- Merge only when all required checks are SUCCESS on the same head. Then verify Cloudflare deployment, exact live SHA/version.json/bundle, home/login, live roles at 390px and 1440px, and delete the merged branch after proof.

## 6. Explicit non-goals

- Inventing or importing an unverified ayah-to-juz mapping.
- AI/audio-based error detection or scoring.
- QR certificates.
- Admin price/package changes.
- Public landing-page changes.
- Production writes, demo records, or production cleanup.
- Any modification to deferred PR #200.

## 7. Completion record

Record the exact PR/head/merge SHA, required check conclusions, deployment and version evidence, 390px/1440px role results, sheet behavior, share-image evidence, and all optional skipped/owner-blocked items. Separate what was read, tested, and observed live.
