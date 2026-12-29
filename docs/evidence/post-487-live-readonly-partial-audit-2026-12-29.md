# تحقق ما بعد دمج #487 ومصالحة الجزئيات — قراءة فقط

التاريخ: 2026-12-29 (EET)  
المستودع: `AbdullahOmaar/quran-academy`  
PR المدمج: [#487](https://github.com/AbdullahOmaar/quran-academy/pull/487)  
Merge/main SHA: `682471e9bc00dc74f36fcda3332905142881111f`  
الخطة: [post-#487 plan](../plans/post-487-live-readonly-partial-audit-2026-12-29.md)

هذا السجل يوثق تحققًا عامًا حيًا وقراءة فقط، ولا يدّعي اكتمال الأدوار المصادقة أو ترقية أي بند جزئي.

## 1. هوية الدمج والنشر

- GitHub PR #487: CLOSED / MERGED؛ merge commit هو `682471e9bc00dc74f36fcda3332905142881111f`، والـparent هو `48c897f5b168809685faf707cfd58ae5d33e955b`.
- GitHub `main` أعاد SHA الكامل نفسه.
- Cloudflare Pages deploy run [52519973622](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52519973622): terminal SUCCESS، job `deploy` SUCCESS على SHA الدمج.
- Live public read-only run [52520014338](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52520014338): terminal SUCCESS، job `live-filled-demo` ID `162486791076`، وعلى SHA الدمج نفسه.
- TypeScript main build run [52519973762](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52519973762): كان IN_PROGRESS عند آخر قراءة موثقة هنا؛ 38 خطوة مكتملة SUCCESS من أصل 49، ولا يوجد فشل مرصود حتى تلك القراءة. لا يُسجل كـterminal SUCCESS. هذه فجوة CI منفصلة عن نجاح النشر ونجاح التحقق الحي.

## 2. الإنتاج الحي — OBSERVED عبر Playwright workflow

المصدر: سجل job `162486791076` والأرتيفاكتات التابعة لـrun `52520014338`.

- Origin: `https://wirdacademy.pages.dev`.
- علامة التحقق: `LIVE PRODUCTION EXACT-COMMIT READINESS PASS`.
- `expectedSha=deployedSha=682471e9bc00dc74f36fcda3332905142881111f`.
- `version.json`: `version=2.0.0` و`sha=682471e9bc00dc74f36fcda3332905142881111f`.
- الباندل المنشور `/assets/index-D--jf9YD.js`، HTTP 200.
- Bundle parity: `buildSha` يطابق SHA الدمج؛ `pathParity=true` و`assetsParity=true`؛ SHA-256 المحلي والحي متطابق: `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`.
- التقطت الصفحة الرئيسية `/` وصفحة الدخول `/login` عند 390px و1440px. لكل لقطة viewport/document/body متطابقة مع المقاس، واللغة `ar` والاتجاه `rtl` والعنوان `وِرد أكاديمي`.
- الهيرو العام المرصود عند المقاسين: `رحلتك مع القرآن تبدأ بوِرد`.
- الفحوص الأربعة (Home/Login عند 390/1440) سجلت `rawBackendError=false`.
- أزرار الوصول السريع للأدمن/المعلم/الطالب مرئية عند المقاسين فقط؛ `visibility-observed-no-auth-no-clicks`. لم يتم النقر أو المصادقة أو تفعيل دور.
- لا يوجد ماسكوت على الصفحة العامة: `publicMascotCount=0`.

### الباقات الحية — مصدرها كتالوج الأدمن

حالة الدليل `live_admin_managed_prices` وعددها 3 في Home عند 390 و1440:

| الباقة | الحصص | السعر | مميزة |
|---|---:|---:|---|
| باقة الأساس | 8 | 40 USD | لا |
| باقة التقدم | 12 | 55 USD | نعم |
| باقة الإتقان | 16 | 70 USD | لا |

- قراءات الكتالوج عبر `POST /rest/v1/rpc/public_academy_plans` هي RPC قراءة عامة؛ ليست mutation.
- اختبار freshness أعاد `LIVE ADMIN-MANAGED PRICE FRESHNESS PASS`، وقرأ `version.json` بنفس SHA وversion 2.0.0. أعاد التحميل ثلاث مرات على 375px و390px مع ثبات الباقات.
- اختبار stale-cache زرع قيم USD/SAR قديمة في localStorage الخاص بالمتصفح، واعترض طلب RPC واحدًا في الاختبار؛ بقيت الأسعار المعروضة من الكتالوج الحي. هذا إعداد متصفح محلي، وليس كتابة إنتاجية.
- `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`.
- `consoleErrors=[]`, `runtimeErrors=[]` في فحص المسارات العامة. الحد المهم: `strictConsoleErrors=false`؛ لذلك لا ندعي اجتياز strict-console gate. أخطاء `net::ERR_FAILED` التي ظهرت في سجل freshness هي اعتراضات متعمدة داخل الاختبار المحلي، وليست أخطاء عامة طبيعية.

### أرتيفاكتات التحقق الحي

كلها من run `52520014338` وعلى SHA الدمج؛ digest هو SHA-256 لملف ZIP:

| Artifact | ID | ZIP SHA-256 |
|---|---:|---|
| `live-public-readiness-390-1440` | 18142654046 | `cfb576edb24dfc879585205b1fe04404df90cea7909776730076652f73c7f7ed` |
| `live-public-price-freshness-390-1440` | 18144417003 | `5dcd12b738e3be1862126f079d5f8321943d188fb858bb9ace13c33acb3ac072` |
| `live-bundle-parity` | 18143648928 | `2a343a479dcf3e8766de5973528024330d17df032ab372f1d337fb681590ca53` |
| `live-home-390` | 18143848472 | `3d3700338a04e59d8923b57c343e437fb8d0fb1350d29c5e41660755e907003e` |
| `live-home-desktop-english` | 18144077144 | `7c16c840f4047e7a66f5dc7fccd7049733eaf363fa4a78495198830dacc06fe8` |
| `live-filled-demo-390` | 18143604075 | `a1707aba75ae471882576c19128f827c28b23f0b31a3f576c274974a3aa38467` |
| `live-mushaf-390` | 18143757730 | `a3f120bb31a2b26facf69fc9cb7ff2b3f69ecbb272ebfe98e900319a16d12ef2` |
| `live-postponement-390` | 18143868445 | `705cd0024034abff484407fc6221a52b6ba736c878bf3c4560f110936c36bb05` |
| `g3-live-desktop-english` | 18143384507 | `7e60856903267edac2ea754152ce5332ed1d75aee2eceff531688938069bef27` |

Artifacts: [run 52520014338](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52520014338).

## 3. مصالحة خريطة الأدلة 20/7/2

أُعيدت قراءة سجل الـ29 بندًا وآخر تدقيق أهلية بعد #485/#486. لم يظهر بند جزئي يمكن ترقيته بأدلة جديدة آمنة مكتملة في هذا النطاق. لا تُستخدم لقطات fixture أو حالات مصطنعة بدل الحالة الطبيعية.

| البند الجزئي | الحالة | فجوة الإثبات المحددة | الإجراء الآمن |
|---|---|---|---|
| 06 — كثافة الكروت/المحاذاة | PARTIAL | لا توجد شاشة نُسك داخلية خام مطابقة للدور/الحالة؛ مواد المتجر ترويجية | طلب لقطة خام من المالك؛ لا ترقية |
| 07 — tokens والألوان والخطوط | PARTIAL | لا يوجد مصدر tokens داخلي موثوق أو provenance واعتماد مالك | طلب مصدر داخلي موثق؛ لا ترقية |
| 11 — صورة الحساب | PARTIAL | لا دليل دورة اختيار ملف فعلي ثم رفع/حفظ/إعادة تحميل على هدف غير إنتاجي | يحتاج هوية اختبار ووجهة وسائط غير إنتاجية معتمدتين من المالك |
| WIRD-14 — حالات التعلم | PARTIAL | لا يوجد backend error طبيعي مرصود؛ loading/empty الحاليان لا يكملان المصفوفة | مستثنى من الترقية؛ يحتاج حالة طبيعية وهوية LIVE_DEMO مملوكة |
| WIRD-17 — انتظار المعلم | PARTIAL | fixture بصري لا يعوض جلسة إنتاج حقيقية معيّنة للمعلم | مستثنى من الترقية؛ يحتاج جلسة حقيقية موجودة ومخصصة من المالك، ولا تُنشأ |
| WIRD-18 — إحصائيات/تأجيل | PARTIAL | لا يوجد طلب تأجيل حقيقي غير صفري معيّن؛ إثبات persistence يحتاج موافقة كتابة صريحة | قراءة فقط إذا عيّن المالك طلبًا قائمًا؛ لا إنشاء/تعديل |
| WIRD-28 — حالات الماسكوت الطبيعية | PARTIAL | حالات fixtures/client-controlled لا تثبت backend natural loading/empty/error | يحتاج هويات طبيعية مملوكة وحالات backend غير محقونة |

**الحكم:** لا ترقية آمنة لأي جزئي في هذه الدفعة. تبقى الخريطة **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. WIRD-14 وWIRD-17 يظلان مستثنيين من الترقية. نُسك `not_signed_off`. البندين المحجوبين #16 و#25 لا يتغيران.

## 4. فجوات CI / التكامل

### فجوات سابقة ما زالت غير محسومة

على رأس PR #487 السابق `9faf0f396c4d707b24d34923c9c7b7b7254deacc`:
- `pull_request_target` run [52513357179](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52513357179) انتهى `startup_failure` بلا jobs؛ لا سبب جذري مثبت.
- Check suites من Vercel وSemaphore CI/CD وGreptile بقيت QUEUED بلا conclusion عند آخر قراءة.
- قراءة branch protection أعادت HTTP 403؛ requiredness لهذه الفحوص غير مثبت. لا تصنيف لها كـrequired أو optional.
- لم تُجرَ rerun أو تغييرات workflow أو assertions أو repository settings.

### إشارة ما بعد الدمج

- Main TypeScript build [52519973762](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52519973762) ما زال IN_PROGRESS عند الالتقاط؛ 38/49 خطوة نجحت، وباقي رحلة الطالب/المعلم/الأدمن وعمليات الالتقاط لم تصل لحالة نهائية. لا نعتبر هذا فشلًا أو نجاحًا نهائيًا.
- Deploy وLive QA نجاحان مستقلان، ولا يستبدلان build terminal result.
- نتابع النتيجة النهائية قبل إقفال الحزمة exact-head للـPR الحالي؛ إذا ظهر فشل، نشخص logs قبل أي قرار ولا نعيد التشغيل كحل.

## 5. الحدود التي تم الحفاظ عليها

- لا كتابة أو حذف إنتاجي، ولا مصادقة أو جلسات أو طلبات جديدة، ولا تغييرات Supabase.
- لم تُلمس الصفحة العامة أو محتواها؛ لا محتوى/ميزة جديدة ولا تعديل واجهة.
- الأسعار لم تُعدل؛ المصدر ما زال الكتالوج الديناميكي من الأدمن.
- لا ملفات تطبيق أو Workflow أو إعدادات أو DB/RLS في هذا التغيير؛ توثيق وخطة فقط.
- PR #200 المؤجل بقي مفتوحًا دون تعديل.
- نُسك ما زال مرجع UI/UX الجاهز؛ لم يحدث sign-off. قواعد Bottom Sheet والأسعار الديناميكية محفوظة.

## 6. حد المراجعة

الـPR التالي توثيقي فقط. يبقى Draft. تُنشر حزمة exact-head بعد انتهاء كل الفحوص المطلوبة على SHA ثابت، ثم يتوقف التنفيذ عند حكم بوس المستقل. لا Ready، لا PASS من المساعد، لا دمج ذاتي، ولا دفع بعد نشر الحزمة.


---

## متابعة بعد دمج #488 — تحقق حي وتقدم WIRD-18 (2026-12-29)

- main/live على `fb2820ffc1c66dd3c32b91f770d95989a95916ca`; deploy run `52524889662` وmain build run `52524889708` انتهيا SUCCESS.
- live-production-qa run `52525661760` أثبت `version=2.0.0` وSHA مطابقًا، والباندل `/assets/index-D--jf9YD.js` HTTP 200؛ Home/Login عند 390 و1440؛ الهيرو `رحلتك مع القرآن تبدأ بوِرد`؛ الباقات الإدارية 8/40 و12/55 و16/70 USD؛ `rawBackendError=false`؛ ولا console/runtime errors مسجلة. `strictConsoleErrors=false`، فلا ندعي strict-console pass.
- حدود الإنتاج: `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`. أزرار الأدوار visibility-only دون نقر أو مصادقة.
- WIRD-18: أضيف اختبار timezone-invariance لمهيّئ التاريخ الحالي؛ ظهر `ok 16` في كل من build×2، مع 16/16 tests في الملف و0 failures. هذا تقدم في سلامة عرض التاريخ فقط؛ لا يثبت lifecycle persistence.
- الفجوة الحرفية لإغلاق WIRD-18: لا يوجد owner-designated existing non-zero postponement request محدد، ولا دليل read/reload على persisted lifecycle لطلب حقيقي. خطوة schedule-readiness الخاصة بـWIRD-17/18 كانت SKIPPED في هذا التشغيل.
- الخريطة تبقى **20 PROVEN / 7 PARTIAL / 2 BLOCKED**؛ WIRD-18 PARTIAL. لا ترقية ورقية.
- التفاصيل والأرتيفاكتات وحدود skipped والـcheck suites في [ملحق ما بعد #488](post-488-live-and-wird18-date-stability-2026-12-29.md).
- PR #489 Draft فقط؛ اللاندنج والأسعار لم تتغير؛ لا كتابة إنتاجية؛ #200 لم يُلمس؛ نُسك `not_signed_off`.

