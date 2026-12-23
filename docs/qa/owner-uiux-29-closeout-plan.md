# Plan: add authenticated 390px end-scroll proof (supplemental QA evidence)

## Goal
Add a read-only Playwright proof that the final in-flow content on the student, teacher, and admin home routes remains reachable above the fixed mobile bottom navigation after scrolling to the true end of the document at 390x844. Capture named screenshots and machine-readable geometry. This is supplemental end-scroll evidence; it does not automatically close any of the 29 owner UI/UX map items.

## Scope
- Add `apps/web/scripts/live-bottom-nav-end-scroll-390.mjs`.
- Update `.github/workflows/live-production-role-mushaf.yml` to run the new proof with the existing authenticated demo credentials, add this branch to the PR UI/UX-only allowlist, and preserve read-only post-deploy classification.
- Do not touch application runtime components, Supabase schema/RLS/migrations, secrets, prices, production sessions, #200, or landing-page files.
- Do not alter the single scheduled production session or send any production write requests.

## Checks
- Authenticate independently as student, teacher, and admin using existing Supabase Auth test credentials.
- Wait for the app shell and workspace to settle.
- At 390x844, scroll the document to its actual end and measure the last visible in-flow content against the fixed bottom-nav top edge.
- Fail if horizontal overflow exists, the bottom nav is missing, or the last content bottom is behind/under the nav.
- Save one named screenshot and JSON metrics file per role plus a summary.
- Run the repository build/validate checks and the targeted workflow CI; all results must be on this branch's exact head.

## Acceptance
- Three authenticated roles pass at 390px with zero runtime errors.
- Each role's last content is visible above the bottom navigation at maximum scroll.
- Workflow is read-only; request log contains no mutating application-data requests. The exact authenticated `POST /rest/v1/rpc/academy_visible_people` call is permitted only because it invokes a SQL `STABLE` read-only directory function; all other non-safe PostgREST methods remain failures.
- No production data/session mutation occurs.
- This proof alone does not change the 29-item map. The source plan names original item #06 as compact cards/alignment; end-scroll is a separate QA proof until an authoritative owner map resolves the numbering. Keep the map at 15 proven / 11 partial / 3 blocked unless independent item evidence changes it.


## Follow-up plan after first CI evidence (2026-12-23)

### Diagnosed failure
The first authenticated 390px run reached the true document end for all three roles and found the bottom nav fixed at y=780..844. The selected "last content" was the nested `main.dashboard-content` container itself (bottom≈844), not the last visible text/content leaf. That container includes its own bottom padding, so comparing its outer box to the fixed nav falsely reports a 64px overlap. The current failure is therefore a measurement-selector defect, not evidence that the last actual content is obscured. The log evidence is in workflow run 51210382984, job 158175293844.

### Goal
Correct the read-only proof to measure the last visible in-flow content leaf, excluding layout containers whose bottom edge includes intentional navigation clearance. Also make the consolidated workflow result require this new proof so a failed test cannot be represented as an overall pass.

### Scope
- Update only `apps/web/scripts/live-bottom-nav-end-scroll-390.mjs`: identify visible, non-empty, in-flow terminal text/content elements and report their geometry, rather than selecting a large `main.dashboard-content` container.
- Update only `.github/workflows/live-production-role-mushaf.yml`: pass the new step outcome into the evaluator, persist it in outcomes, and require both successful step outcome and a `summary.json` with status `passed` in the UI/UX gate.
- Keep the test authenticated and read-only. No app runtime/CSS changes unless the corrected evidence independently proves an actual UI defect; if it does, stop and write a separate explicit plan before touching UI code.
- Do not alter data, session, schema/RLS, secrets, pricing, #200, landing page, or buy Browser Use credits.

### Checks and acceptance
- CI build, validate, and live-production-qa must pass on one exact head.
- The proof must pass student, teacher, and admin at 390x844, with actual last content leaf clearance >= 0px above the fixed nav, no horizontal overflow, no runtime errors, and no REST writes.
- The consolidated JSON must show `bottom_nav_end_scroll: success`; it must fail closed when the step or summary is missing/failed.
- This proof alone cannot move original map item #06: the source plan names it compact cards/alignment. Keep the 15/11/3 map unchanged until a distinct authoritative mapping and item-specific evidence exist.


## Follow-up plan after second exact-head CI evidence (2026-12-23)

### Diagnosed failure
On PR head `45b56b765a42a27c529ec8b78c6709f691696037`, the new end-scroll step reached all three authenticated roles, but each role was marked as having attempted a production write because the application called `POST /rest/v1/rpc/academy_visible_people`. This is a false positive in the test's request classifier: PostgREST uses HTTP POST for RPC calls even when the SQL function is read-only. The current migration `supabase/migrations/20261220104500_os211_directory_query_plan.sql` defines `quran_academy.academy_visible_people(uuid)` as `LANGUAGE SQL STABLE SECURITY DEFINER`; its function body is SELECT/CTE-only and contains no INSERT, UPDATE, DELETE, or MERGE. The request is used by `apps/web/src/lib/sync.tsx` to read the authenticated member directory. Exact log evidence: workflow run `51212122236`, job `158185125220`; the same exact path was the only request flagged for student, teacher, and admin.

### Goal
Correct only the read-only request classifier. Preserve a fail-closed guard for every other non-GET/HEAD/OPTIONS request to PostgREST, and keep explicit evidence that the allowed RPC was observed.

### Scope and implementation plan
- In `apps/web/scripts/live-bottom-nav-end-scroll-390.mjs`, allow only the exact path `/rest/v1/rpc/academy_visible_people` when the method is POST. Record it separately as `readOnlyPostgrestRequests`.
- Continue to classify every other POST/PATCH/PUT/DELETE request under `/rest/v1/` as a mutation and fail the proof. Do not use a broad RPC allowlist or allow all POSTs.
- Add contract coverage to the existing `live-role-audit-contract.test.mjs` (already included in `npm run check`) proving the allowlist is exactly one path and the backing SQL function remains STABLE and DML-free.
- Do not modify application UI/CSS, Supabase schema/migrations/RLS, secrets, production records, session state, pricing, #200, landing page, or deployment settings.

### Item-map correction
The source plan's numbered item #06 is compact cards and correct alignment. PR #348 proves a different property: end-of-document content clearance above the mobile bottom bar. The 29-item map therefore remains 15 proven / 11 partial / 3 blocked until the owner mapping source explicitly connects these requirements. A successful end-scroll test will be reported as supplemental evidence, not as closure of original item #06.

### Acceptance
- Targeted contract test passes.
- The live end-scroll proof passes for student, teacher, and admin at 390x844, records the exact read-only RPC separately, and reports zero other mutating requests and zero runtime errors.
- All four PR checks pass on one exact, stable head before merge.
