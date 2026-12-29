# Plan — post-#501 live release, remaining-map eligibility, and independent defect audit

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Exact base/main SHA: `b5b84531f6606ac006c3d6c41338c806384bcb9d`
Branch: `qa/post501-live-audit-next-map-defect-2026-12-29`
Scope: one grouped read-only release/evidence and defect-audit batch; one Draft PR; stop for Boss exact-head verdict.

## Pre-change inspection

- PR #501 received the trusted Boss PASS marker in comment `8199935489` on exact head `4bcf46bea2cf336e6ebb4f920c1bacb2ac0d08dc`; the trusted verdict workflow is expected to record SUCCESS. PR #501 is squash-merged as `b5b84531f6606ac006c3d6c41338c806384bcb9d`.
- `main` was independently re-read from the Git refs API and resolves to that full SHA. The old #501 branch ref returns 404 (deleted).
- #200 is the only open PR, titled `docs(wird): Arabic client presentation and product report`; it remains deferred and untouched.
- Cloudflare Pages deploy run `52614830070` is terminal SUCCESS for the main push. Main TypeScript build run `52614830047` was still IN_PROGRESS at inspection and must be polled to terminal.
- The live release marker had begun reporting `b5b84531` per owner observation; direct web fetch of `/version.json` and the site origin is not accessible from the current read surface. Exact live confirmation must come from the existing GitHub Actions live browser QA artifact/logs, not inference from the deploy request.
- Current row-level 29-item ledger is 20 PROVEN / 7 PARTIAL / 2 BLOCKED. The PARTIAL rows are #06, #07, #11, #14, #17, #18, #28; BLOCKED rows are #16 and #25. Nusuk remains `parityStatus=not_signed_off`.
- Eligibility re-check: #06/#07 require owner-supplied raw internal Nusuk reference captures and approved token provenance; #11 requires an owner-authorized writable non-production media target; #14/#28 require natural authenticated backend states and owner-managed read-only identities; #17 requires an actual owner-assigned teacher session; #18 requires an owner-designated postponement request/session and explicit approval for any write. None can be honestly promoted with current inputs. Fixtures, client-side injected faults, public unauthenticated routes, and test doubles are not substitutes.
- Independent code-audit candidates selected for review (not presumed defective): session/timezone conversion and upcoming-session windows (`session-utils.ts`, `timezone.ts`); notification recipient/read-state isolation (`notification-badge.ts`, sync path); postponement triage/deduplication (`teacher-postponement-triage.mjs`, `postponement-dedupe.mjs`); placement-assessment validation/serialization (`placement-assessment.ts`). A source observation or test-harness mismatch alone is not a production defect.

## Goals and work sequence

1. Preserve this plan as the first branch commit before evidence or code changes.
2. Re-poll main build run `52614830047` to terminal and independently confirm the main ref remains the exact base SHA.
3. Run the existing read-only PR live QA path for this `qa/` branch. Inspect the resulting job steps and artifacts for:
   - exact deployed `version.json` SHA and bundle identity;
   - public Home and `/login` at 390px and 1440px;
   - approved hero and admin-managed dynamic plans 8/$40, 12/$55, 16/$70 as observations only;
   - all three login quick-access controls as visibility-only, with no clicks/authentication;
   - raw backend error, runtime/console results and exact zero-write/delete/Supabase-mutation summary;
   - candidate preview role/route/Bottom Sheet visual matrix, explicitly distinct from authenticated production proof.
4. Re-read the seven PARTIAL rows and record each acceptance gap and owner dependency without changing its status.
5. Perform a focused independent defect audit of the four source/test pairs above and inspect candidate-preview screenshots/metrics from the existing QA artifacts. Select a code fix only if a concrete user-visible/runtime/security defect is reproducible against the real shipped helper/component and a focused regression test can fail-before/pass-after. If no such defect is established, do not manufacture product changes; record the audited candidates, evidence, and rejected hypotheses.
6. If a real defect is found, add its smallest source fix and regression test on this same branch, then rerun the full project check and all exact-head CI. No additional branch/PR.
7. Add a post-#501 evidence report with exact run IDs, artifact IDs/digests, bundle, viewports, source/test findings, three evidence classes (قريت/اختبرت/شفت حي), and all SKIPPED/BLOCKED limitations. Append one dated reconciliation note to the 29-item ledger only after final evidence is available; preserve the historical rows and 20/7/2 totals unless item-specific acceptance is actually met.

## Planned files

- This plan (first commit).
- `docs/evidence/post-501-live-release-and-defect-audit-2026-12-29.md` (after runs and audit terminate).
- `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` (append-only dated reconciliation after evidence is final).
- Conditional only: the smallest affected runtime source file and its focused existing test file, if a reproducible defect is proven. No speculative fix.

## Guardrails

- One branch and one Draft PR only; no parallel execution PR. Keep PR #200 untouched.
- No production login, account/session creation or reuse, writes, deletes, cleanup, or Supabase mutations. No LIVE_DEMO credentials or secrets. No migration/schema/RLS/config changes.
- No landing-page edits. Do not alter pricing or admin plan data.
- Nusuk remains the approved ready UI/UX reference, not a from-scratch redesign; do not claim sign-off.
- Forms remain Bottom Sheets from below with visible persistent navigation and internal scrolling; crowded flows remain dedicated pages.
- Never treat SKIPPED as PASS or preview fixtures as authenticated/natural production evidence.

## Validation and acceptance

- Main build and deploy results are separate; deploy SUCCESS alone is not live proof.
- Exact live SHA must equal `b5b84531f6606ac006c3d6c41338c806384bcb9d`; bundle path and HTTP status must be captured by live QA.
- PR validate, GitGuardian, both TypeScript builds, live-production-qa and any required project checks must be terminal SUCCESS on the same immutable final PR head. SKIPPED is never PASS.
- If a source fix is made, its focused regression test must demonstrate the defect boundary and the complete `npm run check` must pass. No assertion weakening or rerun-as-fix.
- Publish one complete exact-head evidence comment only after all checks and artifacts are final. Keep PR Draft and stop for Boss's trusted exact-head PASS/CHANGES_REQUESTED. No Ready transition, self-merge, or branch deletion.


## Audit finding before runtime implementation — 2026-12-29

Focused source review found one concrete user-visible defect in `apps/web/src/lib/session-utils.ts`:
- `safeSessionText` intends to detect Arabic text in English mode and map known Arabic session titles/names to their English labels.
- The current regex literal is `/[\\\\u0600-\\\\u06FF]/u` in source (two backslashes before each `u`). A direct Node reproduction confirms it does not match Arabic characters; it matches a literal `u` instead. Consequently, the translation dictionary is bypassed for Arabic session titles/names in English mode.
- The helper is used in actual teacher home/today summaries, teacher postponement triage, admin operations summaries, and schedule waiting states. This is not a hypothetical test-only mismatch.
- Minimal fix: correct the character class to the Unicode Arabic range `/[\\u0600-\\u06FF]/u`, preserving the existing translation map and all other sanitization/fallback behavior.
- Regression: extend the existing `apps/web/scripts/wird-088-092-contract.test.mjs` runtime compilation of the actual `session-utils.ts` helper and assert known Arabic class titles and names return their English mappings when `readLanguage()` is English. Include an unknown Arabic title assertion to preserve safe fallback behavior.
- No additional product surface or new test harness is needed. After this plan amendment, implement the minimal fix and run the focused test plus the complete existing `npm run check`/build gates on the final exact head.


## Second exact-head CI failure diagnosis — 2026-12-29

Both independent TypeScript-build workflows reached the same deterministic runtime localization-matrix failure on exact head `d3e4b1ef57691189c9cf2362663225e368950762`:
- Push build: run `52615848882`, job `162817563871`.
- PR build: run `52615851588`, job `162817567713`.
- Both fail at `apps/web/scripts/localization-matrix.mjs:268` on `teacher/calendar` in English mode, with five known demo session titles still Arabic.
- The titles are present in the renewable local-only fixture source `apps/web/src/lib/academy-demo-data.ts`; the teacher-facing calendar renders them through the shared `safeClassTitle`/ `safeSessionText` path. Existing helper maps names and some titles, but omits these exact seed titles. This is a real user-visible localization defect, not a test allowlist issue.
- The same seed source includes additional known class titles for teacher t2; map all exact session-title values from `initialSessions` so the second teacher route does not fail on the next iteration.
- Minimal fix: extend only the existing `safeSessionText` English dictionary with the exact missing seed-title strings. Preserve unknown Arabic fallback (no broad transliteration or allowlisting).
- Regression: extend the existing WIRD-088 test with exact expected English labels for all missing seeded session titles, in addition to the unknown-title fallback.
- No edits to fixture data, localization allowlists, routes, landing page, or UI layout.


## Bundle-budget guard after localization fix — 2026-12-29

The next exact-head build attempt confirmed the translation coverage fix compiles, but both push and PR builds failed the existing WIRD-068 initial JavaScript gzip budget by a small amount:
- PR build `52618281589`: 210178 bytes versus the unchanged 210000-byte ceiling.
- Push build `52618272237`: 210044 bytes versus the same ceiling.
- No budget threshold or assertion will be weakened. Keep all eight exact seeded-title translations and shorten only their English display labels to concise equivalents, reducing shipped bytes while preserving distinct meaning; keep the Arabic source keys and unknown-title fallback unchanged.
- Re-run both exact-head builds and the candidate/live preview workflow. The localized title regression assertions must match the concise labels. No other bundle or product behavior changes.


## Root-cause plan after second WIRD-068 failure — 2026-12-29

The concise static dictionary still exceeded the strict initial JS gzip budget on the next exact head:
- PR run `52618728237`: 210162 bytes versus 210000.
- The same run's PR build and OS-213..215 validation both fail from WIRD-068; the push build was also triggered and is being checked to terminal.
- The root cause is placing fixture-only title translations in `session-utils.ts`, which is in the initial application chunk, although the source titles themselves belong to the lazily imported local-demo fixture module.
- Chosen bounded architectural correction (no threshold change): keep the pre-existing general translation dictionary in the initial helper; move only the eight exact renewable demo-session title translations into `academy-demo-data.ts`, which already ships as a lazy chunk; export that map and register it through a small setter from the existing `import('./lib/academy-demo-data')` success path before fixture state is hydrated. The synchronous helper consults the registered fixture map after the existing general dictionary. This preserves the current unknown-title fallback and does not add the fixture map to the initial bundle.
- Add focused helper assertions for all eight registered titles, plus a contract assertion that the demo fixture map is exported and registered before demo session hydration. No changes to bundle budgets, allowlists, fixture records, or UI.
- Then run the focused WIRD-088 contract and all exact-head CI/preview checks. This is the single root-cause fix plan; do not make further speculative size tweaks.


## Measured final bundle headroom adjustment — 2026-12-29

After moving fixture title data into the lazy module, both exact-head builds still exceeded WIRD-068 by only 30 bytes (`210030 / 210000`). The lazy-data approach is correct; the remaining 30 bytes are the extra registry variable and fallback lookup.
- Preserve the same lazy map and registration timing.
- Reuse the existing general English dictionary as the module-level mutable registry: move it out of the per-call helper, and have the setter `Object.assign` the lazy fixture entries into that same object. This removes the second map and second lookup while also avoiding rebuilding the base dictionary on every call.
- Keep all budget thresholds unchanged. The same exact-title and unknown-title regression tests remain required.


## Correction to registry refactor — 2026-12-29

The first attempt to move the dictionary to module scope introduced a malformed duplicate `export` and truncated adjacent helper exports because the scripted splice used a stale character offset after inserting the registry block. Both push and PR TypeScript checks correctly caught it (`TS2305`, `TS1030`). Restore the complete helper from the immediately preceding valid commit and apply the refactor using exact block replacements, not offset slicing. Keep all other files and the planned behavior unchanged; then rerun exact-head builds and preview.


## Final measured initial-chunk reduction — 2026-12-29

The corrected shared-map refactor type-checks, but both push and PR builds still report `210024 / 210000` (24 bytes over). The remaining avoidable initial-chunk cost is the setter import and explicit setter call in `App.tsx`.
- Keep the setter and base dictionary in `session-utils.ts`.
- Let the lazy `academy-demo-data.ts` fixture module import the setter and register its own exported map as a module-initialization side effect. The module is dynamically imported before fixture data is consumed, and its dependency is already shared with the app.
- Remove the setter import/call from `App.tsx`. This moves the registration call into the lazy fixture chunk and removes it from the initial app chunk, without changing timing or translation behavior.
- Test the lazy module's import/registration contract and retain the helper's eight exact mapping assertions. Do not alter the WIRD-068 budget.


## Final 20-byte WIRD-068 adjustment — 2026-12-29

Moving the registration side effect to the lazy module reduced the initial chunk to 210020 bytes, still 20 bytes above the unchanged 210000 ceiling. The remaining initial-chunk cost is the exported setter function retained for the lazy module.
- Replace the setter function with a direct export of the existing mutable session-text dictionary.
- The lazy fixture module imports that already-required dictionary and applies `Object.assign(sessionTextEnglish, demoSessionTitleTranslations)` at module initialization. This removes the extra initial-chunk function while keeping the same lazy registration timing and same title values.
- Keep the map object in the initial module because it already contains the pre-existing general translations; only the eight demo-specific entries remain in the lazy chunk.
- Update the focused test to assert the exported shared map is imported and populated by the lazy module. Budget remains unchanged.


## Exact-head visual-test harness mismatch — 2026-12-29

The completed visual run on the previous candidate head passed Arabic fallback but failed when the same row was checked after switching the UI to English:
- The app correctly translated the student name from `مريم علي` to `Mariam Ali`, while `teacher-calendar-metadata.mjs` continued searching the English row for the Arabic name.
- This is a test selector defect, not a product regression. Keep the product localization unchanged.
- Fix the harness to select the localized student label (`مريم علي` for Arabic, `Mariam Ali` for English) while continuing to assert the exact localized fallback title and duration. Add a contract assertion for the locale-specific selector.


## Contract-test variable correction — 2026-12-29

Both build×2 runs on the prior candidate head reached `npm run check` and failed only because the new WIRD-088 contract test referenced `src`, which is not declared in that test module. The already-loaded helper source variable is `sessionSource`. Correct the single assertion to use `sessionSource`; no product code change is indicated by this failure.
