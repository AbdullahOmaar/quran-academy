# قراءة راجعة بعد PR #373 — أدلة #14/#17/#22/#28 ومديونيات التصنيف — 2026-12-24

## الحكم
- رأس الإنتاج الحالي الذي تم فحصه: `71a002d0a787b62b9ebb46339b4e8731a9016b1d`.
- PR #373 مدمج؛ إضافته دليل حي للدرج/الأفاتار، وليست تغييرًا في سلوك المنتج.
- لا تغيير منتج أو أسعار أو بيانات إنتاج في هذه الدفعة.
- خريطة الـ29 تبقى **18 مثبتة / 8 جزئية / 3 محجوبة**؛ لا ترقية من مجرد ظهور route أو fixture.
- Nusuk `parityStatus=not_signed_off`.

## أدلة ما بعد #373 — تصنيف «شفت حي»
- Cloudflare Deploy run [51648861691](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51648861691): SUCCESS.
- TypeScript build run [51648861852](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51648861852): SUCCESS.
- Live filled demo run [51648900890](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51648900890): SUCCESS.
- Live production QA run [51649490949](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51649490949): SUCCESS، على SHA المذكور، والباندل `/assets/index-BGMXyEro.js`.
- أرتيفاكت الأدوار والمصحف: [17793049151](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51649490949/artifacts/17793049151).
- مقارنة نُسك الحية 390: [17793128917](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51649490949/artifacts/17793128917).
- تشخيص المقارنة: [17793792441](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51649490949/artifacts/17793792441).

## مديونيات #373 — تدقيق الأدلة بالأعداد والحدود
- **#10 — Drawer/settings (PARTIAL):** سجل التشغيل 24 حالة `LIVE DRAWER SETTINGS` = 3 أدوار × لغتين × ثيمين × مقاسين. معاينة الثيم عادت للحالة الأصلية، والتذكير ظل دون تفعيل أو طلب صلاحية. هذا يثبت العرض والاستعادة المحلية، لا حفظ إعداد تذكير أو تفضيل إنتاجي؛ يظل PARTIAL.
- **#11 — Avatar/photo (PARTIAL):** 6 سجلات `LIVE AVATAR PICKER CANCEL` = 3 أدوار × 390/1440. تم فتح المنتقي وإلغاؤه دون اختيار ملف؛ `selectedFiles=0`, `uploadRequests=[]`, `productionWrites=0`, `productionDeletes=0`. لا يثبت upload/save/reload أو أذونات الكاميرا؛ يظل PARTIAL.
- **#18 — Postponement (PARTIAL / BLOCKED-OWNER):** run 51648900890 وثّق أن `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` و`LIVE_DEMO_POSTPONEMENT_SESSION_ID` غير متاحين. لا يوجد سجل غير صفري مصرح به مثبت. أرتيفاكت `live-postponement-390` (17794441372) صغير لأنه سجل المانع فقط؛ لا طلب جديد ولا تعديل.
- **#373 نفسه:** ستة ملفات متغيرة: workflow، مصفوفة الدرج، عقد الاختبار، خريطة الأدلة، القراءة الراجعة، وخطة التنفيذ. لا product runtime أو CSS. لا نخلط فتح المنتقي بإثبات رفع الصورة.

## #14 / #17 / #28 — القراءة الحالية
- **#14 — Learning states (PARTIAL):** في run 51649490949 نجحت المسارات المصادق عليها للطالب/المعلم/الأدمن عند 390 و1440؛ السجل يذكر 6/6 `PASS WIRD-14` وصفر production writes. هذا يثبت route coverage، لا مصفوفة loading/empty/error طبيعية لكل دور؛ تبقى PARTIAL.
- **#17 — Teacher waiting state (PARTIAL / BLOCKED-OWNER):** خطوة `Capture WIRD-17 live teacher waiting state` كانت SKIPPED في post-deploy QA. live-filled-demo سجّل عدم وجود حصة حقيقية معيّنة ومرئية في تقويم المعلم/الطالب. لا إنشاء حصة أو جلسة بديلة؛ يلزم سجل قائم ومصرح به من المالك.
- **#28 — Mascot states (PARTIAL):** خطوة التقاط WIRD-28 كانت SKIPPED في post-deploy QA الحالي. الدليل السابق من #372 يتضمن 36 لقطة (3 أدوار × ثيمين × 3 حالات × 390/1440) من كود الإنتاج، لكن loading/error استخدما client-side read-only fault injection؛ لا يثبتان حالات backend طبيعية أو اعتماد المالك.

## WIRD-22 — فحص ربط حساب المعلم

- تشغيل PR #374 على run `51656466163` أخرج الأرتيفاكت `17796942320` (33,551 bytes).
- الدليل يثبت أن Auth أعاد HTTP 200، وهوية حساب الاختبار طابقت الإعداد، والإنتاج كان على SHA `71a002d0a787b62b9ebb46339b4e8731a9016b1d` والباندل `/assets/index-BGMXyEro.js`.
- بعد فتح `/teacher` أعاد التطبيق التوجيه إلى `/login`؛ لا بطاقة معلم ولا رابط توافر. الملخص: `failed_or_blocked` بسبب انتظار بطاقة `.teacher-today-card`، مع `writeCount=0` و`pageErrors=0`.
- هذا دليل على أن فاحص النسخة الأولى لم يصنف بوابة التفويض كمانع مالك، وليس دليلًا على وجود ارتباط. تم تعديل الفاحص ليصنف redirect إلى `/login` بعد Auth ناجح كـ `owner_blocked_missing_linked_teacher_account` مع لقطتي 390/1440 وصفر كتابة، وسيُعاد تشغيله.
- تعثر التقاط #28 في التشغيل نفسه لأن خطوة WIRD-22 السابقة فشلت، فتم تخطي الالتقاط وفشل رفع أرتيفاكت غير موجود. أضيفت `always()` وربط الرفع بنتيجة خطوة الالتقاط حتى لا يُخلط التخطي بفشل المنتج.
- فحص post-#373 أثبت أن حساب المعلم التجريبي يستطيع المصادقة وفتح مسارات المعلم، لكنه لا يثبت وحده ارتباط ملف التوافر/العضوية.
- الفحص المستقل `teacher-availability-live-readonly.mjs` أُضيف إلى هذه الدفعة ليحسم حالة الربط دون أي كتابة. النتيجة النهائية تُضاف بعد تشغيله على SHA الإنتاج المطابق.
- لا يتم طباعة البريد أو كلمة المرور أو أي قيمة سرية، ولا تعديل جدول `teacher_availability`.

## مقارنة نُسك 390 قبل أي دمج بصري
- تشغيل 51649490949 سجل `comparisonCount=4` للأدوار الطالب/المعلم والثيمين الفاتح/الداكن.
- مصدر نُسك هو أصول App Store وGoogle Play الرسمية؛ ليست raw in-app captures مماثلة لشاشات Wird الداخلية، ولا توجد لوحة Admin مكافئة.
- المقارنة اتجاهية للهوية والتباين والتسلسل البصري فقط؛ لا Pixel parity ولا توقيع مالك. `parityStatus=not_signed_off`.
- لا يوجد تغيير بصري في هذا PR، ولا يبدأ أي دمج بصري قبل استلام مرجع داخلي خام/موافقة المالك.

## خريطة الـ29 بالأسماء — الحالة الحالية
| # | البند | الحالة | الحد الفاصل للدليل |
|---:|---|---|---|
| 01 | شريط التطبيق وترتيب عناصره | مثبت | مصفوفة الأدوار وعقد الشِل. |
| 02 | حركة الشخصية/طبقات الأصول | محجوب | الأصول Raster مسطحة ولا توجد طبقات مستقلة معتمدة. |
| 03 | الإشعارات والـpopover | مثبت | العقد والقياسات مع بقاء شريط التنقل. |
| 04 | اختيار اللغة واتجاه RTL/LTR | مثبت | عقود ولقطات الأدوار. |
| 05 | تنسيق الأرقام والتواريخ | مثبت | مسارات التوطين المغطاة. |
| 06 | كثافة الكروت والمحاذاة | جزئي | لا توجد شاشة نُسك داخلية خام مماثلة. |
| 07 | ألوان/خطوط/tokens | جزئي | لا مصدر tokens خام معتمد من نُسك. |
| 08 | Drawer الأدوار الثلاثة | مثبت | فتح الدرج من صورة الحساب على الإنتاج. |
| 09 | الانتقال من الهوية إلى الملف الحقيقي | مثبت | مسار الملف دون صفحة وسيطة مكررة. |
| 10 | إعدادات الدرج والثيم والتذكير | جزئي | 24 حالة عرض/استعادة؛ التذكير والحفظ لم يُفعّلا. |
| 11 | صورة الحساب والمنتقي/الحفظ | جزئي | 6 فتح/إلغاء فقط؛ لا رفع أو حفظ. |
| 12 | الملف الأكاديمي والحضور والاجتماعي | مثبت | مسارات الملف الحية. |
| 13 | هوم الطالب والورد اليومي | مثبت | لقطات الإنتاج. |
| 14 | حالات ومسارات التعلم | جزئي | routes حية؛ حالات loading/empty/error الكاملة غير مثبتة. |
| 15 | محادثة الطالب/المعلم | مثبت | المسار وحقل الإدخال؛ لا يشمل صلاحية إرسال الأدمن. |
| 16 | مزامنة موضع المصحف بين حسابين | محجوب | `LIVE_DEMO_MUSHAF_SESSION_ID` غير متاح. |
| 17 | حالة انتظار المعلم | جزئي | لا حصة حقيقية معيّنة ظاهرة؛ خطوة live waiting متخطاة. |
| 18 | شارة/عدد طلبات التأجيل | جزئي | لا سجل غير صفري مصرح به؛ معرف التأجيل وwrite opt-in غير متاحين. |
| 19 | تقويم المعلم إلى الحصة وفتح المصحف | مثبت | تفاعل حي على الحصة نفسها دون كتابة. |
| 20 | سياق الحصة للطالب والمعلم | مثبت | قراءة سياق الحصة؛ لا ادعاء اكتمال دورة التقييم. |
| 21 | Bottom Sheets للأدوار الثلاثة | مثبت | 390/1440، سكرول داخلي وشريط تنقل ظاهر. |
| 22 | محرر توافر المعلم | جزئي | حساب المعلم والعضوية والصف مثبتة بقراءات GET مستقلة؛ التطبيق يفشل قبل GET التوافر، والإصلاح يحتاج إعادة إثبات حي. |
| 23 | مركز عمليات الأدمن | مثبت | بطاقات ومسارات الأدمن. |
| 24 | Drawer الأدمن ووجهات التشغيل | مثبت | لقطات الإنتاج. |
| 25 | صلاحية إرسال رسائل الأدمن | محجوب | لا عقد صلاحيات معتمد للإرسال. |
| 26 | هوية الحصة نفسها عبر التقويم/التفاصيل/المصحف | مثبت | session identity وفتح المصحف على نفس الحصة. |
| 27 | Bottom Sheet الإضافة والتنقل | مثبت | مسارات الإضافة والتنقل والتمرير. |
| 28 | حالات الشخصية loading/empty/error | جزئي | 36 لقطة fault-injected؛ لا حالات backend طبيعية لكل دور. |
| 29 | إمكانية الوصول/axe | مثبت | axe ولقطات الثيمات/الأدوار ضمن النطاق المثبت. |

**الحصيلة:** 17 مثبتة (#01، #03، #04، #05، #08، #09، #12، #13، #15، #19، #20، #21، #23، #24، #26، #27، #29)؛ 9 جزئية (#06، #07، #10، #11، #14، #17، #18، #22، #28)؛ 3 محجوبة (#02، #16، #25).

## ما لم يتم / ما لم يُفحص
- لم يُجر أي upload أو حفظ صورة أو تفعيل reminder أو حفظ تفضيل.
- لم تُنشأ/تُعدّل حصة أو جلسة أو طلب تأجيل، ولم تُكتب attendance/evaluation/homework.
- لم تُنفذ مزامنة المصحف بين حسابين.
- لم يُفعّل أي production write opt-in ولم تُقرأ قيم أسرار.
- WIRD-22 read-only linkage: run `51659422447` / artifact `17798531375` أثبت GET 200 للـ`profiles` (صف واحد و`full_name` موجود)، و`academy_memberships` (عضوية واحدة نشطة بدور `teacher`)، و`teachers` (صف واحد مرتبط)، كما أثبت وجود جلسة Supabase في localStorage ومطابقة المستخدم؛ `writeCount=0` و`pageErrors=0`. فشل نفس التشغيل فقط لأن الفاحص نفذ full-page reload إلى `/teacher` فعاد `/login` رغم اكتمال الربط. تم تعديل الفاحص لاستخدام SPA navigation وroute-remount بدل reload؛ نتيجة المحرر الحي 390/1440 ما زالت تنتظر الأرتيفاكت الجديد.
- لم يُعتمد أي تغيير بصري أو parity مع نُسك.
- #200 لم يُلمس.


## WIRD-22 exact-head follow-up — 2026-12-25
- Candidate preview run `51682476761`, step 19, failed on `085db6094e83caf67fd6558ef8823118b87dc3ec`: auth, membership and teacher row GETs succeeded; `teacher-profile-read` failed before any `teacher_availability` request; zero writes and zero page errors.
- The candidate application projected `teachers.id,timezone`, while the independent linkage probe selected only `teachers.id`. The app now resolves identity using `id` only and reads timezone from the academy row with `Africa/Cairo` fallback. This avoids making identity resolution depend on the optional teacher timezone column.
- #22 remains PARTIAL until the exact-head CI preview proves an authenticated availability GET, local-only draft, route-remount baseline, and zero write requests.
