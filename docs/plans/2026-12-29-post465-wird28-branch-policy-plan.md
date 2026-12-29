# خطة الدفعة — ما بعد #465 + WIRD-28 read-only + مصدر بادئات موحد
التاريخ: 2026-12-29
الأساس: `main` = `f85409bb3d7ba0e783e3b7a95d5fd5dbe53797a4` (دمج #465 squash)
الفرع المخطط: `audit/post465-wird28-branch-policy-2026-12-29`
PR واحد Draft فقط؛ لا Ready ولا دمج ذاتي.

## الهدف ومعيار القبول
1. إثبات الإنتاج بعد #465: `version.json` يساوي SHA أعلاه، Home/Login عند 390 و1440، الهيرو المعتمد وباقات الأدمن الديناميكية 40/55/70، ولا أخطاء خام أو أخطاء runtime أو كتابات إنتاج.
2. اختيار WIRD-28 باعتباره أقدم بند جزئي قابل للفحص بعد #14 دون مدخلات مالك: #17 و#18 يظلان مستبعدين لارتباطهما بسجل جلسة/تأجيل حقيقي مخصص من المالك. فحص WIRD-28 على المسار الداخلي الحي قراءة فقط وبملاحظة طبيعية فقط؛ لا اعتراض/حقن استجابات ولا إنشاء بيانات. إن لم تتوفر جلسة مصادق عليها مصرح بها أو لم تظهر حالة طبيعية صالحة، يسجل السبب الدقيق وتبقى PARTIAL.
3. توحيد بادئات الفروع في مصدر واحد مشترك بين فحص preview workflow وproduction-write-allowlist، مع اختبار سلبي على بادئة غير معتمدة يثبت رفضها فعليًا، واختبار case variants وعدم تجاوز منع الكتابة.

## الملفات المتوقعة
- ``apps/web/scripts/production-write-allowlist.mjs` — المصدر الوحيد للبادئات؛ فحص workflow يستورد نسخة هذا الملف من `pull_request.base.sha` الموثوق.
- `.github/workflows/live-production-role-mushaf.yml` — تحميل الملف من SHA القاعدة إلى مسار منفصل بعد same-repo/main guard، ثم استخدام قائمة البادئات منه قبل أي أسرار؛ لا تنفيذ لنسخة candidate.
- `apps/web/scripts/production-write-allowlist.mjs` — يحتفظ بمصدر القائمة ويطبق نفس الدالة على deny-first / exact positive allowlist.
- `apps/web/scripts/production-write-allowlist.test.mjs` و`apps/web/scripts/live-production-role-mushaf-workflow.test.mjs` — اختبارات contract سلبية وإثبات أن workflow يستدعي المصدر نفسه.
- `docs/plans/2026-12-29-post465-wird28-branch-policy-plan.md` وملحق أدلة post-#465/WIRD-28.

## الفحوص
- اختبارات policy والـworkflow contract، وTypeScript build/check ×2، validate/body guard، GitGuardian، preview eligibility، live-production-qa على الرأس النهائي نفسه.
- دليل حي pinned إلى `version.json` SHA والباندل الفعلي، 390/1440. لا نحتسب preview كدليل إنتاج.
- اختبار رفض بادئة غير معتمدة عبر نفس القائمة المستوردة من المصدر المشترك، مع إثبات أن case variants تظل ممنوعة من production writes.
- WIRD-28: فقط GET/قراءة عبر جلسة مصرح بها إن توفرت؛ وإلا توثيق عدم إتاحة الدليل دون محاولة تجاوز بوابة المالك.

## حدود الأمان والنطاق
لا production writes/deletes/mutations، لا LIVE_DEMO_*، لا تغييرات أسعار أو schema/RLS/secrets أو جلسات، لا لمس landing/public mascot، لا نشر أو Facebook، لا #200. Nusuk مرجع UI/UX؛ لا إعادة تصميم. لا تغييرات فورمز/Bottom Sheets في هذه الدفعة. خريطة 20/7/2 لا تتغير إلا بدليل قبول كامل مستقل.
