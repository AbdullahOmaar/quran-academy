# دليل ما بعد #488 وتقدم WIRD-18 — 2026-12-29

## الحالة والحكم
- PR: [#489](https://github.com/AbdullahOmaar/quran-academy/pull/489) — Draft / OPEN / NOT MERGED.
- الفرع: `qa/post488-live-wird18-date-stability-2026-12-29`.
- الرأس الذي شغّل التحقق الأول: `35416abc9421be9c48f4f0d96da74073d23dd2b2`.
- قاعدة PR/main: `fb2820ffc1c66dd3c32b91f770d95989a95916ca`.
- هذا الملحق يسجل التحقق الأول على الكود/الاختبار قبل إضافة هذا السجل؛ سيضاف تحقق exact-head النهائي بعد تثبيت الرأس النهائي.
- خريطة الـ29 تظل **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. WIRD-18 يظل PARTIAL؛ لا ترقية.

## 1. النشر وهوية الإنتاج بعد #488

- main: `fb2820ffc1c66dd3c32b91f770d95989a95916ca`.
- Cloudflare deploy run [52524889662](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52524889662): terminal SUCCESS على SHA نفسه.
- main TypeScript build run [52524889708](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52524889708): terminal SUCCESS على SHA نفسه.
- Live QA run [52525661760](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52525661760)، job `162506137879`: terminal SUCCESS.
- العلامة المسجلة: `LIVE PRODUCTION EXACT-COMMIT READINESS PASS`.
- `expectedSha=deployedSha=fb2820ffc1c66dd3c32b91f770d95989a95916ca`.
- `version.json`: version `2.0.0` وSHA مطابق.
- الباندل: `/assets/index-D--jf9YD.js`، HTTP 200.

## 2. الهيرو والباقات وLogin — OBSERVED عبر Live Playwright

الأصل: `https://wirdacademy.pages.dev`.

- Home `/` وLogin `/login` عند 390px و1440px.
- في كل لقطة: document/body يساويان عرض viewport؛ `lang=ar`, `dir=rtl`, title `وِرد أكاديمي`.
- الهيرو المرصود على Home في المقاسين: `رحلتك مع القرآن تبدأ بوِرد`.
- الباقات من الكتالوج العام المقروء فقط، وعددها 3:
  - باقة الأساس: 8 حصص / 40 USD.
  - باقة التقدم: 12 حصة / 55 USD.
  - باقة الإتقان: 16 حصة / 70 USD.
- أزرار الوصول السريع للأدوار الثلاثة مرئية عند 390 و1440 فقط؛ `visibility-observed-no-auth-no-clicks`. لم يتم النقر أو المصادقة.
- `rawBackendError=false` على Home/Login عند 390 و1440.
- `consoleErrors=[]`, `runtimeErrors=[]`, و`publicMascotCount=0` على Home.
- حد الفحص: `strictConsoleErrors=false`؛ لا ندعي اجتياز strict-console gate.
- `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`.
- طلبات الكتالوج كانت فقط RPC القراءة العامة `POST /rest/v1/rpc/public_academy_plans`؛ لم تحدث mutations.

## 3. ثبات الباقات الحية

في نفس live QA run، سجلت `LIVE ADMIN-MANAGED PRICE FRESHNESS PASS`:
- viewports: 375px و390px و1440px.
- ثلاث عمليات تحميل لكل viewport؛ fingerprint الباقات ثابت عبر التكرارات.
- 3 بطاقات في كل viewport وبنفس الأسعار 40/55/70 USD.
- لم يُزرع stale localStorage في هذا التشغيل (`staleLocalStorageSeeded=false`) ولم يُحجب RPC (`rpcBlocked=0`)؛ لذلك هذا دليل ثبات تكرار القراءة الحية فقط، وليس تجربة stale-cache أو RPC failure.
- `pageErrors=[]`, `productionWrites=0`, `productionDeletes=0`, `productionMutations=[]`.

## 4. تقدم WIRD-18 — اختبار قابل للتحقق، لا ترقية

الفحص المصدر:
- `apps/web/src/lib/teacher-postponement-triage.mjs` يحتوي بالفعل `formatPostponementDate` الذي يتحقق من Gregorian date الصالح ويستخدم UTC ويعيد fallback عربي/إنجليزي للقيم غير الصالحة.
- كان الاختبار يغطي التواريخ الصحيحة/الكبيسة والتواريخ المستحيلة والمدخلات التالفة، لكنه لم يثبت invariance عبر مناطق زمنية مختلفة للعملية.

التقدم المضاف في هذا PR:
- أضيف subprocess regression test باسم `postponement date labels are invariant across extreme process timezones`.
- شُغّل تحت `Pacific/Kiritimati` و`America/Los_Angeles`؛ المخرجات العربية والإنجليزية متطابقة، والتاريخ المستحيل يظل fallback.
- في كل من build run `52525626880` و`52525661801`: الاختبار ظهر `ok 16`، والملف `teacher-postponement-triage.test.mjs` أظهر 16/16 tests، 0 failures.
- هذا يثبت سلامة عرض التاريخ عبر فروق timezone؛ لا يثبت وجود طلب تأجيل فعلي أو حفظه أو قرار الإدارة.

الفجوة المتبقية حرفيًا:
- لا يوجد owner-designated existing non-zero postponement request محدد يمكن فحص دورة حياته.
- لا يوجد دليل قراءة/إعادة تحميل يربط طلبًا حقيقيًا قائمًا بحالة persisted؛ أي اختبار دورة حياة كاملة يتطلب موافقة صريحة على نطاق الكتابة.
- خطوة `Audit WIRD-17/18 schedule readiness (read-only)` في live-production-qa كانت `SKIPPED` لهذا الفرع؛ لا تُحسب نجاحًا.
- لذلك WIRD-18 يظل **PARTIAL** والخريطة لا تتغير: **20/7/2**.

## 5. الفحوص والأرتيفاكتات على الرأس الأول

- TypeScript build push run `52525626880`: SUCCESS، head `35416abc9421be9c48f4f0d96da74073d23dd2b2`.
- TypeScript build PR run `52525661801`: SUCCESS، head نفسه.
- validate: SUCCESS بعد تصحيح marker الوصف في run `52525748742`; validate السابق `52525661865` فشل لأن marker كان `tests-docs-only` غير معتمد. السبب معروف ومصحح في وصف PR إلى `executable`; لم يتغير كود المنتج لهذا السبب.
- live-production-qa `52525661760`: SUCCESS.
- preview-eligibility: SUCCESS ضمن run `52525661760`.
- OS-213..215 Live Mushaf run `52525661807`: SUCCESS.
- GitGuardian: SUCCESS.
- Boss verdict bootstrap run `52525661811`: FAILURE fail-closed لغياب حكم المالك؛ هذا انتظار حكم بوس وليس نجاحًا.
- خطوتا نشر/تحديث trusted verdict: SKIPPED.
- check suite إضافي من GitHub Actions `142041702577`: `startup_failure` دون job/check-run ظاهر؛ السبب الجذري غير مثبت.
- Vercel suite `142041595431`, Semaphore CI/CD `142041595988`, Greptile Apps `142041596500`: QUEUED بلا conclusion عند هذه القراءة. فرع protection API أعاد 403 `Resource not accessible by integration`، وقائمة rulesets أعادت `[]`; لذلك لا يمكن تصنيف هذه suites required أو optional من صلاحيات القراءة الحالية.

Artifacts:
- `live-production-role-mushaf-35416abc9421be9c48f4f0d96da74073d23dd2b2` — ID `18144899651`, SHA-256 `22ef2a4ea1d89d829aacb36587310b5365c38638af6ba8eba54f5ee00861f792`.
- `candidate-public-readiness-390-1440` — ID `18145598021`, SHA-256 `fb0f91e64a281253bc9ad83267a71a309941f0d3924dc0639b46d0176051b457`.
- `candidate-public-price-freshness-390-1440` — ID `18145308662`, SHA-256 `075638af125525b84d32e9eb46228e70acf139edb105620a57a5cbc7e51bee85`.
- `nusuk-parity-diagnostics-64defa18103e2adb7aa1e552c3e0f9995d9e80fa` — ID `18146042749`, SHA-256 `cb158dcbce4f380ff44e37c147fb76368a5ceb8388ff057c227aca78b45ed015`.
- `responsive-profile-visual-proof` from build run `52525661801` — ID `18148211297`, SHA-256 `fb14a14cacb66798b66a3c2006c46594fac543495cefee4688456f8fecb32d2e`.
- `responsive-profile-visual-proof` from build run `52525626880` — ID `18147831486`, SHA-256 `49e303e0582a72213d2cd681a85d2369d1124b1e93de8bbff11531a08c84f75e`.

## 6. حدود المراجعة

- لا تغيير في UI أو CSS أو landing page أو الأسعار أو إعدادات الأدمن.
- لا كتابة/حذف إنتاجي، ولا auth، ولا LIVE_DEMO، ولا إنشاء/تعديل طلب/جلسة، ولا Supabase mutation.
- لم يُضف أي فورم جديد؛ لا تغيير في Bottom Sheets.
- نُسك يظل مرجع UI/UX؛ `parityStatus=not_signed_off`.
- #200 المؤجل لم يُلمس.
- PR #489 يظل Draft؛ لا Ready ولا دمج ذاتي.
