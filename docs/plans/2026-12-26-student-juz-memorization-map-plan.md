# Student 30-juz memorization map — verified metadata + approved teacher evidence

**Base/main:** c79130dc3d2a3e16baba36bb6c0ce7716bc4b41b
**Branch:** feat/student-juz-memorization-map-2026-12-26
**Previous batch:** #404 is merged, deployed and closed. #200 remains the only open/deferred PR.
**Production writes:** prohibited. This batch adds read-only student views and a versioned static metadata file only.

## 1. Audit findings (before implementation)

- The authenticated student learning-insights panel already shows 30 placeholder tiles as “غير مُقيّم”; it deliberately refuses to infer juz.
- quran_academy.quran_ayahs defines juz_number and hizb_number, but the repository contains no canonical corpus seed for those columns. Test fixtures insert only a few surah/ayah rows without juz metadata.
- recitation_assessments already has memorization_score (1–5) and a foreign key to learning_records; learning_records carries surah_from, ayah_from, surah_to, ayah_to, riwayah_code, and approval_status.
- LearningAssessment and loadLearningAssessments currently select only id/student/teacher/date/overall score, so the student map cannot yet see passage boundaries, approval status, or memorization score.
- RLS in 20261217130000_wird_025_027_learning_progress.sql scopes student reads of learning records and recitation assessments through private.can_read_student(academy_id, student_id). Keep that server-enforced boundary; never widen it or rely only on client filtering.
- Quran Foundation's official Content API provides an authoritative default juz list with per-surah verse mappings and total verse counts: GET https://api.quran.com/api/v4/juzs. Its docs specify 30 juz and explain that the optional mushaf parameter selects a different verse mapping set. This batch uses only the documented default mapping (no Quran text, audio, or licensed mushaf assets). Source docs: https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/list-juzs/ and https://api-docs.quran.foundation/docs/content_apis_versioned/4.0.0/verses-by-juz-number/
- The API response contains duplicate records for some juz numbers with identical verse mappings. Normalize by juz_number, assert exactly one unique mapping per 1–30, assert duplicate mappings match, and assert the 30 verses_count values sum to 6,236 before committing the normalized map.
- The official Nusuk UI reference remains docs/ui-ux-reference-nusuk.md; reuse the existing 30-tile card rhythm, current semantic tokens, compact detail-sheet header and shared sheet treatment. No new design system. #404's official-store comparisons do not sign off parity; keep not_signed_off.

## 2. Product scope

### A. Evidence-based per-juz coverage
1. Add a compact, reviewed metadata file containing the Quran Foundation default juz mapping: 30 entries, each with juzNumber, verseCount, and surah-specific inclusive verse ranges.
2. Extend the existing student assessment read to include only the linked learning record's passage range and approval status, plus memorization_score.
3. Count only assessments whose linked learning record is approval_status='approved', whose riwayah is the default supported Hafs mapping, whose range is valid, and whose memorization score is a finite value in the schema's 1–5 range. Pending/rejected/unmapped/invalid records contribute nothing.
4. For each juz, calculate unique assessed-ayah coverage (deduplicated across overlapping ranges) and a separate average of teacher-entered memorization scores from approved assessments that intersect that juz.
5. Show coverage percentage and average memorization score only when supported by approved teacher evidence. Otherwise show “غير مُقيّم”. Never derive score from overall_score, error count, plan completion, or student self-report.
6. Each tile opens a per-juz detail Bottom Sheet showing the mapped surah/ayah range, assessed verse count/coverage, approved assessment count, and teacher memorization score. The student sees only their own records.
7. If a record uses an unsupported riwayah or cannot be mapped unambiguously, exclude it and keep the relevant coverage honest; do not silently coerce to Hafs.

### B. Safe data model
- Extend LearningAssessment with memorizationScore, riwayahCode, passage start/end, and approvalStatus sourced through the existing foreign-key relationship to learning_records.
- Keep the existing studentId query filter and RLS scope. Do not add a new endpoint, RPC, migration, view, policy, trigger, or production data write.
- Preserve existing error, daily Wird, streak, monthly recap, and calendar behavior.

## 3. UI constraints
- Reuse StudentLearningInsightsPanel and its existing 30-tile section; no new navigation or app shell.
- Tile details use the shared disclosure Bottom Sheet contract: opens from beneath the persistent bottom bar, the bar stays visible and pressable, and the detail panel scrolls internally. Use the existing details.form-disclosure[data-os223-presentation="sheet"] > .panel pattern. Crowded future editing flows remain pages, not taller sheets.
- Keep Arabic/English and light/dark support; at 390px and 1440px, no horizontal overflow or raw backend errors.
- No public landing changes, mascot changes, price/package changes, QR certificates, leaderboards, AI scoring, audio analysis, or cross-student comparisons.
- Keep “قريبًا” for any dormant, unrelated feature; do not expose raw errors.

## 4. Expected files
- apps/web/src/lib/quran-juz-map.ts: normalized Quran Foundation default juz metadata and range helpers.
- apps/web/src/lib/student-learning-insights.ts: approved-assessment range-to-juz coverage and memorization score aggregation.
- apps/web/src/lib/sync.tsx: read-only select of assessment + linked learning record fields, typed and mapped.
- apps/web/src/StudentLearningInsightsPanel.tsx: evidence-backed tiles and selected-juz detail Bottom Sheet.
- apps/web/scripts/student-juz-map-contract.test.mjs and existing learning-insights contract tests: metadata integrity, exact 6,236-verse total, range intersections, duplicate/overlap handling, approved-only filtering, Hafs-only default map, student isolation, no false score, empty state, sheet behavior.
- docs/plans/2026-12-26-student-juz-memorization-map-plan.md: record exact API source, implementation, tests, and evidence.

## 5. Acceptance and verification
- Unit/contract tests prove all 30 juz map uniquely, total 6,236 verses, inclusive ranges partition the 114 surahs without gaps or overlaps, and all verse ranges have positive bounds.
- Pure helper tests cover within-one-surah and cross-surah assessments, partial ranges at first/last surah, multiple juz intersections, duplicate overlapping assessments, invalid/reversed ranges, unsupported riwayah, pending/rejected learning records, null/out-of-range scores, and student A/B isolation.
- Read-only select returns only student-authorized rows via existing RLS; never use Supabase service role or connector writes. No production write of any kind.
- UI tests verify “غير مُقيّم” for no approved data, honest percentage/score, per-juz detail Bottom Sheet anchored above the persistent bottom nav with internal scrolling, accessible close/keyboard behavior, 390/1440 no overflow, Arabic/English, light/dark, no raw errors.
- Run npm run check, npm run build, validate, GitGuardian, both build workflows and read-only live production QA on the exact PR head. SKIPPED is not success; do not weaken assertions or allowlists.
- Merge only when all required checks are SUCCESS on the latest exact PR head. Then wait for automatic Cloudflare Pages deploy, verify exact main/deployment SHA and live bundle marker, home/login, authenticated student route at 390px and 1440px, no raw errors, and delete the merged branch after proof.
- Keep evidence map at 20 proven / 7 partial / 2 blocked and Nusuk parity not_signed_off.

## 6. Explicit non-goals
- No production data writes, cleanup, seed import, migration, schema change, RPC, RLS policy, or Supabase connector write.
- No Quran text, audio, mushaf glyphs, or unlicensed corpus.
- No non-Hafs mapping until a separate approved mapping set is selected.
- No pricing, landing, mascot, QR certificates, leaderboard, or PR #200 changes.
