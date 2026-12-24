# القراءة الراجعة بعد PR #369 — 2026-12-24

## الحكم
تم دمج #369 ونشره على Cloudflare Pages بنجاح. رأس `main` الحالي عند القراءة: `7188db62a51048c11fb6e29595dd7e20a63ada29`. فحوص ما بعد الدمج الأساسية وQA الحي اكتملت بنجاح، مع خطوات إثبات محددة بقيت SKIPPED؛ لا تُحسب نجاحًا ولا تُرقّي أي بند جزئي.

## هوية الدمج والنشر
- PR: [#369](https://github.com/AbdullahOmaar/quran-academy/pull/369)، merged.
- Merge commit / main SHA: `7188db62a51048c11fb6e29595dd7e20a63ada29`.
- Branch: `docs/post-368-evidence-readback-2026-12-24`.
- Cloudflare Pages project: `wird-academy-demo`; production branch `main`; domain `https://wirdacademy.pages.dev`.
- Production deployment: `788b3ab5-1c8e-4716-ba29-dd2576ce5424`; trigger commit SHA يطابق main؛ Cloudflare build وdeploy stage = SUCCESS.
- Production deployment preview: `https://788b3ab5.wirdacademy.pages.dev`.

## دليل منفصل لكل طبقة
| الطبقة | الدليل | الحكم |
|---|---|---|
| GitHub merge | PR #369 merged إلى main عند SHA أعلاه | SUCCESS |
| TypeScript build | [run 51601094121](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601094121) | SUCCESS |
| Cloudflare deploy workflow | [run 51601094117](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601094117) | SUCCESS |
| Cloudflare deployment API | deployment `788b3ab5-1c8e-4716-ba29-dd2576ce5424`، source commit مطابق، build/deploy SUCCESS | SUCCESS |
| Live filled demo 390px | [run 51601136441](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601136441) | SUCCESS |
| Live production role/Mushaf QA | [run 51601639236](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601639236) | SUCCESS كوظيفة؛ بعض scopes داخلها SKIPPED |

## أرتيفاكتات ما بعد الدمج
### Live production QA — run 51601639236
- [live-production-role-mushaf artifact 17774303792](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601639236/artifacts/17774303792) — digest `sha256:529dd29c78b0a8188bca6079706a0c22e3c2cfdc18483a7917d851f7004b7c71`.
- [Nusuk official/live comparison artifact 17774687593](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601639236/artifacts/17774687593) — digest `sha256:bc91cb1fcfe0913795ef3e9a61f927c4f266710d82d6a9a509a28842d3be60d9`.
- [Nusuk parity diagnostics artifact 17774918180](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601639236/artifacts/17774918180) — digest `sha256:181b034f60dce61c1807fbf4b8aed70b4f7bd6375bb0f2ed1087687826833d99`.

### Live filled demo — run 51601136441
- [live-filled-demo-390 artifact 17774716356](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601136441/artifacts/17774716356).
- [live-home-390 artifact 17774408614](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601136441/artifacts/17774408614).
- [live-home-desktop-english artifact 17775180647](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601136441/artifacts/17775180647).
- [live-bundle-parity artifact 17773394704](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601136441/artifacts/17773394704).
- [live-postponement-390 artifact 17774537836](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601136441/artifacts/17774537836).
- [live-mushaf-390 artifact 17775010615](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601136441/artifacts/17775010615).
- [G3 desktop artifact 17774327433](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51601136441/artifacts/17774327433).

## خطوات QA التي نجحت
في run `51601639236`:
- انتظار exact production commit/bundle والتقاط home/login.
- التحقق من كروت الباقات وأسعار الأدمن عند 390px و1440px.
- لقطات الأدوار الثلاثة authenticated عند 390px و1440px.
- تدقيق المسارات المرئية للأدوار الثلاثة عند المقاسين.
- تدقيق مسارات التعلم authenticated عند 390px و1440px.
- إثبات نهاية التمرير فوق bottom navigation.
- التقاط أصول نُسك الرسمية من App Store/Google Play.
- التقاط role/theme screenshots، ورفع تشخيصات ومقارنات نُسك.
- توليد مقارنة نُسك/وِرد عند 390px.
- تدقيق Bottom Sheets التفاعلية عبر الطالب والمعلم والأدمن عند 390px و1440px.
- تقييم مخرجات الأدلة ورفع صور الأدوار/المصحف.

في run `51601136441`:
- مطابقة الباندل المبني مع الإصدار المنشور.
- الصفحة الرئيسية وBottom Sheet الأدمن عند 390px.
- الصفحة الرئيسية الإنجليزية على سطح المكتب.
- مصفوفة الأدوار الثلاثة عند 390px.
- تحقق أسرار الديمو دون كشف قيمها.
- التحقق من حالة اعتماد/توافر اعتماد المصحف، مع تسجيل عائق مالك عند غياب الاعتماد اللازم.
- التحقق من مسار التأجيل في وضع العرض المعتمد في الاختبار.

## ما بقي SKIPPED — ليس نجاحًا
في `live-production-qa`:
- WIRD-28 authenticated live mascot capture ورفع دليله: SKIPPED لأن الفرع لم يكن فرع الالتقاط المخصص.
- PR-preview transient-RPC fallback checks: SKIPPED.
- live quick-access demo states وchat/drawer capture: SKIPPED.
- WIRD-17 live teacher waiting capture: SKIPPED.
- إنشاء/إعادة استخدام حصة حقيقية، pin/evaluate downstream، إثبات الدرس والتقييم الحي، ومزامنة نفس كلمة المصحف بين حسابين مستقلين: SKIPPED.
في `live-filled-demo`:
- authenticated G3 desktop proof لم يُنفذ؛ خطوة تسجيل owner-secret blocker كانت SKIPPED.
- Quran.ws Mushaf page وteacher-to-student word sync: SKIPPED؛ خطوة تسجيل owner-secret blocker نجحت.
- لا يوجد دليل من هذا التشغيل على مزامنة المصحف بين حسابين.
لا يجوز وصف أي بند أعلاه بأنه نجح لمجرد أن job الإجمالي SUCCESS.

## القراءة الراجعة للبنود الجزئية ومقارنة نُسك
- #14: الدليل الدائم السابق يثبت routes/empty content فقط؛ loading لم يظهر في captures وerror لم يُلتقط على الإنتاج. مسارات التعلم في run 51601639236 نجحت، لكنها لا تثبت الحالات الثلاث.
- #17: لم تُنفذ خطوة waiting capture في QA بعد #369؛ الأرشيف السابق يثبت تقويمًا بلا جلسة حقيقية مؤهلة، ولقطات preview لا تثبت waiting state حيًا. يتطلب جلسة حقيقية موجودة ومُعيّنة للمعلم.
- #28: مصفوفة 18 لقطة السابقة live production code مع client-side read-only fault injection، وليست backend-natural ولا موافقة مالك. إعادة تشغيلها لم تكن ضمن QA بعد #369.
- Nusuk: المقارنة الحالية استخدمت أصول App Store/Google Play الترويجية؛ لا توجد raw internal Nusuk equivalents للهوم/التعلم/الملف/الشات. لذلك كل المقارنات like-for-like تظل BLOCKED و`parityStatus=not_signed_off`.
- خريطة 29 بندًا لا تتغير: 18 proven / 8 partial / 3 blocked. #14/#17/#28 PARTIAL.

## السلامة والنطاق
- لم يُجر أي تنظيف أو حذف بيانات إنتاج.
- لا جلسات/حصص/روابط اجتماعات أُنشئت في هذا الإقفال.
- لا تغييرات منتج في #369؛ استثناء CI الوحيد كان إضافة فرع التوثيق لقوائم السماح بتشغيل QA للقراءة فقط، بلا تغيير assertions أو write opt-in.
- #200 ما زال مفتوحًا ومؤجلًا دون تعديل.
- ملاحظة تحقق: محاولة curl من بيئة العمل المحلية لم تستطع حل DNS للنطاق؛ لذلك لا أدعي فحصًا يدويًا محليًا مستقلًا. إثبات الحي هنا مصدره workflow الحي الذي انتظر commit/bundle المحددين والتقط المسارات والأرتيفاكتات، إضافة إلى Cloudflare deployment API.

## القرار
أُغلقت القراءة الراجعة بعد #369. الدفعة التالية يجب أن تعيد تشغيل الخطوات المتخصصة #17/#28 على الفرع المخصص، وتوثق #14 من audit authenticated الحالي، مع إبقاء جميع الحالات التي تحتاج بيانات مالك أو raw Nusuk references محجوبة.
