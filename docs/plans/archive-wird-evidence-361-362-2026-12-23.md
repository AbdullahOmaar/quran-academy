# أرشفة أدلة #361 و#362 وإثبات #14 الحالي — 2026-12-23

## الحالة بعد الأرشفة
- أُنجز workflow الأرشفة run `51332509781` ثم أُعيد تشغيله لتوسيع الدليل الحالي، run `51332931560`؛ كلاهما `SUCCESS`.
- آخر تشغيل أكمل كل الخطوات المسماة: Locate artifact #361، تنزيل كل الأرتيفاكتات، استخراج الأدلة، توليد hashes/provenance، والـcommit إلى نفس البرانش.
- ملفات PNG/JSON الأصلية و`SHA256SUMS` و`provenance.json` موجودة الآن تحت `docs/evidence/archive-361-362-2026-12-23/`.
- بند #14 يظل **PARTIAL** إلى حين خضار PR على الرأس النهائي، الدمج، النشر، وإعادة الفحص الحي بعد النشر.
- خريطة 29 تظل **18 مثبتة / 8 جزئية / 3 محجوبة** إلى حين المراجعة النهائية.
- Nusuk تظل **not_signed_off**؛ المقارنات مؤرشفة لكنها ليست اعتمادًا بصريًا.

## ما تم أرشفته
1. #361 Drawer student Arabic light/dark 390 مع JSON، وتصنيف صريح preview/fixture لا production.
2. #362 learning student/teacher/admin 390 مع JSON من run `51323526880`، artifact `17659384512`. هذه اللقطات الأصلية تخص deployed SHA `460c200baf301243947e9f8e1c3726de38f1d802`، وليست دليلاً على SHA الحالي.
3. #362 Nusuk comparison artifact `17659547551` وdiagnostics artifact `17660695159`.
4. دليل حي حديث من main run `51327824433`: artifact learning `17660264832`، comparison `17660324615`، diagnostics `17660119932`. ملخص التعلم يثبت expected/deployed SHA `7c0dbaabdc1d8533ccdecfd96174cd40d14889ee`، bundle `index-BLr8Frdb.js`، HTTP 200، student/teacher/admin على 390 و1440، 6 captures، لا أخطاء runtime، ولا production writes/deletes أو mutating requests.
5. run ID الأصلي لـ#361 Drawer استُخرج من artifact metadata: `51313146256`.

## خطة التنفيذ المنفذة
- Workflow محدود ببرانش `evidence/archive-361-362-ci-2026-12-23` ومسار workflow نفسه، بصلاحية `contents: write` فقط.
- Trigger `push` مقيّد بالبرانش ومسار workflow. commit الأرشيف يغيّر `docs/evidence/**` فقط، فلا يطابق paths ولا يسبب loop؛ كما أن commit من GITHUB_TOKEN لا يطلق workflow جديدًا.
- تنزيل artifact ZIP بالـIDs المحددة عبر `gh api /actions/artifacts/{id}/zip` والتحقق من سلامة الاستخراج.
- provenance يتضمن run IDs، artifact IDs، SHA-256 لكل ZIP مصدر ولكل ملف محفوظ، وتصنيف كل مصدر.
- `SHA256SUMS` يشمل كل الملفات المحفوظة و`provenance.json`، ويستثني نفسه فقط.

## حسم run الفحص الحي 51327824433
- نجحت الخطوات 7–8 و11–21 و27–28.
- الخطوتان 9 و10 و22–26 كانت **SKIPPED** وليست PASS؛ لذلك لا نعتبر دورة إنشاء الحصة أو فحص الدرس الحي أو مزامنة الكلمة مثبتة من هذا الرن.
- خطوة تدقيق المسارات التعليمية للقراءة فقط (#14) نجحت، وملخصها الحالي مؤرشف تحت `main-7c0dbaab-learning-live/summary.json`.

## الحدود
- لا رفع لحكم #14 ولا للخريطة قبل خضار CI على رأس PR الأخير والدمج والديبلوي والفحص الحي اللاحق.
- لا اعتماد لنُسك دون مراجعة المقارنة بصريًا ومعالجة الفروقات.
- SKIPPED ليست SUCCESS.
- لا كتابة إنتاجية أو تغييرات Supabase/RLS/بيئة، ولا تعديل #200.
