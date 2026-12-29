# تحقق ما بعد #489 وتقدم دليل WIRD-14 — 2026-12-29

## الحكم والحالة

- #489 دُمج squash بعد Boss PASS على الرأس الدقيق `6752fd63ed5f020c5ca75daa8708de55a4e7b6e0` (تعليق #8187132713).
- `main` والحي على `b8ec9641ec3e09c74925d7ca85256632cfe434d9`، الإصدار `2.0.0`.
- PR الحالي: [#490](https://github.com/AbdullahOmaar/quran-academy/pull/490)، Draft / OPEN، الفرع `qa/post489-wird14-natural-audit-guard-2026-12-29`. الرأس قبل هذا التحديث التوثيقي: `296cfe944ceb8415078475671e2556b3a13008a0`. لا Ready ولا merge.
- خريطة الأدلة لا تتغير: **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. WIRD-14 يبقى PARTIAL.

## 1. النشر والهوية الحية

- Cloudflare deploy run [52531280918](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52531280918): terminal SUCCESS على `b8ec9641ec3e09c74925d7ca85256632cfe434d9`.
- Post-deploy public read-only QA run [52531324426](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52531324426): terminal SUCCESS على SHA نفسه.
- سجل Playwright الحي أثبت `version.json`: `version=2.0.0` و`sha=b8ec9641ec3e09c74925d7ca85256632cfe434d9`.
- الباندل المنشور `/assets/index-D--jf9YD.js`، HTTP 200. تحقق parity: `pathParity=true`, `assetsParity=true`; SHA-256 للباندل المحلي والحي متطابق: `c04a224aca5606fa0747a9c1d668984c71dc0e79aa6f61cc515305bd56f70528`.
- Home `/` وLogin `/login` التُقطا عند 390px و1440px. في الحالات الأربع: عرض document/body يساوي viewport، `lang=ar`, `dir=rtl`, والعنوان `وِرد أكاديمي`.
- الهيرو العربي: **«رحلتك مع القرآن تبدأ بوِرد»** عند المقاسين.
- الباقات المقروءة من public admin-managed catalog: 8 حصص / 40 USD، 12 / 55 USD، 16 / 70 USD.
- `rawBackendError=false` في Home/Login عند 390 و1440؛ `consoleErrors=[]`, `runtimeErrors=[]`.
- أزرار الوصول السريع للأدوار الثلاثة مرئية فقط عند 390 و1440؛ لم تُنقر ولم تحدث مصادقة.
- الحدود: `authentication=none`, `productionWrites=0`, `productionDeletes=0`, `supabaseMutations=[]`. `strictConsoleErrors=false`؛ لا ندعي strict-console pass.
- DNS من بيئة التنفيذ الحالية لم يسمح بـcurl مباشر إلى النطاق؛ نسبة «شفت حي» هنا مبنية على سجل Playwright في Live QA على SHA المطابق وأرتيفاكتاته، لا على فتح مستقل من هذه البيئة.

## 2. أرتيفاكتات الإنتاج الحي

كل الأرتيفاكتات التالية من Live QA run `52531324426` وعلى الرأس الدقيق `b8ec9641...`:

| Artifact | ID | SHA-256 |
|---|---:|---|
| `live-public-readiness-390-1440` | 18149580502 | `be54431e68087fe02133863a7fae40f8b9438ffbb7a5dc7afe86e9c502c57276` |
| `live-bundle-parity` | 18148732199 | `a781d95976ba3c537404eaaab1bed22eb689a6dd4c3ad3efff03db4bb18db1cd` |
| `live-home-390` | 18149415949 | `2d7271beaf23b49709c50331d1ebf0f0d477cc235dd2e85257c5982f02ca1683` |
| `live-home-desktop-english` | 18149690403 | `cc9a9fc05b814fe56a4b2b9d05440e1331b7c433e30ad373302475d1b96de7e8` |
| `live-public-price-freshness-390-1440` | 18149640342 | `58bc1a269e9632fb554f6814938583f78273bdfbaef3dcc96fd2676833f58eb9` |
| `g3-live-desktop-english` | 18149885337 | `3ae7a36440d129bc26fe9d23537b7dea0f0c2a7de38cdf0469175e5941ab1db4` |

## 3. WIRD-14 — تقدم آمن دون ترقية

- أُعيدت مراجعة العقد القائم: التدقيق الطبيعي يحتاج ست قيم بيئية لهويات موجودة ومدارة من المالك (student/teacher/admin email + password)، ويجب أن يثبت SHA والباندل المنشورين.
- التدقيق الطبيعي لا يصنع أخطاء HTTP ولا يستخدم route interception؛ يصنف استجابة HTTP من Supabase الموثوق منفصلة عن transport failure، ويسمح فقط بقراءات GET/HEAD وRPCs القراءة المحددة، ويمنع بقية mutations.
- مصفوفة WIRD-14 الحالية في artifact `wird14-learning-matrix` من main build run `52531280992`: ID `18147124266`, SHA-256 `c13342a726088b946298637c1589ce10ac9905e39fe9547696cb05b82da1ec5e`. هذه مصفوفة local-preview fixture للحالات؛ ليست رصدًا طبيعيًا لخطأ backend.
- أضاف PR #490 اختبار عقد يثبت أن غياب هويات الأدوار يوقف التدقيق قبل إنشاء مجلد الأدلة وقبل تشغيل Chromium، ويحافظ على اشتراط الأدوار الثلاثة. الاختبار المركّز أظهر **14/14 PASS، 0 failures** في validate run [52532607976](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52532607976) على الرأس السابق للتحديث التوثيقي `296cfe944ceb8415078475671e2556b3a13008a0`. ستُعاد جميع الفحوص على الرأس النهائي بعد التحديث.
- لم يُرصد خطأ backend طبيعي مصادق في هذه الدفعة؛ لم تُستخدم أي هوية، ولم تُنشأ جلسة، ولم يُحقن خطأ. لذلك WIRD-14 **PARTIAL**.

### المانع المحدد

لا تتوفر في هذا التشغيل هويات اختبار موجودة ومعتمدة من المالك للأدوار الثلاثة لاستخدامها في التدقيق الطبيعي للقراءة فقط. المطلوب من المالك هو تعيين/إتاحة الهويات الست الموجودة مسبقًا (أو بيئة مصادق عليها مكافئة) حتى يمكن تشغيل natural audit ومراقبة استجابة HTTP فعلية دون كتابة إنتاجية. لا يجوز إنشاء حسابات أو جلسات أو طلبات بدلًا منها، ولا اعتبار fixtures أو rejected promises أو transport failures دليل backend طبيعي.

## 4. فحوص منفصلة وحدودها

- Deploy: SUCCESS على SHA المطابق.
- Live public read-only QA: SUCCESS على SHA المطابق.
- Main TypeScript build run [52531280992](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52531280992) كان IN_PROGRESS عند الخطوة 39/49 (full student-teacher-admin journey)، مع 38 خطوة مكتملة وبدون failure ظاهر؛ لا يُسجل كـterminal SUCCESS. هذا منفصل عن نجاح deploy وLive QA.
- لا تسجيل دخول أو دور حقيقي، ولا production writes/deletes أو Supabase mutations.
- لا تغيير في landing/UI/prices/admin settings/schema/RLS/secrets.
- Nusuk `parityStatus=not_signed_off`. #200 المؤجل لم يُلمس.

