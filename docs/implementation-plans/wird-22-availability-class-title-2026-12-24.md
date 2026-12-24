# خطة الدفعة التالية — WIRD-22 / class-title proof / UI regression gates
التاريخ: 2026-12-24

## الحكم والنطاق
- Base: `main` عند `cca5b4ee8aa84454a085e05c8714e7e3d60b5a87`.
- Branch واحد: `evidence/wird-22-availability-class-title-2026-12-24`، وPR واحد لهذه الدفعة.
- PR #200 يظل مؤجلًا وممنوع لمسه.
- الهدف الأول: حسم حالة #22 بدليل حي صريح: إذا كان حساب المعلم المرتبط متاحًا، نثبت تعديلًا محليًا مؤقتًا ثم reload وعودة baseline وصفر كتابة؛ وإذا عرض التطبيق حالة `Coming soon with a connected account` لأن حساب LIVE_DEMO غير مرتبط بملف معلم متصل، نسجل `owner_blocked_missing_linked_teacher_account` مع لقطة 390/1440 وصفر كتابة، ولا نرقّي #22 إلى proven.
- الهدف الثاني: تثبيت إصلاح عنوان شاشة الحصة كاختبار عقد؛ الإصلاح موجود بالفعل في `live-real-class-title.mjs` ويُستخدم داخل `live-real-class-390.mjs`. نضيف/نحافظ على عقد يثبت أن المطابقة تعتمد هوية `sessionId` والعنوان الظاهر المنظف، لا العنوان الخام الذي يحمل UUID. لا نشغّل `live-real-class-390.mjs` لأنه ينشئ حصة إنتاجية.
- الهدف الثالث: إعادة التحقق من عقود Bottom Sheet والأسعار الديناميكية الحالية من الأدمن ضمن نفس بوابات QA؛ لا نعيد بناء UI أو مكتبات ولا نثبت أسعارًا ثابتة.
- الهدف الرابع: ترقية WIRD-10 بناءً على دليل #370 الحي: 24 حالة إعدادات إنتاجية (3 أدوار × لغتين × ثيمين × 390/1440)، مع عدم تفعيل التذكير واستعادة معاينة الثيم.
- نُسك هو مرجع UI/UX الجاهز؛ لا تصميم من الصفر ولا إعادة اختراع مكونات. لا تغيير مرئي بلا دليل فجوة ومراجعة مرجع 390px وموافقة المالك. Landing مستثناة.

## القراءة الراجعة قبل أي تعديل
- #370 merged؛ main/deploy SHA: `cca5b4ee8aa84454a085e05c8714e7e3d60b5a87`.
- Cloudflare production deployment `eed20663-947c-4a11-afd7-b405fec6a49b` مصدره SHA نفسه، وكل مراحل deploy SUCCESS.
- post-merge build run `51608822160` SUCCESS؛ live-filled-demo `51608855787` SUCCESS؛ live-production-qa `51609481910` SUCCESS.
- PR المفتوح الوحيد #200 المؤجل؛ لا فرع عمل نشط آخر.
- #22: مصدر/عقد CI موجودان؛ أول trace حي وصل إلى route لكنه لم يجد `.teacher-availability-page`. أُصلح خطأ حفظ الملخص في السكربت؛ التشغيل التالي سيُميّز حالة الحساب غير المرتبط عن عطل route بدل إخفائها.
- #10: run ما بعد #370 `51609481910` سجل 24 `LIVE DRAWER SETTINGS` حالة؛ `drawerOpenedFromAvatar`, `drawerClosedOnEntry`, `themePreviewRestored`, `drawerFitsViewport` كلها true، والتذكير بقي دون تفعيل. artifact `17778416646`.
- إصلاح عنوان الحصة موجود في main: helper `visibleSessionTitle` و`normalizeVisibleSessionTitle` مع اختبار وحدات، والـwaiter الحالي يعتمد `session.id` على `data-session-id`. سجل run `51074993405` تاريخي ويصف عيبًا سابقًا في رأس قديم؛ لا نعيد تطبيق إصلاح موجود.
- قواعد UI الحالية: 12 فورم مختصرًا Bottom Sheets، والجدول الأسبوعي صفحة مستقلة لأنه مزدحم؛ محرر الباقات Bottom Sheet. أسعار الباقات تُقرأ من بيانات الأدمن/RPC ولا تُثبّت في الواجهة.

## الملفات وخطة التنفيذ
1. `docs/implementation-plans/wird-22-availability-class-title-2026-12-24.md` — هذه الخطة، تُكتب قبل التنفيذ.
2. `apps/web/scripts/teacher-availability-live-readonly.mjs` — Playwright حي على `https://wirdacademy.pages.dev`:
   - تسجيل دخول بحساب المعلم المعتمد من أسرار LIVE_DEMO دون طباعة بيانات الاعتماد.
   - فتح صفحة المعلم ثم اتباع مسار الواجهة الحقيقي: «الجدول الكامل» ثم «إدارة التوافر الأسبوعي»؛ بعدها انتظار أحد سطحَي المحرر أو `teacher-availability-coming-soon`. إذا ظهر المحرر، ننتظر GET الموثق لجدول `teacher_availability` ثم نكرر عند 1440px. فشل المسار يحفظ URL وعناوين الصفحة وعدّادات العناصر ولقطة تشخيصية. إذا ظهرت حالة coming-soon، نلتقطها بالمقاسين ونصنفها owner blocker بدل timeout/نجاح زائف.
   - حفظ baseline fingerprint وعدد الفترات فقط؛ لا نطبع الأوقات أو بيانات شخصية.
   - تعديل قيمة محلية في عنصر وقت أو إضافة فترة مؤقتة إن كان الجدول فارغًا، دون submit.
   - التقاط حالة قبل/بعد التعديل، ثم إعادة تحميل الصفحة وإثبات عودة القيم إلى baseline.
   - اعتراض كل طلب غير GET/HEAD إلى `teacher_availability`؛ أي POST/PUT/PATCH/DELETE يفشل الاختبار.
   - إثبات عدم overflow، وظهور Bottom Navigation، وأن الجدول المزدحم يبقى صفحة لا Bottom Sheet.
   - summary يذكر origin وcommit المتوقع والنتيجة وwriteCount=0 فقط؛ في حالة coming-soon يذكر أن الحساب المعتمد غير مرتبط بملف معلم متصل، ولا يقرأ أو يغير أي جدول.
3. `apps/web/scripts/lesson-detail-contract.test.mjs` — تأكيد helper العنوان ودمجه في waiter واختبارات UUID suffix/ordinary suffix/Arabic digits. لا تشغيل لمسار إنشاء الحصة.
4. `.github/workflows/live-production-role-mushaf.yml` — إضافة الفرع إلى PR allowlist وتصنيف UI/UX-only وتصنيف post-merge، وتشغيل syntax check ثم اختبار #22 على الإنتاج للقراءة فقط ورفع artifact. PR synchronize يشغّل الفحص على الرأس النهائي؛ لا push trigger مكرر، ولا write opt-in، ولا lifecycle jobs.
5. `docs/evidence/wird-22-availability-class-title-2026-12-24.md` — سجل النتيجة بعد اكتمال الرن.
6. `docs/evidence/owner-visual-delivery-and-29-map-2026-12-23.md` — ترقية #10 بناءً على دليل 24 حالة؛ إبقاء #22 ضمن proven source/contract فقط مع تمييز live owner blocker إن ظهر؛ ضبط الأعداد دون ادعاء تفاعل لم يحدث.
7. `docs/evidence/wird-29-partials-and-nusuk-390-owner-pack-2026-12-23.md` — ترقية #10 فقط، وترك #22 PARTIAL إذا تطلب حسابًا مرتبطًا يقدمه المالك.

## الفحوص ومعيار القبول
- اختبارات Node المركزة للـtitle helper وlesson-detail contract وBottom Sheet/admin-pricing contracts.
- build + validate + GitGuardian + live-production-qa على نفس رأس PR؛ لا SKIPPED بدل SUCCESS في البوابات المطلوبة.
- اختبار #22 يجب أن يرى origin الإنتاجي والـSHA المنشور المطابق وهوية المعلم. إما يثبت GET + تفاعل محلي + رجوع baseline + صفر write requests، أو يثبت بوضوح حالة coming-soon بسبب غياب الربط ويخرج owner blocker مع artifact وصفر كتابة. لا يُعتبر المسار الثاني نجاحًا وظيفيًا.
- لا نضغط Save، لا إنشاء/تعديل/حذف جدول، لا RPC mutation، لا تعديل أسعار/باقات/اشتراكات، لا جلسات/حصص، لا migrations/RLS/secrets.
- بعد الدمج: تحقق SHA main، Cloudflare production deployment source SHA ومراحل build/deploy، post-merge build وlive-production-qa، ثم live home/login/bundle/390px/1440px/Bottom Sheets/admin prices.
- أي فشل يُصنف من logs ويُعالج بجذر المشكلة دون تخفيف assertions.

## حدود المالك والقرارات
- حساب المعلم الموجود في LIVE_DEMO هو الحساب المعتمد للاختبار فقط؛ لا نطبع بياناته ولا نغير جدوله. إذا ظهر coming-soon، يحتاج المالك إلى توفير حساب معلم متصل بهوية الأكاديمية وملف المعلم؛ لا ننشئ الربط أو الحساب من داخل الإنتاج.
- لا تغيير UI أو أسعار أو إعدادات نشر.
- #17 والجلسة الحقيقية، #28 قبول المالك، وNusuk raw in-app references/sign-off تبقى كما هي ما لم يقدم دليل جديد مستقل.
- #200 مؤجل ولا يُلمس.
