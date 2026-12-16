# WIRD learning and operations batch — 2026-12-16

## Scope and execution plan

Repository: AbdullahOmaar/quran-academy  
Base: 017c671f3d0821f3c8a8428a6346562d8343d529 (PR #206 merge)  
Working branch: feat/wird-learning-ops-mushaf-2026-12-16

One branch and one PR for this batch. PR #200 remains untouched. No public web/search, Browser Use, TinyFish, or production database writes are part of this work.

### Goals
1. Repair the post-deploy live 390px verifier so it compares the Pages alias to the exact production bundle built before the demo-fixture build.
2. Make student postponement requests durable in the academy database, visible to administration, and make admin decisions persist together with the approved session-time change.
3. Preserve admin-managed, database-backed packages/prices on the public homepage. The existing PublicPlans and PlansAdmin flow already reads/writes the canonical plans table; the crowded 11-control plan editor is promoted to a dedicated page by the existing form-presentation rule.
4. Keep the internal Mushaf reader gated until a complete, verified, licensed Hafs word corpus is available. Keep the word-level realtime transport and safe Coming Soon state; do not fabricate Quran text or word IDs.
5. Inspect the guided-tour implementation and fix only grounded defects. If no implementation or defect list is present, record an owner blocker rather than inventing a new tour.

### Files inspected / changed
- .github/workflows/typescript-build.yml: record LIVE_EXPECTED_BUNDLE immediately after the production-configured build and before the demo fixture overwrites dist.
- .github/workflows/os213-215-live-mushaf.yml: key validation concurrency by exact commit SHA and do not cancel an in-flight exact-head validation run.
- apps/web/scripts/bottom-sheet-contract.test.mjs: assert production-bundle capture ordering and dedicated-page handling for crowded plan forms.
- apps/web/src/lib/sync.tsx: include postponement rows in the authenticated workspace snapshot; add authenticated request creation and admin decision persistence with rollback of the session time if the decision update fails.
- apps/web/src/App.tsx: load persisted postponements; send student requests to the database for authenticated users; persist admin decisions before changing local state. Demo mode remains local-only and is not treated as live proof.
- apps/web/scripts/wird-058-062-admin-operations-contract.test.mjs: guard the request/read/decision persistence path and existing RLS policies.
- apps/web/src/LiveMushafPanel.tsx and its scoped styles: retain a designed, licensed-corpus-gated reader surface with no raw transport errors. It is intentionally not integrated into customer lesson routes until corpus provenance and the corresponding server authorization migration are verified.

### Acceptance checks
- npm run build and npm run check pass on the exact PR head.
- The post-deploy 390px check observes the exact production bundle and passes the Bottom Sheet internal-scroll / visible-bottom-nav hit-test.
- Homepage and login are checked at 390px; authenticated student/teacher/admin live screenshots are claimed only when owner-provided demo credentials exist. Demo fixtures are explicitly not authenticated production proof.
- Student request insert, admin request visibility, decision persistence, and session move are covered by source-contract tests and existing RLS policies.
- Public prices remain loaded from active admin-managed plan records; no price is hardcoded into the homepage.
- No PR #200 changes; no Supabase migration or production database mutation.

## BLOCKED-OWNER

- Hafs corpus owner/source: the repository contains no complete word-level Hafs dataset or source/license manifest. The existing OS-213..215 proposal requires source name, version, SHA-256 checksum, license, stable word IDs, and RLS. No Quran text or heuristic tokenization will be shipped until the owner supplies or explicitly approves a verifiable licensed corpus.
- Guided-tour owner/defect evidence: no tour component, tour selectors, or defect list was found in the canonical app source. Provide the exact affected route/screenshots or restore the tour source; do not invent a new tour experience in this batch.
- Authenticated live role evidence: GitHub Actions role screenshots require LIVE_DEMO_STUDENT_EMAIL/PASSWORD, LIVE_DEMO_TEACHER_EMAIL/PASSWORD, and LIVE_DEMO_ADMIN_EMAIL/PASSWORD. If absent, the workflow records the blocker; fixtures are not substituted as authenticated live proof.

## Design and safety rules
Nusk remains the UI/UX reference. Reuse the existing component and style system. Compact forms use bounded Bottom Sheets with internal scroll and visible persistent navigation; crowded forms become dedicated pages. No raw backend errors for disabled features. Owner-controlled financial values are not invented or changed.
