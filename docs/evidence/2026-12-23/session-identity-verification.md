# WIRD-26 — post-merge session identity evidence archive

Date: 2026-12-23
PR: #359 — https://github.com/AbdullahOmaar/quran-academy/pull/359
PR head: `7a6a0a7ebcdc837bf4336d04914e3be90a59aee5`
Merge commit / current main at archive-branch creation: `91699db8a8c6927452132def73cac8051a29ba4a`
Archive branch: `docs/archive-wird-26-live-evidence-2026-12-23`
Owner archive target: 2026-12-23 12:00 EET.

## Scope and acceptance

Archive the permanent 390px lesson-detail evidence produced by the post-merge live run, and preserve the exact provenance. The WIRD-26 identity criterion is:
`calendarSessionId === lessonDetailSessionId === mushafSessionId`
for the same already-assigned, non-demo lesson, with the detail title matching the selected calendar row.

The durable image must be committed in this repository at:
`docs/evidence/2026-12-23/session-identity-390.png`

The evidence report must distinguish:
- source/code inspection;
- automated test execution;
- live production observation;
- CI success, build success, deployment request success, and live SHA/bundle verification.

`SKIPPED` is never treated as success. The live-production-qa PR check for #359 was SKIPPED by design.

## Verified so far

- #359 merged by squash: `91699db8a8c6927452132def73cac8051a29ba4a`.
- Main branch resolves to the merge commit.
- Deploy workflow run `51301837494` completed SUCCESS. Its job log confirms Cloudflare accepted the Pages build trigger (request id `cd904c9d-fc46-4e0d-b6c2-b6faa795f9cb`); this is not by itself proof that the new bundle was live.
- Public production HTML now exposes `wird-build-commit=91699db8a8c6927452132def73cac8051a29ba4a`.
- Post-deploy live run `51301879993`:
  - deployed public homepage and admin Bottom Sheet at 390px: SUCCESS;
  - exact live bundle compared with exact deployed commit: SUCCESS;
  - public desktop English homepage: SUCCESS;
  - authenticated G3 desktop English role matrix: SUCCESS;
  - authenticated student/teacher/admin 390px demo: RUNNING at last observation.
- Main TypeScript build run `51301837284`:
  - `npm run build`, `npm run check`, syntax checks, demo fixture bundle: SUCCESS;
  - local visual/role screenshot suite: RUNNING at last observation.
- Browser Use visual session could not be started because its project had insufficient credits. The independent GitHub Playwright live workflow is the verification channel; no Browser Use success is claimed.
- TinyFish public fetch observed the public homepage and `/login` without signing in or submitting forms.

## Production safety

- Intended proof path is read-only; no create/update/delete of production classes, attendance, assessment, homework, pricing, packages, or account data.
- The live lesson proof records `productionWrites: 0`, `productionDeletes: 0`, `attendanceWrites: 0`, `assessmentWrites: 0`, `homeworkWrites: 0`, `mushafPositionWrites: 0`, and `wordBroadcasts: 0` in its source-level evidence object. Runtime result must be confirmed from the final run artifact before treating this as observed.
- No Supabase schema, RLS, migration, environment, or secret changes.
- No manual deployment; automatic Pages deployment remains enabled.

## Final runtime result and permanent screenshot

Pending completion of run `51301879993`. Append the final run conclusion, exact role/session IDs (redact credentials only), screenshot origin, exact screenshot dimensions, and artifact SHA here. Copy the lesson-detail screenshot to the durable repository path above. If no legitimate assigned non-demo session is available, retain #26 as partial and record the precise owner blocker; do not fabricate a lesson.

## Owner-map judgment

At the last confirmed baseline, the 29-item map remains 16 proven / 10 partial / 3 blocked, with Nusuk parity `not_signed_off`. #26 remains PARTIAL until the runtime same-ID trace and permanent 390px repository screenshot are both verified. #14 remains PARTIAL: per-role loading/empty/error evidence is not complete. The three blocked items remain blocked; no status is inferred from this PR alone.
