# خطة دفعة الأدلة #14/#17/#22/#28 وما بعد #373 — 2026-12-24

## نقطة البداية والحكم
- `main` عند `71a002d0a787b62b9ebb46339b4e8731a9016b1d` بعد دمج #373.
- فرع واحد لهذه الدفعة: `evidence/wird-14-17-22-28-readonly-closeout-2026-12-24`، وPR واحد فقط.
- #200 مؤجل وخارج النطاق؛ لا تعديل عليه.
- النطاق أدلة وقراءة فقط؛ لا كود منتج أو CSS، ولا كتابة/حذف/رفع بيانات إنتاج، ولا تعديل أسعار أو باقات أو اشتراكات أو أسرار أو schema/RLS/RPC.
- نُسك هو المرجع الجاهز؛ لا إعادة تصميم من الصفر ولا دمج بصري قبل مقارنة 390 واعتماد المالك.

## خطة التنفيذ
1. **#14 — حالات التعلم:** إعادة تشغيل التدقيق الحي للمسارات المصادق عليها للطالب/المعلم/الأدمن عند 390 و1440. هذا يثبت الوصول/العرض فقط؛ لا ترقية إلى اكتمال loading/empty/error ما لم تكن الحالات حقيقية ومثبتة بلا fixtures.
2. **#17 — انتظار المعلم:** استخدام القراءة الحية الحالية فقط. إذا لم توجد حصة حقيقية معيّنة ظاهرة، نسجل `BLOCKED-OWNER` ونبقي PARTIAL؛ لا إنشاء حصة أو جلسة ولا استخدام quick-access كبديل عن دليل الإنتاج.
3. **WIRD-22 — ربط حساب المعلم/التوافر:** تشغيل `teacher-availability-live-readonly.mjs` على `https://wirdacademy.pages.dev`، والتحقق من SHA والباندل، ثم الدخول بحساب المعلم المخصص. إن ظهر محرر التوافر: قراءة GET، تعديل محلي غير محفوظ، reload وإثبات عودة baseline وصفر POST/PUT/PATCH/DELETE. إن ظهر `Coming soon with a connected account`: توثيق غياب الربط مع لقطات 390/1440 وصفر كتابة، دون إنشاء/ربط حساب أو تعديل صف.
4. **#28 — حالات الشخصية:** إعادة تشغيل المصفوفة الحية 36 حالة (3 أدوار × ثيمين × 3 حالات × مقاسين 390/1440) من كود الإنتاج، مع provenance ومنع mutations. حالات loading/error تعتمد client-side read-only fault injection؛ حتى نجاحها تظل PARTIAL ولا تُقدّم كحالات backend طبيعية أو اعتماد مالك.
5. **مديونيات #373:** تدقيق #10/#11/#18 من أرتيفاكت ما بعد الدمج: مصفوفة الدرج، إلغاء file picker، وطلب التأجيل. تثبيت حدود كل دليل وعدم ترقية الحالات التي لم تختبر.
6. **خريطة الـ29 ونُسك 390:** تحديث السجل بالأسماء الـ29 والتصنيفات القائمة، وإرفاق المقارنة الحالية ذات الأربع صور. تظل `parityStatus=not_signed_off` لأن المصدر صور متجر رسمية لا لقطات داخلية خام مماثلة.

## الملفات
- `.github/workflows/live-production-role-mushaf.yml`: إضافة الفرع إلى بوابات UI/UX-only، تشغيل #28 على الإنتاج، وتشغيل فحص WIRD-22 read-only ورفع أرتيفاكت مستقل.
- `apps/web/scripts/teacher-availability-live-readonly.mjs`: نقل فاحص القراءة فقط المعتمد سابقًا دون توسيع صلاحياته.
- `apps/web/scripts/lesson-detail-contract.test.mjs`: عقد يمنع إزالة حارس القراءة فقط من فاحص WIRD-22.
- `docs/implementation-plans/wird-14-17-22-28-readonly-closeout-2026-12-24.md`: هذه الخطة.
- `docs/evidence/post-373-readback-2026-12-24.md`: نتائج التشغيل والخريطة المسماة.
- `docs/evidence/owner-visual-delivery-and-29-map-2026-12-23.md`: ملحق الأدلة بعد #373.

## الفحوص ومعيار القبول
- `node --check` لفاحص WIRD-22، واختبار عقد `lesson-detail-contract`، وعقد WIRD-28 الحالي، وعقود Bottom Sheet والتسعير.
- validate، build، GitGuardian، وlive-production-qa على الرأس النهائي نفسه؛ أي SKIPPED ليس نجاحًا.
- WIRD-22 إما `passed_live_read_only` مع GET + local draft + reload baseline + صفر write requests، أو `owner_blocked_missing_linked_teacher_account` مع لقطة/ملخص وصفر كتابة. الحالة الثانية ليست نجاحًا وظيفيًا ولا ترفع البند.
- #14/#17/#28 لا تُرقّى إلا بعد شروط الإثبات الخاصة بكل بند.
- بعد الدمج: التحقق من SHA النشر في Cloudflare، build وlive-filled-demo وpost-deploy live-production-qa، ثم فتح الهوم واللوج إن والتحقق من الباندل و390/1440.
- لا دمج بصري، ولا تغيير حالة Nusuk، دون مراجعة 390 وموافقة المالك.

## حدود المالك
- ربط حساب المعلم بملف معلم نشط/مصرح به قرار/إجراء مالك؛ الفحص يكتشف الحالة فقط ولا ينشئ الربط.
- WIRD-17 يتطلب حصة موجودة ومصرحًا بها؛ لا نُنشئها.
- #28 يبقى جزئيًا إذا ظلت الحالات غير الطبيعية client-side fault injection.
- #200 لا يُلمس.


## WIRD-22 identity root-cause correction — PR #374 follow-up
- **الدليل على الرأس السابق `5df7189a`:** جلسة المعلم والعضوية النشطة وصف المعلم ثبتت بقراءات GET مستقلة، لكن `teacher-profile-read` فشل قبل `availability-read` ولم يصدر أي طلب إلى `teacher_availability`.
- **السبب:** `App.tsx` كان يمرر `user.id` (معرّف الشخص القديم) إلى محرر التوافر؛ بينما استعلام `teachers` يحل `teachers.id` من `academy_memberships.id`. المقارنة الإضافية بين المعرفين كانت ترفض الحساب الصحيح.
- **الإصلاح:** إزالة تمرير/اشتراط `expectedTeacherId` بالكامل. المصدر الوحيد لهوية المعلم هو صف `teachers` المرتبط بعضوية المعلم النشطة للمستخدم المصادق عليه داخل الأكاديمية الحالية. تبقى حدود `academy_id` و`membership_id` واستعلام `teacher_availability` وقيود عدم الكتابة في فاحص WIRD-22 كما هي.
- **الاختبارات:** عقود تمنع عودة اعتماد legacy ID وتثبت استمرار ربط صف المعلم بعضوية الجلسة والأكاديمية. القبول الحي لم يتغير: GET فعلي، تعديل محلي فقط، reload baseline، وصفر write requests.


## WIRD-22 teacher-profile read compatibility correction — 2026-12-25
- The exact-head candidate preview authenticated the configured teacher and independently verified one active membership plus one matching `teachers` row via GET, but the application SDK failed in `teacher-profile-read` before requesting `teacher_availability`.
- The independent probe selected only `teachers.id`; the application selected `id,timezone`. The optional `teachers.timezone` column is introduced by a later migration, so the application must not make teacher identity resolution depend on that optional column being available in the live PostgREST schema.
- Source correction: resolve the canonical teacher row using `select('id')` only, then read `academies.timezone` as the scheduling timezone, falling back to `Africa/Cairo` if the optional academy timezone read is unavailable. No schema/RLS/RPC changes and no production writes.
- Acceptance remains strict: authenticated `teacher_availability` GET, local-only edit, route-remount restores persisted baseline, zero write requests. If the availability table itself is absent or inaccessible, WIRD-22 remains PARTIAL/BLOCKED; no schema deployment is authorized by this change.
