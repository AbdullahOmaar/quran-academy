# Wird 29-item evidence closeout + Nusuk 390 owner pack

Date: 2026-12-23
Repository: `AbdullahOmaar/quran-academy`
Base: `main` at `a8f484a12a3fdfc0a9c7166dad0a693d7e20138a`
Scope: evidence and approval preparation only. No product runtime changes, no Supabase writes, no migrations/RLS/env changes, no pricing or package edits, no lesson/session creation.

## Executive status

The controlling baseline remains **16 proven / 10 partial / 3 blocked**. This document does not promote any partial item without evidence that satisfies its stated acceptance condition. It records new evidence gathered from PR #352's live-production QA artifacts and the post-merge run, while distinguishing production-live captures from local preview captures.

- PR #352 head: `b433a2f2b0ca605e83f659b85c2757a80759c54c`
- PR #352 merge: `a8f484a12a3fdfc0a9c7166dad0a693d7e20138a`
- Live QA run: [51251590080](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080)
- Post-merge build/visual run: [51254466133](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51254466133)
- Live role/Mushaf artifact: [17629304174](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080/artifacts/17629304174)
- Nusuk side-by-side artifact: [17629526814](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080/artifacts/17629526814)
- Nusuk diagnostics artifact: [17629697430](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080/artifacts/17629697430)

### Evidence classification

- **Read**: source or workflow code inspected; not a runtime claim.
- **CI-tested**: automated test passed on the named run/commit; preview fixtures remain preview evidence.
- **Live-seen**: evidence JSON names `https://wirdacademy.pages.dev` as origin and matches the deployed SHA. A localhost/127.0.0.1 capture is not live production evidence.
- `SKIPPED`, `OWNER_BLOCKED`, `NOT_RUN` are never PASS.

## The ten partial items — one-by-one disposition

| Item | New/confirmed evidence | What it establishes | Why it remains partial / exact closure requirement | Owner / date |
|---|---|---|---|---|
| **06 — card density/alignment** | Live role-home PNGs at 390×844 for student/teacher/admin, light/dark, preserved in `docs/evidence/assets/2026-12-23/390/role-home/`; side-by-side official-store comparisons in artifact 17629526814. | The three Wird home screens can be reviewed at the target width. Student and teacher hierarchy is visible; admin density is visibly heavier. | Nusuk comparison source is promotional/store artwork, not a raw equivalent in-app screen. It cannot settle like-for-like card density. Required: owner-supplied raw Nusuk screen for the same role/screen/state at 390px, then matched comparison and owner review. | Owner supplies reference; project assistant prepares comparison. Date: not committed by owner. |
| **07 — colors/type/tokens** | Read `docs/NUSUK-RESOURCES.md`; authenticated theme diagnostics artifact 17629697430 records role/theme geometry and CSS measurements. | Current Wird light/dark theme and measured geometry are documented. | No raw internal Nusuk token export or approved source-of-truth values for font, colors, radii, spacing. Store artwork is not a token specification. Required: owner-approved Nusuk token source or explicit token values with provenance. | Owner provides/approves source; assistant records diffs. Date: not committed by owner. |
| **10 — settings matrix** | Live drawer captures for all three roles in artifact 17629304174; role matrix covers 70 routes and 390/1440. Student/teacher drawer shows theme/reminder preferences. | Drawer entry, visible preferences on student/teacher, role navigation and geometry. | Admin settings-equivalent interactions and complete settings state matrix (open/change/cancel/return) are not proven. No preference was saved in production. Required: read-only account/permission to inspect each role's settings; use non-persisting controls only. | Assistant; owner supplies approved test accounts/permissions. Date: not committed by owner. |
| **11 — avatar/photo flow** | CI-tested in post-merge run 51254466133 (`npm run check`): `apps/web/scripts/wird-109-113-profile-media-recovery.test.mjs` covers account-bound reads, stale response rejection, MIME allowlist, 3 MiB limit, private path and persist-before-signed-URL ordering. Drawer screenshots show avatar/camera affordance. | Source-level upload safety and visible affordance. | No live trace of file picker/camera permission/selection/cancel/upload/save/reload on an approved account. Source contract is not live device permission evidence. Required: owner-authorized test account and a non-production test media target or explicitly approved safe test profile. | Assistant; owner authorizes safe test account/target. Date: not committed by owner. |
| **14 — learning states** | CI-tested `learning-modules-resilient-load.test.mjs`; post-merge run 51254466133 steps 20–22 cover learning report/activity and academy-local dates, step 32 passes the recitation-error → daily-exercise/review path at 390px, and step 35 captures the 390px Arabic/English light/dark route matrix. Artifact [17631070406](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51254466133/artifacts/17631070406). | Independent source loading and partial-section resilience are covered by source tests; learning routes and date rendering are exercised in the run. | A full role × theme × loading/empty/error visual matrix is still missing. Step 32 of post-merge run tests one recitation-error → daily-exercise/review journey, not every learning module/state. Required: capture explicit loading/empty/error for all three roles and both themes, with source origin and commit in each summary. | Assistant. Date: next evidence run; no committed owner deadline. |
| **17 — teacher waiting state in dark theme** | Theme matrix artifact includes teacher light/dark captures at 390 and 1440; teacher route screenshots exist. | The teacher shell and theme render at both viewports. | The specific waiting-state content is not isolated in a verified screenshot for dark mode at both widths. A dark home screenshot is not the waiting state. Required: authorized existing waiting-state record or deterministic non-persistent fixture, then 390/1440 captures. | Assistant; owner provides existing authorized state if live data is required. Date: not committed by owner. |
| **18 — postponement badge/count** | Latest read-only live operational summary shows pending postponement count = 0; PR #352 CI captures the postponement UI path. | Empty/zero state and route affordance are visible. | No non-zero existing postponement request was available. Do not create/update production requests to force a badge. Required: owner identifies an existing authorized non-zero record for read-only inspection; otherwise keep partial. | Owner identifies existing record; assistant reads only. Date: not committed by owner. |
| **22 — teacher availability editor** | Read/tested source: `TeacherAvailabilityEditor` and its contract in `wird-063-067-accessibility-contract.test.mjs` (load/save/error/success validation). | Source contract handles empty schedule and invalid intervals; no production schedule was saved. | No independent live open-and-interact trace on an authorized teacher account. Required: owner-approved teacher account; open/read/edit locally in UI, cancel without saving; capture state and confirm no mutation requests. | Assistant; owner supplies account/permission. Date: not committed by owner. |
| **26 — connected calendar → lesson → Mushaf lifecycle** | Live artifact 17617760228 / run 51222370133 records teacher calendar → same lessonId → lesson details → Mushaf opened by real pointer click; writes=none and wordBroadcasts=none. PR #352 run 51251590080 also preserves lifecycle operations as skipped under read-only UI scope. | Read-only opening of the same lesson context and Mushaf entry is proven for the recorded teacher path. | Full attendance/assessment/homework/notes lifecycle is not proven; lifecycle steps were SKIPPED/OWNER_BLOCKED. No lesson/session may be created or changed. Required: owner supplies an existing authorized lessonId and read-only access to its attendance/assessment/homework/notes records; capture one continuous trace. | Owner supplies existing lessonId/permissions; assistant captures read-only trace. Date: not committed by owner. |
| **28 — mascot loading/empty/error states** | CI-tested in post-merge `npm run check`: `wird-mascot-internal-contract.test.mjs` verifies role usage, distinct loading/empty/error poses, reduced-motion safety and asset sizing; production-live Home screenshots show mascot placement. Artifact 17631070406 does not contain a per-role × theme × state live mascot matrix. | Component contracts, asset variants and home placement are covered. | No live visual matrix of loading/empty/error for each role and theme. A source contract does not prove each rendered state on the live app. Required: deterministic non-persistent fixture and screenshots for 3 roles × 2 themes × 3 states. | Assistant. Date: next evidence run; no committed owner deadline. |

### What was not done

- No production records were inserted, updated, deleted, or otherwise mutated.
- No sessions/classes or postponement requests were created.
- No profile photo was uploaded or camera/file permission invoked.
- No teacher availability was saved.
- No pricing/package preview was saved; admin pricing remains dynamic and owner-controlled.
- No Supabase schema, RLS, migration, environment, or secret changes.
- PR #200 was not read-modified, commented on, rebased, or otherwise touched.

## البنود المحجوبة الثلاثة — نص المانع والمالك

| البند | المانع الحرفي كما هو في سجل الدليل | المطلوب لرفع الحجب | المالك / الموعد |
|---|---|---|---|
| **02 — حركة الشخصية** | `الأصول Raster/pose sheets مسطحة؛ لا توجد طبقات مستقلة معتمدة لتحريك اليد/الشريط/العين.` | المالك يوفّر ملفات طبقات شفافة/مصدرًا معتمدًا أو يقرر صراحة عدم طلب الحركة المستقلة. لا نرسم بديلًا ولا نعيد بناء الشخصية من الصفر. | المالك يوفّر/يعتمد الأصول؛ الموعد غير محدد من المالك. |
| **16 — مزامنة المصحف بين جلستين** | `غياب LIVE_DEMO_MUSHAF_SESSION_ID يمنع اختبار مزامنة كلمتين/جلستين حيًا. الفتح للقراءة فقط لا يثبت المزامنة.` | المالك يوفّر معرف جلسة موجودًا ومصرحًا به وحسابي اختبار؛ الفحص قراءة فقط ولا ينشئ جلسة أو يبث موضع قراءة. | المالك يوفّر المعرف والصلاحيات؛ الموعد غير محدد من المالك. |
| **25 — إرسال رسائل الأدمن** | `صلاحية إرسال رسائل الأدمن غير موجودة في عقد الصلاحيات الحالي؛ لا تعديل API/RLS دون قرار المالك.` | قرار مالك صريح حول صلاحية الإرسال وحدودها قبل أي تعديل API/RLS. لا نوسّع الصلاحيات أو نختبر كتابة إنتاجية. | المالك صاحب القرار؛ الموعد غير محدد من المالك. |

هذه البنود تظل **محجوبة** حتى تحقق الشرط؛ لا تُحوّل إلى جزئية أو مثبتة بالاستنتاج.

## Nusuk 390 owner approval pack

### Purpose and approval boundary

This is an **owner review pack**, not an approval claim. `parityStatus=not_signed_off` remains unchanged. The available Nusuk reference inputs are official Apple App Store / Google Play assets, but they are classified by the capture manifest as promotional/store assets, not raw in-app screen captures. Consequently:
- the 4 side-by-side outputs are directional only;
- there is no like-for-like Nusuk Admin reference;
- no pixel-parity claim is made;
- owner sign-off is still required before any UI redesign or parity status change.

### Side-by-side files

[Download/view comparison artifact 17629526814](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080/artifacts/17629526814)

- `student-light-390-official-nusuk-vs-wird.png`
- `student-dark-390-official-nusuk-vs-wird.png`
- `teacher-light-390-official-nusuk-vs-wird.png`
- `teacher-dark-390-official-nusuk-vs-wird.png`

Each comparison is 390px Wird candidate vs official Nusuk store asset. **Important:** artifact metadata says the Wird candidate side is PR preview (`http://127.0.0.1:4173`), not the production origin. Do not represent these four composites as a post-deploy live comparison.

### Internal Wird screens — real preserved 390×844 PNGs

The following six files are preserved in Git and were read back with matching size/SHA-256 in the prior closeout:

| Role | Light | Dark |
|---|---|---|
| Student | [student-light](assets/2026-12-23/390/role-home/baseline-student-light-390-00-viewport.png) | [student-dark](assets/2026-12-23/390/role-home/baseline-student-dark-390-00-viewport.png) |
| Teacher | [teacher-light](assets/2026-12-23/390/role-home/baseline-teacher-light-390-00-viewport.png) | [teacher-dark](assets/2026-12-23/390/role-home/baseline-teacher-dark-390-00-viewport.png) |
| Admin | [admin-light](assets/2026-12-23/390/role-home/baseline-admin-light-390-00-viewport.png) | [admin-dark](assets/2026-12-23/390/role-home/baseline-admin-dark-390-00-viewport.png) |

These are production-live Role Home screenshots from the prior authenticated capture set. They do not imply full role-flow coverage.

### Official Nusuk sources

- [Apple App Store — Nusuk](https://apps.apple.com/us/app/nusuk-%D9%86%D8%B3%D9%83/id6469515422)
- [Google Play — Nusuk](https://play.google.com/store/apps/details?id=com.moh.nusukapp)

### Visual review and owner decisions

- Student light/dark: Wird hierarchy is readable; the Nusuk source is a promotional phone/wallet composition, not an equivalent student dashboard.
- Teacher light/dark: the next-class/action hierarchy is visible in Wird; the Nusuk source is promotional and does not show an equivalent teacher dashboard.
- Admin light/dark: internal Wird screen is available; no equivalent Nusuk Admin reference exists in the official source set.
- Existing visual debt: teacher secondary text density and admin dashboard density require owner review. No redesign is included in this evidence-only PR.

Owner decision fields to complete outside this PR:
1. Supply raw Nusuk in-app 390px captures for matching Student, Teacher and (if available) Admin screens, or explicitly accept store assets as directional-only references.
2. Approve or reject the documented visual differences.
3. Approve the source of truth for color/type/spacing tokens.
4. Only after explicit sign-off may a separate UI implementation scope be opened.

## Verifiable evidence index

- [PR #352](https://github.com/AbdullahOmaar/quran-academy/pull/352)
- [Live production QA run 51251590080](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080)
- [Post-merge run 51254466133](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51254466133) — SUCCESS; all 39 build/visual steps completed.
- [Post-merge responsive/profile evidence artifact 17631070406](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51254466133/artifacts/17631070406)
- [Live role screenshots artifact 17629304174](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080/artifacts/17629304174)
- [Nusuk comparison artifact 17629526814](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080/artifacts/17629526814)
- [Nusuk diagnostics artifact 17629697430](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51251590080/artifacts/17629697430)
- [Previous 29-item baseline and status ledger](owner-visual-delivery-and-29-map-2026-12-23.md)
- [Six-image manifest](visual-review-390-manifest-2026-12-23.json)

## Final disposition

No partial item is promoted solely from a store-promo comparison or a local preview screenshot. The current defensible ledger remains **16 proven / 10 partial / 3 blocked**. The owner pack is prepared for review; Nusuk remains `not_signed_off`.
