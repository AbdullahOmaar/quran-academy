# خطة الدفعة التالية — WIRD-22 / class-title proof / UI regression gates
التاريخ: 2026-12-24

## الحكم والنطاق
- Base: `main` عند `cca5b4ee8aa84454a085e05c8714e7e3d60b5a87`.
- Branch واحد: `evidence/wird-22-availability-class-title-2026-12-24`، وPR واحد لهذه الدفعة.
- PR #200 يظل مؤجلًا وممنوع لمسه.
- الهدف الأول: حسم #22 بتفاعل حي مستقل على محرر توافر المعلم بحساب معلم معتمد، مع تعديل محلي مؤقت ثم إعادة تحميل وإثبات عدم تغير الجدول وعدم وجود أي طلب كتابة.
- الهدف الثاني: تثبيت إصلاح عنوان شاشة الحصة كاختبار عقد؛ الإصلاح موجود بالفعل في `live-real-class-title.mjs` ويُستخدم داخل `live-real-class-390.mjs`. نضيف/نحافظ على عقد يثبت أن المطابقة تعتمد هوية `sessionId` والعنوان الظاهر المنظف، لا العنوان الخام الذي يحمل UUID. لا نشغّل `live-real-class-390.mjs` لأنه ينشئ حصة إنتاجية.
- الهدف الثالث: إعادة التحقق من عقود Bottom Sheet والأسعار الديناميكية الحالية من الأدمن ضمن نفس بوابات QA؛ لا نعيد بناء UI أو مكتبات ولا نثبت أسعارًا ثابتة.
- نُسك هو مرجع UI/UX الجاهز؛ لا تصميم من الصفر ولا إعادة اختراع مكونات. لا تغيير مرئي بلا دليل فجوة ومراجعة مرجع 390px وموافقة المالك. Landing مستثناة.

## القراءة الراجعة قبل أي تعديل
- #370 merged؛ main/deploy SHA: `cca5b4ee8aa84454a085e05c8714e7e3d60b5a87`.
- Cloudflare production deployment `eed20663-947c-4a11-afd7-b405fec6a49b` مصدره SHA نفسه، وكل مراحل deploy SUCCESS.
- post-merge build run `51608822160` SUCCESS؛ live-filled-demo `51608855787` SUCCESS؛ live-production-qa `51609481910` SUCCESS.
- PR المفتوح الوحيد #200 المؤجل؛ لا فرع عمل نشط آخر.
- #22: مصدر/عقد CI موجودان؛ التفاعل الحي المستقل على حساب معلم لم يُثبت بعد.
- إصلاح عنوان الحصة موجود في main: helper `visibleSessionTitle` و`normalizeVisibleSessionTitle` مع اختبار وحدات، والـwaiter الحالي يعتمد `session.id` على `data-session-id`. سجل run `51074993405` تاريخي ويصف عيبًا سابقًا في رأس قديم؛ لا نعيد تطبيق إصلاح موجود.
- قواعد UI الحالية: 12 فورم مختصرًا Bottom Sheets، والجدول الأسبوعي صفحة مستقلة لأنه مزدحم؛ محرر الباقات Bottom Sheet. أسعار الباقات تُقرأ من بيانات الأدمن/RPC ولا تُثبّت في الواجهة.

## الملفات وخطة التنفيذ
1. `docs/implementation-plans/wird-22-availability-class-title-2026-12-24.md` — هذه الخطة، تُكتب قبل التنفيذ.
2. `apps/web/scripts/teacher-availability-live-readonly.mjs` — Playwright حي على `https://wirdacademy.pages.dev`:
   - تسجيل دخول بحساب المعلم المعتمد من أسرار LIVE_DEMO دون طباعة بيانات الاعتماد.
   - فتح `/teacher?tab=availability` عند 390px ثم 1440px، وانتظار GET الموثق لجدول `teacher_availability`.
   - حفظ baseline fingerprint وعدد الفترات فقط؛ لا نطبع الأوقات أو بيانات شخصية.
   - تعديل قيمة محلية في عنصر وقت أو إضافة فترة مؤقتة إن كان الجدول فارغًا، دون submit.
   - التقاط حالة قبل/بعد التعديل، ثم إعادة تحميل الصفحة وإثبات عودة القيم إلى baseline.
   - اعتراض كل طلب غير GET/HEAD إلى `teacher_availability`؛ أي POST/PUT/PATCH/DELETE يفشل الاختبار.
   - إثبات عدم overflow، وظهور Bottom Navigation، وأن الجدول المزدحم يبقى صفحة لا Bottom Sheet.
   - summary يذكر origin وcommit المتوقع والنتيجة وwriteCount=0 فقط.
3. `apps/web/scripts/lesson-detail-contract.test.mjs` — تأكيد helper العنوان ودمجه في waiter واختبارات UUID suffix/ordinary suffix/Arabic digits. لا تشغيل لمسار إنشاء الحصة.
4. `.github/workflows/live-production-role-mushaf.yml` — إضافة الفرع إلى PR allowlist وتصنيف UI/UX-only وتصنيف post-merge، وتشغيل اختبار #22 على الإنتاج للقراءة فقط ورفع artifact. لا إضافة write opt-in ولا تفعيل lifecycle jobs.
   - أُضيف تشغيل push محدود لهذا الفرع فقط حتى يُفحص الرأس النهائي نفسه عند تحديثه عبر GitHub Contents API؛ يستخدم SHA الإنتاج الحالي `cca5b4ee8aa84454a085e05c8714e7e3d60b5a87` كمرجع read-only، مع بقاء التصنيف UI/UX-only وعدم تفعيل أي lifecycle writes.
5. `docs/evidence/wird-22-availability-class-title-2026-12-24.md` — سجل النتيجة بعد اكتمال الرن.
6. `docs/evidence/owner-visual-delivery-and-29-map-2026-12-23.md` — تحديث بند #22 والأعداد فقط إذا اجتاز الدليل الحي معيار القبول. إذا لم يجتز، يبقى PARTIAL ولا تُغيّر الأعداد.

## الفحوص ومعيار القبول
- اختبارات Node المركزة للـtitle helper وlesson-detail contract وBottom Sheet/admin-pricing contracts.
- build + validate + GitGuardian + live-production-qa على نفس رأس PR؛ لا SKIPPED بدل SUCCESS في البوابات المطلوبة.
- اختبار #22 يجب أن يرى origin الإنتاجي والـSHA المنشور المطابق، هوية معلم مصادق عليها، قراءة جدول حقيقية، تفاعل محلي، رجوع baseline بعد reload، وصفر write requests.
- لا نضغط Save، لا إنشاء/تعديل/حذف جدول، لا RPC mutation، لا تعديل أسعار/باقات/اشتراكات، لا جلسات/حصص، لا migrations/RLS/secrets.
- بعد الدمج: تحقق SHA main، Cloudflare production deployment source SHA ومراحل build/deploy، post-merge build وlive-production-qa، ثم live home/login/bundle/390px/1440px/Bottom Sheets/admin prices.
- أي فشل يُصنف من logs ويُعالج بجذر المشكلة دون تخفيف assertions.

## حدود المالك والقرارات
- حساب المعلم الموجود في LIVE_DEMO هو الحساب المعتمد للاختبار فقط؛ لا نطبع بياناته ولا نغير جدوله.
- لا تغيير UI أو أسعار أو إعدادات نشر.
- #17 والجلسة الحقيقية، #28 قبول المالك، وNusuk raw in-app references/sign-off تبقى كما هي ما لم يقدم دليل جديد مستقل.
- #200 مؤجل ولا يُلمس.
