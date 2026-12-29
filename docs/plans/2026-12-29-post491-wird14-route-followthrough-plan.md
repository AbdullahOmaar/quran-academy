# Plan — post-#491 release readback + WIRD-14 focused learning-route evidence

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main after #491: `8648c502f50f4aaabd9d6f66ae2cbc4e85ad69aa`
Branch: `qa/wird14-learning-route-followthrough-2026-12-29`
PR: one Draft PR; stop at exact-head Boss verdict.

## Goal

1. Verify and record the post-#491 live release against exact main SHA `8648c502f50f4aaabd9d6f66ae2cbc4e85ad69aa`: `/version.json`, public Home, and `/login`, read-only. Use the exact-main CI live capture and its terminal artifact; do not infer live status from the deploy trigger alone.
2. Advance one bounded sub-area of **WIRD-14 — learning states/focused routes**: exercise the existing Student, Teacher, and Admin `/learning` route at 390×844 and 1440×1000 in the isolated candidate preview. Verify real route content, reversible section disclosures, horizontal geometry, and mobile end-scroll clearance.
3. Record provenance and limits in the evidence ledger and product reference. This is candidate-preview UI evidence, **not authenticated production evidence**; WIRD-14 remains PARTIAL, with no map promotion.

## Inspection findings (before implementation)

- Main is `8648c502f50f4aaabd9d6f66ae2cbc4e85ad69aa`; PR #491 is merged by squash to this exact SHA. The only open PR is deferred #200; do not touch it.
- Cloudflare Deploy run `52555394852` completed SUCCESS for the exact main SHA. The TypeScript build run `52555394972` is still in progress at inspection; its exact-main live-home step has completed SUCCESS, including the script's strict deployment check of both the HTML build-commit marker and `/version.json` SHA, live JS entry HTTP status, Home at 390px (Arabic/English), and `/login` at 390px. Final artifact and terminal workflow result must be read before recording this as complete.
- The existing `live-learning-route-focused-audit.mjs` already supports an explicitly non-authenticated candidate-preview mode. It captures six role/viewport results, tests disclosure open/close restoration, checks 390px bottom-nav clearance and 1440px geometry, and rejects mutating PostgREST requests/runtime errors.
- The existing `live-production-role-mushaf.yml` automatically runs this focused audit for ordinary non-workflow-only PRs. A `qa/` branch is an approved local-preview namespace. Unless the owner has separately approved exact authenticated credentials for this exact branch (not assumed here), the workflow must remain in `VISUAL_DEMO_ONLY=true` mode. This batch explicitly does not request or use credentials.
- Current 29-item map is 20 PROVEN / 7 PARTIAL / 2 BLOCKED. WIRD-14's outstanding blocker is still natural backend error observation in an approved authenticated session; a candidate fixture cannot satisfy that. WIRD-18 also remains PARTIAL pending a complete real live postponement request/lifecycle.

## Planned files

1. This plan — first branch commit, before evidence-ledger/reference edits.
2. `docs/evidence/post-491-live-and-wird14-route-followthrough-2026-12-29.md` — populate only after exact-main run/artifact and PR candidate audit terminate.
3. `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md` — append a dated evidence note; preserve all existing rows and keep totals at 20/7/2.
4. `docs/product/wird-lesson-experience-phase1.md` — append a concise WIRD-14 QA provenance/reference note without changing product behavior or claiming feature completion.

No application runtime, visual design, workflow, Supabase, schema, or deployment source changes are planned. If CI exposes a concrete product defect, stop and prepare a separate written root-cause plan before any runtime edit.

## Validation and acceptance

- Post-#491 main verification: exact `expectedSha=deployedSha=8648c502f50f4aaabd9d6f66ae2cbc4e85ad69aa`; `/version.json` HTTP 200 and version `2.0.0`; Home and `/login` HTTP 200 at the verified viewport; record the exact JS bundle path/status and screenshots/summary artifact. The CI deploy trigger alone is not proof.
- Candidate WIRD-14 audit: exactly six captures (student/teacher/admin × 390/1440); every result is `demo_ui_only_BLOCKED_OWNER` / `candidate-preview-ui-only`; six screenshots and JSON records; route heading and sections present; disclosures reversible; no runtime errors or mutating requests; at 390px bottom nav visible and clearance non-negative; at 1440px no overflow/clipping.
- Focused audit and contract tests plus full `npm run check` and build workflows on the exact final PR head.
- Exact-head PR checks: build×2, validate×2, preview eligibility, live-production-qa, and GitGuardian terminal SUCCESS on one immutable head. `SKIPPED` is never PASS. The Boss verdict bootstrap may remain fail-closed pending Boss's independent verdict; do not bypass it.
- Publish one exact-head evidence comment only after all required checks and artifacts terminate on that same SHA. Then stop for Boss. No Ready, no assistant PASS, no self-merge.

## Safety, design and exclusions

- No production auth, `LIVE_DEMO_*`, credentials, sessions, or account changes.
- No production writes/deletes, class/session or postponement creation/decision, profile uploads, Supabase mutations, schema/RLS/migrations/secrets, cleanup, or price/package edits.
- Nusuk remains the ready UI/UX reference; no from-scratch redesign. Compact forms remain Bottom Sheets rising from below the persistent, pressable bottom bar with internal scrolling; crowded forms remain pages.
- Admin packages remain dynamic and sourced from admin-managed records; no hardcoded fallback.
- Public landing remains untouched; no public mascot.
- WIRD-14 stays PARTIAL; WIRD-18 stays PARTIAL unless a complete real live request/lifecycle is proven. Map totals remain 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- Nusuk `parityStatus=not_signed_off`. PR #200 remains deferred and untouched.


## Execution readback — 2026-12-29

- Post-#491 exact production readback passed in [run 52557069292](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52557069292), step 7. The log reports origin `https://wirdacademy.pages.dev`, expected/deployed SHA both `8648c502f50f4aaabd9d6f66ae2cbc4e85ad69aa`, bundle `/assets/index-BaMok3s7.js` HTTP 200, Home and Login captures at 390/1440, dynamic packages 8/40, 12/55, 16/70, no raw backend/runtime/console errors, no auth, and zero production writes/deletes/Supabase mutations. The script reads `/version.json` with cache bypass and checks its SHA; release label 2.0.0 is from the owner-provided release state. `strictConsoleErrors=false`.
- WIRD-14 focused candidate audit passed in the same run, step 41, on the initial plan-only PR head `12d6b5cf094b286a520a41a7f60b167d9334ef5d`: six role/viewport captures, four reversible disclosures per role, no runtime errors/mutating requests, 390px clearance 39.67/40.19/39.55px, and 1440px geometry. All captures are explicitly unauthenticated candidate-preview fixtures.
- Natural authenticated WIRD-14/WIRD-28 audit and authenticated role routes were SKIPPED/owner-blocked. No natural backend error was observed. WIRD-14 remains PARTIAL; map remains 20/7/2. WIRD-18 remains PARTIAL pending a complete real live postponement lifecycle.
- The first PR body guard failure was `change_claim_marker_missing`; the body was corrected with the truthful docs-only marker and the follow-up validate run `52557174861` succeeded. No code or head change was involved in that correction.
- This execution record updates the evidence ledger/product reference and therefore creates a new PR head. All mandatory checks and the candidate route audit must be revalidated on the final head; the initial candidate run is not relabelled as final-head evidence.
