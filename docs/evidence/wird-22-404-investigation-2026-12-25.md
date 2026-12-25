# WIRD-22 exact-head 404 investigation — 2026-12-25

## Final-head CI result

Head: `def0048bb3174725143162e05da67d1f74efd9fa` (PR #374).

- `validate`: SUCCESS
- `GitGuardian Security Checks`: SUCCESS
- `build` run `51685805799`: SUCCESS
- `build` run `51685806255`: SUCCESS
- `live-production-qa` run `51685805745`: FAILURE
- Failed step: `Verify WIRD-22 against candidate PR preview without saving`.
- Exact failure: authenticated GET `/rest/v1/teacher_availability` returned HTTP 404. The step issued GET only; no POST/PUT/PATCH/DELETE.

## Source and schema audit (read-only)

1. `apps/web/src/lib/teacher-availability.ts` resolves the teacher row, then reads `teacher_availability` using the configured Supabase client. The application query is a normal PostgREST table read; there is no alternate endpoint or source-side fallback that can return the persisted availability rows.
2. `apps/web/src/lib/sync.tsx` creates the Supabase client with `db: { schema: config.schema }`. The same module's profile-media client uses `VITE_SUPABASE_DB_SCHEMA`. The Supabase README specifies `VITE_SUPABASE_DB_SCHEMA=quran_academy`.
3. The migration `supabase/migrations/20261216030000_wird_043_045_teacher_availability_and_atomic_conflicts.sql` exists on this head. It creates `quran_academy.teacher_availability`, enables RLS, adds member/teacher-admin policies, and grants authenticated CRUD privileges.
4. The canonical `supabase/schema.sql` also contains the table, RLS policies, and grants.
5. `supabase/README.md` states that the dedicated Supabase project reference is not verified in the connected account, instructs the owner to expose `quran_academy` in Project Settings → API → Exposed schemas, and records that the schema has not yet been applied to the live project because the connected integration lacks access to the project reference documented there.

## Root-cause boundary and owner action

This is not a fixable application-source defect based on current evidence. The app is already querying the configured `quran_academy` schema, and both the migration and canonical schema define the exact table. A PostgREST 404 at that endpoint is consistent with the target project's table migration not being applied or the schema not being exposed/refreshed. The available evidence cannot distinguish those two production configuration states.

Do not add a client fallback, fake a successful GET, weaken the assertion, change schemas/RLS, or write to production. The owner must first confirm the exact Supabase project reference behind the live `VITE_SUPABASE_URL`, then verify that the migration is applied and `quran_academy` is in Exposed schemas (and refresh the PostgREST schema cache if required). No project reference is inferred from the README's unverified historical value.

## WIRD classification and 29-item map (supersedes earlier 18/8/3 summary)

- WIRD-14: PARTIAL — authenticated role routes pass at 390/1440; full natural loading/empty/error state coverage is not established.
- WIRD-17: PARTIAL / BLOCKED-OWNER — no owner-assigned real teacher session was visible; no session was created.
- WIRD-22: PARTIAL / BLOCKED — identity/profile lookup now passes and the authenticated availability GET is emitted, but the endpoint returns 404; no writes occurred.
- WIRD-28: PARTIAL — 36 role/theme/state captures pass, but loading/error rely on read-only client-side fault injection and do not prove natural backend states.

29-item map:
- Proven: 17 — #01, #03, #04, #05, #08, #09, #12, #13, #15, #19, #20, #21, #23, #24, #26, #27, #29.
- Partial: 9 — #06, #07, #10, #11, #14, #17, #18, #22, #28.
- Blocked: 3 — #02, #16, #25.

The earlier 18 proven / 8 partial / 3 blocked count included #22 as proven from source-contract evidence. The exact-head authenticated GET 404 supersedes that evidence for runtime availability and moves #22 from proven to partial. No other item changes. Nusuk remains `parityStatus=not_signed_off`.

## Safety and disposition

No production writes, deletes, uploads, migrations, schema/RLS/RPC changes, or secret changes were performed. PR #200 was not touched. PR #374 must remain unmerged until the owner confirms the correct target project, applies/exposes the existing schema as appropriate, and a new exact-head live run proves authenticated GET 200 plus local-only draft/reload baseline and zero writes.


## ملحق ما بعد #374 وإصلاح بوابة ما بعد النشر — 2026-12-25

### الحكم الحالي

- #374 مدمج على `c7b96e723963dfcd6c4b6334e8a5765d63802ee8`؛ Cloudflare Pages نشر نفس SHA. `/` و`/login` و`/version.json` نجحت، والباندل الحي `/assets/index-OdVIUiqZ.js` أعاد HTTP 200.
- تشغيل post-deploy الأول `51778594028` وإعادته `51780126350` انتهيا SUCCESS، لكن خطوتي WIRD-22 وWIRD-28 بعد النشر كانتا SKIPPED؛ لا تُحسبان نجاحًا.
- اللوج النهائي لتصنيف الدفعة في `51780126350` أظهر `ui_ux_only=true` مع `wird22_readonly=false` و`wird28_postdeploy=false`. لذلك كان نجاح الـworkflow مضللًا بالنسبة لهذين الإثباتين، لا إثباتًا لغيابهما أو نجاحهما.
- PR #375 هو إصلاح بوابة التحقق فقط؛ لا يغيّر Runtime المنتج أو قاعدة البيانات. بعد دمجه، يجب أن يعمل post-deploy workflow على SHA النشر ويثبت WIRD-22/WIRD-28 قبل أي ترقية للخريطة.

### قاعدة البيانات وWIRD-22

- محاولة metadata واحدة فقط عبر Supabase للمشروع `xcgyepborwglivrmyyto` رُفضت برسالة `You do not have permission to perform this action`. لم تُكرر المحاولة ولم يُعاد تطبيق أي migration.
- مصدر المخطط في الريبو يعرّف `quran_academy.teacher_availability` جدولًا مستقلًا، و`quran_academy.session_series` جدولًا مستقلًا آخر. `local_start_time` هو حقل توقيت السلسلة؛ لا يعرّف هذا المخطط عمودين باسم `session_series` و`timing` داخل `teacher_availability`.
- حقول التوافر التي يقرأها التطبيق هي `id, weekday, starts_local, ends_local, is_active`. migration المصدر: `supabase/migrations/20261216030000_wird_043_045_teacher_availability_and_atomic_conflicts.sql`.
- Artifact المرشح من PR #375: `17847088008`، run `51781462572`. الحساب المصادق هو المعلم المرتبط؛ طلبات GET إلى `teacher_availability` أعادت HTTP 200 أربع مرات على 390/1440؛ تغيير المسودة محلي فقط، وroute-remount أعاد baseline fingerprint نفسه؛ `writeRequests=[]` و`writeCount=0`.
- هذا إثبات Candidate Preview للواجهة مع Supabase الحي، وليس إثبات الواجهة المنشورة بعد الدمج. يظل #22 PARTIAL حتى نجاح post-deploy على الباندل المنشور.

### WIRD-28 وباقي مصفوفة الأدوار

- Artifact WIRD-28 المرشح: `17847616057`، من run `51781462572`. يحتوي 36 capture عند 390×844 و1440×900، على الباندل الحي `/assets/index-OdVIUiqZ.js` وبصمة SHA-256 `427f6fb200315ae9e3857bdeba92970ff335b705ff886f0659ef1dff626040da`; `productionWrites=0` و`productionDeletes=0`.
- التصنيف في provenance هو client-side read-only fault injection؛ لا يثبت حالات backend طبيعية أو اعتماد المالك. يظل #28 PARTIAL.
- Artifact مصفوفة الأدوار: `17847709304`. الأدوار 390/1440، route audit، وBottom Sheets (16 دليلًا) نجحت. تدقيق المسارات نجح، لكن لا يثبت وحده كل حالات loading/empty/error الطبيعية؛ #14 PARTIAL.
- التقاط WIRD-17 quick-access نجح كالتقاط، لكن outcome النهائي `owner_blocked` لأن جلسة معلم حقيقية معيّنة غير متاحة؛ لم تُنشأ حصة أو رابط اجتماع. يظل #17 PARTIAL / BLOCKED-OWNER.
- مقارنة أصول نُسك: artifact `17848206785`، `parityStatus=not_signed_off`. الأصول صور متجر رسمية وليست raw in-app captures؛ لا Pixel parity ولا اعتماد مالك.
- جلسات المصحف/التأجيل الحقيقية ودورة حياة الحصة بقيت SKIPPED أو BLOCKED-OWNER؛ لم تحدث كتابة إنتاجية أو تغيير أسعار أو تنظيف بيانات.

### خريطة الـ29 — الحالة الحالية بعد الأدلة الجديدة

**17 مثبتة / 9 جزئية / 3 محجوبة. لا تغيير في العدد.**

- #14 PARTIAL: route audit المصادق نجح، لكن مصفوفة حالات الإنتاج الطبيعية الكاملة غير مثبتة.
- #17 PARTIAL: quick-access capture موجود، لكن لا توجد جلسة معلم حقيقية معيّنة معتمدة من المالك.
- #22 PARTIAL: Candidate Preview أثبت GET 200 والربط وlocal draft/remount دون كتابة؛ post-deploy production proof ما زال مطلوبًا.
- #28 PARTIAL: 36 capture موثقة، لكن حالات الخطأ/التحميل تعتمد fault injection.
- Nusuk `not_signed_off`. #200 مؤجل ولم يُلمس.

### بوابة ما بعد النشر التي أُصلحت في #375

- تصنيف PR من merge commit title، ثم التحقق من `merged=true` و`merge_commit_sha` المطابق و`head.ref` المتوقع؛ target branch لا يمر إذا لم تُفعّل بوابتا WIRD-22/WIRD-28.
- استخراج Bundle من `artifacts/live-production-readiness/summary.json` مع مطابقة `expectedSha` و`deployedSha`، واستخدام نفس المسار الدقيق في WIRD-28 candidate وpost-deploy.
- فحوص PR #375 على الرأس `c5713a80d53f16f61aaff42b369664382e049afd`: validate، build×2، GitGuardian، وlive-production-qa كلها SUCCESS. تشغيل PR هو Candidate Preview؛ خطوات post-deploy داخله SKIPPED عمدًا. لا يُعد ذلك إغلاقًا للـpost-deploy.


---

## النتيجة النهائية بعد #376 — 2026-12-25

### بوابة ما بعد النشر

- PR #375 دُمج أولًا على `94ac3b77fa8bb0261fbd3f8baf0e40529be72cbb`، لكن post-deploy run `51793966765` فشل قبل captures: commit-to-PR association endpoint أعاد 404، وعنوان squash المخصص لم يحمل صيغة `Merge pull request #N`.
- PR #376 أصلح التصنيف بالبحث في closed PR records ومطابقة `merge_commit_sha == DEPLOYED_HEAD_SHA` مع `merged_at` و`head.ref`، مع fail-closed guard. PR #376 دُمج على `6c330d3429ffc4796021e1ee8165f8178d25a976` بعد نجاح validate وbuild×2 وGitGuardian وlive-production-qa على رأسه.
- Deploy `51796878410` وLive filled demo `51796908505` وpost-deploy role/mushaf `51797261916` انتهت SUCCESS على SHA الدمج نفسه. تم التحقق من فرع #376: المرجع اختفى بعد الدمج.

### WIRD-22 — PROVEN

Artifact `17852503878` من post-deploy run `51797261916`:
- `origin=https://wirdacademy.pages.dev`، `expectedSha=deployedSha=6c330d3429ffc4796021e1ee8165f8178d25a976`.
- bundle `/assets/index-OdVIUiqZ.js` وHTTP 200.
- teacher auth identity matched وteacher route authorized؛ profile/membership/teacher linkage verified.
- `teacher_availability` GET HTTP 200 أربع مرات: مرتان عند 390×844 ومرتان عند 1440×1000.
- temporary local draft changed، route-remount restored exact baseline fingerprint في المقاسين.
- `writeRequests=[]` و`writeCount=0` و`pageErrors=[]`.
- لذلك #22 ينتقل من PARTIAL إلى PROVEN، وتصبح الخريطة **18 مثبتة / 8 جزئية / 3 محجوبة**.

### WIRD-28 — PARTIAL

Artifact `17853178722`:
- 36 visual captures: student/teacher/admin × light/dark × loading/empty/error × 390×844/1440×900.
- exact deployed SHA and bundle matched؛ bundle HTTP 200؛ `productionWrites=0` و`productionDeletes=0` و`pageErrors=[]`.
- التصنيف الصريح: `live-production-code-with-client-side-read-only-fault-injection; not natural backend data and not owner approval`. يظل #28 PARTIAL.

### مصفوفة الأدوار ونُسك

- Artifact `17853697422`: roles 390/1440، role-screen matrix، authenticated route audit، learning route audit، Bottom Sheets وbottom-nav end-scroll كلها SUCCESS.
- owner blockers: `LIVE_DEMO_MUSHAF_SESSION_ID` و`LIVE_DEMO_POSTPONEMENT_SESSION_ID`. لم تُنفذ دورة class/attendance/assessment/homework أو two-account Mushaf sync.
- Artifact مقارنة نُسك `17853765990`: أربع مقارنات بمواد متجر رسمية فقط؛ `parityStatus=not_signed_off`. لا Pixel parity ولا اعتماد مالك.
- الأسعار بقيت ديناميكية كما هي؛ أي تحرير أسعار/باقة قرار مالك فقط.

### الحالة المعتمدة

**18 مثبتة / 8 جزئية / 3 محجوبة.** #22 PROVEN؛ #14/#17/#28 PARTIAL؛ #02/#16/#25 BLOCKED؛ Nusuk `not_signed_off`. #200 مؤجل ولم يُلمس. لا production writes/deletes، لا migrations، ولا cleanup.

