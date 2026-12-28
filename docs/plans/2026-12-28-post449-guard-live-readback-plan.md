# خطة دفعة ما بعد #449 — الحارس، سجل الإغلاق، ومعاينة الدخول السريع

التاريخ: 2026-12-28
Base SHA: `582145489c4db29889d1670d8486f20ef4b17e4c`
الفرع الوحيد: `qa/wird-post449-guard-live-readback-2026-12-28`

## الفحص قبل التنفيذ

- `main` وCloudflare Pages على SHA `582145489c4db29889d1670d8486f20ef4b17e4c`; تشغيل النشر `52254717354` وقراءة ما بعد النشر `52254751802` كلاهما SUCCESS.
- أرتيفاكت القراءة العامة يثبت `/version.json` وbundle HTTP 200، وHome/Login عند 390 و1440، وRTL بلا overflow أو runtime errors. أزرار quick access الثلاثة ظاهرة كـobserved-baseline فقط؛ لا جلسات أدوار مصادق عليها.
- تشغيل الحارس `52216594602` هو `pull_request_target` على SHA `c2712a040d32838cb1f9e1d67772a208eb14f6d5`، وانتهى `startup_failure` مع صفر Jobs. لذلك لا توجد job logs؛ السبب الدقيق داخل runner غير قابل للتحديد. workflow عند ذلك الرأس كان يستخدم `pull_request_target`، بينما main الحالي انتقل إلى `workflow_run` على TypeScript build.
- تشغيل الحارس `52253153253` على PR #449 وصل إلى Job وانتهى SUCCESS، لكن السجل يقول إن #449 كان Draft بالفعل؛ لا يثبت التحويل التلقائي من Ready إلى Draft.
- #444 أُغلق دون دمج لأنه تكرار لـ#443؛ نص التدقيق الفريد وتشخيص QA وتقوية workflow/test نُقلت إلى #443. حادث الاعتمادات موثق: التشغيل الأول `52216594857` مرر LIVE_DEMO credentials قبل تصنيف preview-only؛ أُلغي، ولم يُسجل أي production write/delete.
- #425 بصمته النهائية: واجهة قراءة فقط لفرز/عدّ/فلترة طلبات التأجيل؛ لا قرار موافقة، ولا حفظ قرار، ولا تغيير دورة جلسة أو كتابة. لقطات PR preview ليست إثباتًا لمصادقة إنتاجية.

## الهدف

تثبيت هذه الأحكام في سجل دائم، وتمكين معاينة سريعة للأدوار داخل PR preview فقط، مع إبقاء المصادقة الحية والكتابة الإنتاجية مقفلتين.

## الملفات والتغييرات

1. `.github/workflows/live-production-role-mushaf.yml`: إضافة اسم هذا الفرع وحده إلى شرطي `VITE_ACADEMY_DEMO_MODE` و`VITE_ACADEMY_QUICK_ACCESS` في خطوة بناء PR preview. لا تعديل لقيم production أو secrets أو `LIVE_DEMO_*`.
2. `apps/web/scripts/single-active-pr-draft-guard.test.mjs`: عقد يثبت أن الفرع مضاف إلى سماح المعاينة المحلي فقط، وأنه لا يكتسب أي LIVE_DEMO credential.
3. `docs/evidence/post449-guard-and-live-preview-readback-2026-12-28.md`: سجل run #52216594602، سبب إغلاق #444 والنقل إلى #443، تصنيف #425، حدود الدليل الحي والـallowlist.
4. هذا الملف: خطة التنفيذ ومعيار القبول.

## الفحوص ومعيار القبول

- اختبار العقد المركّز ضمن `npm run check`، validate، build×2، GitGuardian، وlive-production-qa؛ كلها terminal SUCCESS على رأس واحد. SKIPPED/startup_failure ليست PASS.
- أرتيفاكت PR preview يلتقط student/teacher/admin عند 390 و1440 عبر quick access المحلي؛ تصنيف صريح `candidate_preview_ui_only`، بلا LIVE_DEMO credentials أو أي طلبات mutation.
- أرتيفاكت الإنتاج العام يعيد مطابقة SHA المنشور، Home/Login 390/1440، bundle 200، RTL/no overflow/runtime errors.
- لا Ready/merge دون حكم Boss مستقل PASS على SHA النهائي.
- بعد الدمج فقط: تحقق merge SHA، احذف الفرع، انتظر deploy التلقائي، ثم تحقق من `/version.json` ولقطات الإنتاج.
- #200، اللاندنج، بيانات الإنتاج، الأسعار، schema/RLS، الأسرار، والديبلوي التلقائي خارج التغيير.

## حدود لا تُرقّى

- لا يمكن تحديد سبب داخلي أدق لـstartup_failure في #52216594602 لعدم وجود Jobs/logs؛ يسجل كفشل بدء تشغيل workflow قبل Job، لا كفشل منطق التحويل.
- نجاح تشغيل workflow_run على #449 لا يثبت auto-conversion لأن #449 كان Draft بالفعل. لا ننشئ PR اختباريًا اصطناعيًا.
- معاينة quick access المحلية لا تثبت مصادقة إنتاجية؛ لا نرفع أي بند من خريطة 20/7/2 ولا نغيّر Nusuk parity.
