# WIRD-26 — post-merge session identity evidence archive

Date: 2026-12-23
PR: #359 — https://github.com/AbdullahOmaar/quran-academy/pull/359
PR head: `7a6a0a7ebcdc837bf4336d04914e3be90a59aee5`
Merge commit / deployed main: `91699db8a8c6927452132def73cac8051a29ba4a`
Archive PR: #360 — https://github.com/AbdullahOmaar/quran-academy/pull/360
Archive branch: `docs/archive-wird-26-live-evidence-2026-12-23`
Owner archive target: 2026-12-23 12:00 EET.

## Judgment

**WIRD-26 is PROVEN.** The post-merge live production trace completed for student, teacher, and admin. Within each role, the calendar, lesson detail, and Mushaf-open identifiers are exactly equal for the same assigned non-demo lesson; the detail title matches the selected calendar row. A 390×844 viewport screenshot is now permanently committed in this repository.

The 29-item map is updated from 16 proven / 10 partial / 3 blocked to **17 proven / 9 partial / 3 blocked**. #14 remains PARTIAL. Nusuk parity remains `not_signed_off`.

## Exact evidence and provenance

- PR #359 head: `7a6a0a7ebcdc837bf4336d04914e3be90a59aee5`.
- Merge commit and deployed main SHA: `91699db8a8c6927452132def73cac8051a29ba4a`.
- Deploy workflow run `51301837494`: completed SUCCESS; Cloudflare accepted the Pages build trigger (request id `cd904c9d-fc46-4e0d-b6c2-b6faa795f9cb`).
- Post-deploy live workflow run `51301879993`: completed SUCCESS on the exact deployed SHA.
  - Public homepage and admin Bottom Sheet at 390px: SUCCESS.
  - Live bundle parity against the exact deployed commit: SUCCESS.
  - Public desktop English homepage: SUCCESS.
  - Authenticated G3 desktop English student/teacher/admin matrix: SUCCESS.
  - Authenticated student/teacher/admin 390px journey: SUCCESS.
- The live homepage HTML exposed `wird-build-commit=91699db8a8c6927452132def73cac8051a29ba4a`; the workflow's bundle parity verifier also passed.
- Live evidence artifact: `17650005534`, `live-filled-demo-390.zip`, SHA-256 `c4900ccfba22e86d035f2a7c6123663cb89946085cbfe5189ca57363223e4856`. Artifact source: `https://github.com/AbdullahOmaar/quran-academy/actions/runs/51301879993`.
- Permanent image: `docs/evidence/2026-12-23/session-identity-390.png`; 390×844 PNG, cropped from the original full-page live screenshot `student-lesson-detail-live-390.png` (390×1226) captured by Playwright at viewport 390×844 from `https://wirdacademy.pages.dev`.
  - SHA-256 of committed PNG: `fac1c114c9697cca468db01b7cde8fdbfba6be6bd719601d2dc0fc9969378a8b`.
  - Git blob SHA: `40da9d8aad62396f318937100c5e79a5b189511c`.

## Same-lesson trace

The live run exercised the same already-assigned, non-demo lesson from calendar → canonical lesson detail → Mushaf open. For each role, the equality holds:

| Role | calendarSessionId = lessonDetailSessionId = mushafSessionId | Detail title |
|---|---|---|
| Student | `1a4d2122-b9c7-4ee5-aa65-b81e2b729e47` | متابعة حفظ سورة الفاتحة — وِرد أكاديمي |
| Teacher | `1a4d2122-b9c7-4ee5-aa65-b81e2b729e47` | متابعة حفظ سورة الفاتحة — وِرد أكاديمي |
| Admin | `10d5f514-e720-4d82-9364-f3687037ffcc` | متابعة حفظ سورة الملك — وِرد أكاديمي |

For all three roles:
- Calendar row status: `assigned_non_demo_row_visible`.
- Detail status: `passed_title_matches_calendar_row`.
- Mushaf status: `passed_reader_open`, using `real_pointer_click`.
- Reader rendered; bottom navigation remained visible.
- `productionWrites: 0`, `productionDeletes: 0`, `attendanceWrites: 0`, `assessmentWrites: 0`, `homeworkWrites: 0`, `mushafPositionWrites: 0`, `wordBroadcasts: 0`.
- `ownerBlockers: []`; `runtimeErrors: []`.

Student and teacher were assigned the same lesson ID; admin's own assigned non-demo lesson has its own matching calendar/detail/Mushaf ID. The criterion is per-role same-lesson identity, not that all roles must share one class assignment.

## Separate blockers — not part of #26

- Quran.ws cross-account same-word synchronization was **SKIPPED**, not passed. Artifact `17649002085` records `blocked_missing_owner_managed_credentials`; the missing secret is `LIVE_DEMO_MUSHAF_SESSION_ID`. The Mushaf reader itself did open in the lesson context for all three roles; this does not prove cross-account word synchronization.
- The student-to-admin postponement step's GitHub check concluded SUCCESS because the script exited normally, but its artifact `17648138711` records `BLOCKED-OWNER`. Missing secrets: `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` and `LIVE_DEMO_POSTPONEMENT_SESSION_ID`. No request was created, no decision was made, and no production write occurred. Do not count this as postponement functionality proof.
- Browser Use visual session could not be started because its project had insufficient credits. The independent GitHub Playwright live workflow supplied the verified production screenshots and route trace.
- Main TypeScript build workflow run `51301837284`: `npm run build`, `npm run check`, syntax checks, and demo fixture build succeeded; the remaining local visual/role suite was still RUNNING at the last check. Do not call the entire main CI run green until it completes.
- PR #359's `live-production-qa` check was `SKIPPED`; this remains a constraint, not a pass.

## Production safety

- The WIRD-26 live lesson trace is read-only and explicitly reports zero production writes/deletes, zero attendance/assessment/homework writes, zero Mushaf position writes, and zero word broadcasts.
- The separate postponement path was safely blocked by missing opt-in/session secrets; its step status SUCCESS is not a functional pass.
- No Supabase schema, RLS, migration, environment, secret, pricing, package, attendance, homework, assessment, class, or account data was changed by this evidence work.
- No manual deployment; automatic Pages deployment remains enabled.

## Owner-map judgment

- #26: **PROVEN** by the post-merge live same-ID trace plus the permanent repository screenshot above.
- #14: **PARTIAL**; per-role loading/empty/error evidence remains incomplete.
- 29-item total: **17 proven / 9 partial / 3 blocked**.
- Nusuk parity: `not_signed_off`; this proof does not sign off UI pixel parity.
