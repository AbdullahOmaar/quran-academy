# إقفال دليل خريطة UI/UX ذات الـ29 بندًا — آخر تحديث 2026-12-25

## الحكم

أُعيد تدقيق البنود الـ29 مقابل أدلة ما بعد #384. هذا هو التصنيف الصفّي المحافظ: لا تُرقّى أي حالة من دون دليل يحقق معيارها، وتُسجّل فجوة التجميع في ملحق المصالحة أدناه.

- **20 مثبتة**
- **7 جزئية**
- **2 محجوبة**

هذا سجل مُعاد بناؤه من الأدلة الحالية، وليس ادعاءً باسترجاع توزيع أرقام الحالات من محادثة سابقة؛ ملف الخطة السابق كان يحتوي على 29 checkbox غير معلّمة، ولم يكن يحفظ ربط الأرقام بتقسيم 15/11/3.

## خط الأساس ومصادر الإثبات

- المستودع: `AbdullahOmaar/quran-academy`
- `main`: `1da09015a559cecd4eb1f17ef7ce53eef58793aa`
- النشر الحي: `https://wirdacademy.pages.dev`
- الباندل الحي: `/assets/index-t87lujj5.js`، HTTP 200؛ SHA-256 `4934f7ce8a0328c98a0225be198cb73b32ea7e0f1cddd93fd03526b1e469ccf1`.
- Deploy run `51842237055`: SUCCESS; TypeScript build `51842237118`: SUCCESS; live-filled-demo `51842261146`: SUCCESS; post-deploy live QA `51842693671`: SUCCESS (with owner-controlled lifecycle and quick-access steps SKIPPED).
- Natural learning-state artifact `17871520509`; authenticated role/Mushaf artifact `17871053655`; WIRD-28 matrix `17871390357`; WIRD-22 `17869968118`; Nusuk comparison/diagnostics `17870469484` / `17871581122`.

### تصنيف الدليل

- **قريت:** مراجعة الكود/العقد/المصدر، دون ادعاء تشغيله.
- **اختبرت:** اختبار عقد أو اختبار آلي نجح على الرأس المذكور.
- **شفت حي:** لقطة أو قياس من `https://wirdacademy.pages.dev` على الرأس المنشور نفسه.
- `SKIPPED` و`OWNER_BLOCKED` و`NOT_RUN` ليست نجاحًا.

## سجل البنود

| # | الحالة | الدليل والتصنيف | ما يثبت وما لا يثبته |
|---:|---|---|---|
| 01 | **مثبت** | شفت حي: `live-role-screen-matrix`، أدوار الطالب والمعلم والأدمن، 390 و1440؛ واختبار عقد AppBar في G9. | ترتيب صورة الحساب/الجرس/اللغة ظاهر، ولا يظهر التاريخ/الوقت في الشريط. |
| 02 | **مثبت** | اختبرت/شفت حي: PR #384، المكوّن `WirdMascotLayered.tsx`، artifact `17876183339` على SHA `6b7f7ecb24c18074ff569a1f05c7e3ebb425e5b2`. | مصدر الرسم المعتمد المسطح قُسّم إلى 8 أقنعة SVG شفافة؛ الجسم ثابت و7 أجزاء تتحرك مستقلًا، مع إثبات حركة الغلاف والذراعين والوشاح والصفحات ورمش العين، وإيقاف الحركة مع `prefers-reduced-motion`. لا توجد رسمة بديلة أو مربع خلفية مستقل. |
| 03 | **مثبت** | اختبرت: `wird-102-notification-popover-390.mjs`؛ شفت حي: قياسات الإشعارات للأدوار الثلاثة في `live-filled-demo-390/summary.json`. | الـpopover داخل حدود 390px والـbottom nav يظل ظاهرًا؛ حالة الفراغ موجودة في المكوّن وعقده. |
| 04 | **مثبت** | اختبرت: G9 shell contract وWIRD-102 عبر العربية/الإنجليزية؛ شفت حي: مصفوفة الأدوار والثيمات. | اختيار لغة صريح ومحدد، وليس تبديلًا فوريًا بزر واحد. |
| 05 | **مثبت** | اختبرت: عقود التنسيق/اللغة والتواريخ؛ شفت حي: 390 و1440، عربي/إنجليزي في مصفوفة الدور واللغة. | يدعم اتجاه الواجهة والأرقام/التواريخ المحلية في المسارات التي تغطيها الاختبارات. |
| 06 | **جزئي** | شفت حي: صور الهوم وكروت الأدوار وقياسات `nusuk-theme-matrix` عند 390/1440. | المحاذاة والقياسات الحالية مرصودة، لكن لا توجد لقطة داخلية خام موثوقة من نُسك تصلح لحسم كثافة الكروت مقابل المرجع. |
| 07 | **جزئي** | قريت: `docs/NUSUK-RESOURCES.md` وجدول الألوان/القياسات. شفت حي: 4 مقارنات من أصول المتجر الرسمية. | جدول القيم موجود، لكن صور المتجر ترويجية وليست شاشات تطبيق خامًا؛ لا توقيع مطابقة للخطوط/الألوان من المصدر الداخلي. |
| 08 | **مثبت** | شفت حي: لقطات Drawer للطالب والمعلم والأدمن عند 390 و1440؛ اختبرت: G9 drawer contract. | القائمة مغلقة افتراضيًا، وتظهر كاملة في اللقطات، مع وجهات الدور. |
| 09 | **مثبت** | اختبرت: G9 direct-profile contract؛ شفت حي: لقطات Drawer والملف الأكاديمي. | بطاقة الهوية تفتح الملف الحقيقي، وبطاقة الملخص المكررة غير موجودة. |
| 10 | **مثبت** | شفت حي: `drawer-student/teacher/admin-mobile-390.png`؛ اختبرت: عقد G9 للشِل. | مفتاح الوضع الداكن والتذكيرات يعرضان حالتهما داخل مجموعة تفضيلات واضحة. |
| 11 | **جزئي** | شفت حي: Drawer/avatar وفتح/إلغاء منتقي الملفات في أدلة #373/#374. | لا يوجد دليل على اختيار ملف فعلي ثم رفعه وحفظه وإعادة تحميل الصورة؛ الإلغاء وحده لا يثبت دورة الرفع والحفظ. |
| 12 | **مثبت** | شفت حي: `admin-member-profile-social-mobile-390.png` ولقطات الملف؛ اختبرت: عقد الملف الاجتماعي في `bottom-sheet-contract.test.mjs`. | تبويبات السجل الأكاديمي/الحضور/الاجتماعي، والمنشورات والفيديو وقائمة الفيديوهات ظاهرة. |
| 13 | **مثبت** | شفت حي: `student-mobile-390-00.png` ولقطات 1440. | تسلسل هوم الطالب وبطاقة الورد اليومي موجودان في الإنتاج. |
| 14 | **جزئي** | شفت حي: artifact `17871520509`؛ ستة أدوار/مقاسات، loading وempty طبيعيان ظهرا في مسارات التعلم، وerror=`not_observed`. | التغطية الطبيعية تحسنت، لكن لا يوجد خطأ backend طبيعي مرصود؛ اكتمال loading/empty/error غير مثبت. |
| 15 | **مثبت** | شفت حي: `student-chat-fixed-composer-mobile-390.png` ولقطة المعلم، مع نسخ 1440 في مصفوفة الدور. | محادثة الطالب/المعلم ومساحة الرسائل وحقل الإدخال الثابت مثبتة؛ لا يشمل ذلك صلاحية إرسال الأدمن. |
| 16 | **محجوب** | شفت حي: فتح المصحف للقراءة فقط عند 390؛ نتيجة QA: `owner_blocked_missing_mushaf_session_id`. | الفتح والرسم وظهور التنقل مثبتة، لكن مزامنة نفس الكلمة بين جلستين مستقلة، والزوم/التنقل الكامل/الإغلاق ضمن سيناريو حي لم تثبت؛ معرف جلسة المصحف المعتمد غير متاح. لم تُنشأ جلسة. |
| 17 | **جزئي** | اختبرت/شفت fixture: `docs/evidence/wird-17-teacher-waiting-dark-2026-12-23/` يحوي 4 لقطات dark AR/EN عند 390/1440، وملخص contrast/geometry/no-join-link. شفت حي: تقويم المعلم المصادق لا يعرض جلسة انتظار حقيقية. | الحالة البصرية مثبتة بfixture محلي غير مستمر، لكن لا توجد جلسة إنتاج حقيقية معيّنة للمعلم؛ لا نخلط fixture مع جلسة حقيقية. |
| 18 | **جزئي** | شفت حي: هوم المعلم وصفحة طلبات التأجيل؛ نتيجة الصفحة تُظهر قائمة فارغة. | لا توجد حالة حية بطلب تأجيل غير صفري لإثبات الشارة الرقمية، ولا إثبات مكتمل لإزالة تكرار كل الإحصائيات. |
| 19 | **مثبت** | شفت حي: `teacher-mobile-390-04.png`. | نص مسارات التعلم موجّه للمستخدم، ومدخل المصحف/اختيار الحصة ظاهر؛ عدم وجود جلسة متاحة للمزامنة لا يُحوّل هذا إلى ادعاء مزامنة. |
| 20 | **مثبت** | شفت حي: `live-filled-demo-390/summary.json` للطالب والمعلم، مع قراءة فقط. | نفس عنوان/سياق الحصة مرتبط بين الطالب والمعلم؛ لا تُنسب لهذه النتيجة دورة حضور/تقييم/واجب مكتملة. |
| 21 | **مثبت** | شفت حي: `role-bottom-sheet-matrix/summary.json`؛ اختبرت: `bottom-sheet-contract.test.mjs`. | 16 لقطة موثقة عند 390/1440، التنقل السفلي ظاهر على الهاتف، والتمرير داخلي؛ النماذج المزدحمة فقط تبقى صفحات مستقلة. |
| 22 | **مثبت** | شفت حي: artifact `17865645564` على SHA #380؛ حساب معلم مرتبط ومصرح، وGET `teacher_availability` أعاد HTTP 200 أربع مرات، مع مسودة محلية ثم route-remount أعاد baseline نفسه عند 390/1440، و`writeCount=0`. | يثبت الوصول والقراءة وسلوك المسودة دون حفظ؛ لا يثبت وجود صفوف توافر محفوظة غير صفرية، ولم يُكتب أي سجل. |
| 23 | **مثبت** | شفت حي: `admin-mobile-390-00.png` و`live-filled-demo-390/summary.json`. | هوم الأدمن يعرض مركز التشغيل وست بطاقات تشغيلية، مع مدخل واضح للمركز. |
| 24 | **مثبت** | شفت حي: `drawer-admin-mobile-390.png` و1440؛ اختبرت: G9. | Drawer الأدمن يعرض وجهات الاستخدام دون تفاصيل إصدار/تشخيص داخلية. |
| 25 | **محجوب** | قريت: عقد الشات في خطة التنفيذ و`AdminChatPreviewMessages`. | الإرسال الموثق الحالي طالب↔معلم؛ معاينة الأدمن ليست صلاحية إرسال. لا تعديل API/RLS أو توسيع صلاحيات دون قرار مالك. |
| 26 | **مثبت** | شفت حي: run `51301879993` و`docs/evidence/2026-12-23/session-identity-390.png`؛ لكل دور `calendarSessionId === lessonDetailSessionId === mushafSessionId` لنفس الحصة الحقيقية، مع فتح المصحف بتفاعل فعلي و`productionWrites=0`. | يثبت اتصال التقويم بتفاصيل نفس الجلسة والمصحف للأدوار الثلاثة؛ لا يثبت مزامنة كلمة المصحف بين حسابين مستقلين، التي تبقى #16 محجوبة. |
| 27 | **مثبت** | شفت حي: `role-bottom-sheet-matrix`، شيت إضافة طالب/معلم عند 390 و1440. | هندسة الشيت والتمرير الداخلي وبقاء nav ظاهرة مثبتة. |
| 28 | **جزئي** | شفت حي سابق: artifact `17876183339` على merge SHA #384، 48 لقطة authenticated role/state، 390/1440، light/dark؛ 8 طبقات/7 حركات ورمش/reduced-motion. اختبرت في PR #422: empty pose visibility contract in light/dark CSS. | عولجت قابلية ظهور الشخصية الفارغة في المصدر واختبارها؛ ما زالت مصفوفة backend الطبيعية غير مكتملة، وخطأ backend الطبيعي غير مرصود. الاختبار العقدي لا يثبت ظهورًا حيًا ولا يرقّي البند. |
| 29 | **مثبت** | اختبرت: `accessibility-axe-390/summary.json`، ست حالات دور/Drawer بلا violations أو small text؛ شفت حي: مصفوفة الثيم 390/1440. | اجتاز تدقيق axe على معاينة 390 للحالات الست، مع لقطات الإنتاج للثيمات والمقاسات؛ لا يُدّعى تشغيل axe حي عند 1440. |

## ملحق تنفيذ WIRD-28 — PR #422 (2026-12-27)

- إصلاح CSS داخلي لحالة الفراغ: عزل الماسكوت عن blending المحيط، وإلغاء multiply على طبقات الرسم في empty pose، وفرض visibility/opacity/display صراحة عبر الثيمين. المصدر الفني المعتمد لم يتغير، واللاندنج العام لم يُمس.
- أضيف عقد اختبار للمكوّن يمنع إخفاء الشخصية أو خلط ألوانها في empty state، مع استمرار reduced-motion.
- هذا تقدم تنفيذي واختبار مصدر فقط؛ لا يثبت backend natural empty/error ولا لقطات حية بعد النشر. #28 و#14 يظلان PARTIAL، والحصيلة تظل 20/7/2.

## البنود الجزئية المتبقية وأسباب عدم الإقفال

1. **06 — كثافة الكروت:** لا توجد شاشة نُسك داخلية خام ومماثلة؛ صور المتجر الرسمية ترويجية فقط.
2. **07 — tokens:** جدول القيم موجود، لكن لا يوجد مصدر داخلي خام يؤكد الخطوط/الألوان/المقاسات ولا توقيع اعتماد.
3. **11 — صورة الحساب:** فتح/إلغاء منتقي الملفات لا يثبت اختيار صورة ورفعها وحفظها ثم ظهورها بعد إعادة التحميل؛ لا ملف اختبار أو وجهة رفع غير إنتاجية معتمدة.
4. **14 — التعلم:** loading وempty طبيعيان مرصودان؛ natural backend error لم يُرصد، فلا تكتمل المصفوفة.
5. **17 — انتظار المعلم:** لقطات dark AR/EN عند 390/1440 موجودة من deterministic local fixture؛ تظل الجزئية فقط لأن جلسة الإنتاج الحقيقية المعيّنة غير متاحة. لم تُنشأ جلسة أو رابط.
6. **18 — إحصائيات/تأجيل المعلم:** لا يوجد postponement session ID أو write opt-in معتمد؛ لا سجل غير صفري مصرح به.
7. **28 — حالات الشخصية:** مصفوفة 48 لقطة من كود الإنتاج الحي تثبت hero/loading/empty/error و7 حركات مستقلة، لكن loading/empty/error في هذه المصفوفة controlled client-side read-only states؛ natural backend error/empty لا يزال غير مثبت.

## المحجوب وسبب الحجب

- **02:** كان محجوبًا قبل #384 بسبب تسطيح المصدر؛ PR #384 أنشأ أقنعة شفافة من بكسلات المصدر المعتمد وأثبت الحركة الحية، لذلك أصبح مثبتًا. لا يعني ذلك أن ملفات المصدر الأصلية نفسها أصبحت متعددة الطبقات.
- **16:** غياب `LIVE_DEMO_MUSHAF_SESSION_ID` يمنع اختبار مزامنة كلمتين/جلستين حيًا. الفتح للقراءة فقط لا يثبت المزامنة.
- **25:** صلاحية إرسال الأدمن غير موجودة في العقد الحالي؛ قرار الصلاحيات وRLS للمالك.

## حدود التشغيل وما لم يُنفذ

في post-deploy run `51222370133`:

- نجح التحقق من SHA الحي والباندل والهوم والـLogin والباقات.
- نجحت مصفوفة الأدوار الموثقة: 70 مسارًا، 3 أدوار، 390 و1440، دون runtime errors.
- نجحت 16 لقطة Bottom Sheet موثقة.
- نجح اختبار نهاية السكرول للأدوار الثلاثة؛ الخلوص المقاس: الطالب 44.75px، المعلم 49.44px، الأدمن 15.63px. لم تُسجل طلبات كتابة بيانات.
- نجحت مقارنة نُسك الاتجاهية بأربع صور فقط: student/teacher × light/dark عند 390px.
- خطوات إنشاء/إعادة استخدام حصة حقيقية، وتقييم الحصة، ومزامنة المصحف بين حسابين كانت `SKIPPED/OWNER_BLOCKED` وفق نطاق UI/UX وأوامر المالك. لا تُحسب نجاحًا.
- تعديل أسعار الأدمن لم يُحفظ؛ معاينة التغيير أُغلقت دون حفظ، و`writeRequests=[]`.
- لم تُنشأ جلسات ديمو، ولم تُكتب بيانات إنتاج، ولم تُغيّر الأسعار أو إعدادات Supabase.

## حكم نُسك

`parityStatus: not_signed_off`.

أصول المقارنة الأربعة من Apple App Store وGoogle Play؛ هي صور متجر/مواد ترويجية وليست لقطات خامًا لشاشات نُسك عند 390px. لا يوجد admin comparison، ولا مقارنة داخلية خام عند 1440px. المقارنة اتجاهية فقط وتحتاج مراجعة بوس واعتماد المالك.


## ملحق أدلة 2026-12-24 — دون تغيير الحصيلة

- الخريطة التفصيلية الأصلية أعلاه محفوظة كما هي؛ هذا الملحق يضيف الوقائع الجديدة فقط.
- الحصيلة: **18 مثبتة / 8 جزئية / 3 محجوبة**؛ لا ترقية ولا إعادة تصنيف للحصيلة.
- #14: ثلاث لقطات إنتاجية مصادق عليها 390×844 لمسارات الطالب/المعلم/الأدمن أُرشفت مع JSON وprovenance وSHA256SUMS تحت `docs/evidence/wird-14-17-nusuk-390-closeout-2026-12-24/`. ثبتت المسارات الحية ورسائل الفراغ الحالية وبقاء التنقل السفلي، لكن loading غير ظاهر ولم تُلتقط error على الإنتاج؛ يظل PARTIAL.
- #17: تقويم المعلم المصادق عليه أظهر 50 صفًا في المصدر (5 ديمو)، لكن صفر صفوف مرئية، صفر جلسات حقيقية مرئية وصفر جلسات ديمو مرئية. لا يمكن الوصول إلى تفاصيل انتظار الرابط دون جلسة حقيقية معيّنة. لقطة التقويم ونتيجة BLOCKED-OWNER محفوظتان؛ لم تُنشأ جلسة أو رابط اجتماع؛ يظل PARTIAL.
- #28: PARTIAL كما هو، في انتظار قبول المالك لأدلة #366.
- مقارنة نُسك: الهوم الداخلي/التعلم/الملف/الشات لها لقطات وِرد الحية عند 390. مرجع نُسك المتاح من case study مضغوط أو صور متجر ترويجية، وليس raw internal 390px مماثلًا؛ تصنيف كل مقارنة **محجوب**، وparityStatus يظل `not_signed_off`.
- Production writes/deletes: 0/0. PR #200 لم يُلمس.


## ملحق دفعة #372 — 2026-12-24 (دون تغيير التصنيف)

- الرأس الذي فُحص في PR #372: `1603b4c2635c03ae53bfc7eec2a6760392ba5088`، والأساس الحي: `cca5b4ee8aa84454a085e05c8714e7e3d60b5a87`.
- WIRD-28: نجحت مصفوفة 36 لقطة فعلية من كود الإنتاج عند 390×844 و1440×900 (3 أدوار × ثيمين × 3 حالات × مقاسين). الأرتيفاكت [17784403578](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51628191809/artifacts/17784403578) يحوي PNG/JSON لكل حالة وSHA256SUMS وprovenance؛ ملخصه `status=passed`, `productionWrites=0`, `productionDeletes=0`.
- **لا ترقية #28:** حالات التحميل/الخطأ استخدمت تعليق/حقنًا عميلًا لطلبات GET/RPC مسموح بها للقراءة فقط، وليست حالات backend طبيعية؛ الدليل أقوى بصريًا ويغطي 1440، لكنه لا يثبت مصدر الحالة الطبيعي أو قبول المالك. يظل #28 PARTIAL.
- Bottom Sheets: نجح فحص الأدوار الثلاثة عند 390 و1440، بما في ذلك بقاء شريط التنقل السفلي ظاهرًا على الهاتف والتمرير الداخلي؛ دليل ضمن [17786930028](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51628191809/artifacts/17786930028).
- الباقات العامة: نجح تحميل الباقات الثلاث من `public_academy_plans` ولقطات 390/1440؛ الأسعار ما زالت من بيانات الأدمن وليست أرقامًا ثابتة في واجهة المستخدم. تعديل/حفظ أسعار الأدمن لم يُنفّذ لأن نطاق الدفعة للقراءة فقط وقرار الماليات للمالك؛ لا تغيير للأسعار أو الاشتراكات. لا تُحسب تجربة cache fallback؛ كانت `SKIPPED` بنطاق القراءة الواحدة.
- نُسك: أصول المتجر الرسمية والمقارنة الاتجاهية نجحت، لكن المصدر يظل صور متجر ترويجية لا raw in-app captures. `parityStatus=not_signed_off`، و#06/#07 يظلان PARTIAL.
- #14: نجح تدقيق مسارات التعلم المصادق عليه عند 390/1440، لكن مصفوفة حالات loading/empty/error المرفقة ما زالت `local-preview-fixture`؛ لا ترقية.
- #17: لقطات quick-access الخاصة به لم تُشغّل في هذا PR بسبب نطاق UI/UX-only، والجلسة الحقيقية المعيّنة ما زالت غير متاحة؛ يظل PARTIAL / owner-blocked.
- ملخص live-production-qa في run [51628191809](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51628191809): `passed_predeploy_with_external_dependencies`, scope `owner_ui_ux_only`; Bottom Sheets وpublic plans وroute audit نجحت. دورة الحصة/التقييم/الواجب ومزامنة المصحف وتأجيل الحصة لم تُشغّل بأمر القراءة فقط ومعرّفات المالك الغائبة.
- لا تغييرات إنتاجية أو حسابات أو جلسات. الخريطة تبقى **18 مثبتة / 8 جزئية / 3 محجوبة**؛ #14/#17/#28 لم تُرقَّ، ونُسك لم يُوقّع.


## Post-#379 readback — 2026-12-25

- Exact merge SHA: `8b9bfdd054c272bb3e486fbe48c28bcd4c94288a`; merge tree matches the all-green PR head tree `77d65d37f18fe27715c0ebcf82aac6b2f937f477`.
- Post-merge deploy `51821506832`, build `51821506808`, live-filled-demo `51821530521`, and post-deploy role QA `51821928888` all completed SUCCESS on the exact merge SHA.
- Artifact `17862178448` proves exact deployed SHA/bundle `/assets/index-OdVIUiqZ.js` HTTP 200, home/login screenshots at 390/1440, package cards 40/55/70 USD, and the role Bottom Sheet matrix. Artifact `17862890615` contains authenticated role captures and a no-save admin plan preview (`writeRequests=[]`).
- Deployment ordering review found no actual acceptance gap: PR exact-head checks were green before merge and merge tree equals PR tree; deploy completed before live-filled-demo, and post-deploy QA followed live-filled-demo while pinning the exact deployed SHA/bundle. Main push build completed 12 seconds after post-deploy QA, but the same tree had already passed the required PR build and was rebuilt/verified by the post-deploy workflow. No slower extra deploy gate is warranted.
- WIRD-14 fresh route audit passed six authenticated role/viewport captures, zero writes/deletes and zero runtime errors, but did not show a natural loading state or error state for every role; keep PARTIAL.
- WIRD-22 dedicated post-deploy capture was SKIPPED in #379 because the branch was not included in merged-batch routing. Treat current WIRD-22 revalidation as PARTIAL pending a fresh exact-SHA read-only proof; the #376 proof remains historical on its own deployed SHA.
- WIRD-28 dedicated post-deploy matrix was SKIPPED; prior 36-state evidence uses client-side read-only fault injection for empty/error and is not natural backend-state proof. Keep PARTIAL.
- WIRD-17 remains PARTIAL/BLOCKED-OWNER because no legitimate assigned student/teacher session is visible. No session was created.
- P-3A-12 artifact `17862506626` is BLOCKED-OWNER (missing production-write opt-in and designated postponement session ID); no write was attempted.
- Screenshot SHA256 manifest, exact run IDs, #377 closeout, and #376/#378 historical failure diagnoses are recorded in `docs/evidence/post-379-readback-2026-12-25.md`.
- Historical map total remains 19 proven / 7 partial / 3 blocked as of #377; this #379 run makes no new map promotion. Current WIRD-22 workstream revalidation is PARTIAL because the dedicated capture did not run. Nusuk remains `not_signed_off`; #200 untouched.


## Post-#380 exact merge evidence — 2026-12-25

- Exact merge/deploy SHA: `8c081c6a5f5fef0231ea14f59a982351cfea5107`.
- Post-deploy run `51828579440`, deploy `51828129695`, live-filled-demo `51828152465`, and TypeScript build `51828129581`: all completed SUCCESS on the exact merge SHA.
- #22: **PROVEN** after artifact `17865645564` proved authenticated linked teacher identity, four natural `teacher_availability` GET HTTP 200 reads, local-only draft/remount baseline at 390/1440, and zero writes/errors. Baseline availability row count was zero; no persisted availability was created.
- #14: **PARTIAL** — six authenticated learning route captures, natural empty messages, no runtime errors/writes; natural loading/error not established.
- #28: **PARTIAL** — 36 live-code captures at 390/1440, but empty/error are client-side injected responses and are not natural backend evidence.
- #17: **PARTIAL / BLOCKED-OWNER** (no real assigned student/teacher session); #18/P-3A-12: **PARTIAL / BLOCKED-OWNER** (no designated postponement session/write authorization). #02/#16/#25 remain BLOCKED.
- Only #22 changed classification. Total: **20 proven / 6 partial / 3 blocked**. Nusuk remains `not_signed_off`.
- See `docs/evidence/post-380-readback-2026-12-25.md` for full release and artifact manifest.

## Post-#381 exact merge evidence — 2026-12-25

- Exact merge/deploy SHA: `0f2a4d9ebcffd1872ad575f6f7381ffe99f933c5`; Cloudflare production deployment `a16563f5-a3f8-4cde-932c-69955358ef9e` reports the same source SHA and `deploy: success`.
- PR #381 exact-head validate, build ×2, GitGuardian and live-production-qa all completed SUCCESS. Main post-merge build `51836349597` completed SUCCESS (46/46 steps).
- Live PR QA run `51834047838`: home/login, admin-managed 40/55/70 USD plans at 390/1440, and role Bottom Sheets at 390/1440 all SUCCESS.
- Natural audit artifact `17868145249`: authenticated student/teacher/admin × 390/1440, 12 PNGs, natural loading/empty observed, error `not_observed`, zero production writes/deletes, blocked mutations, request failures, runtime errors and raw backend leaks. It pinned exact pre-merge production SHA `8c081c6a5f5fef0231ea14f59a982351cfea5107`; #381 was audit/workflow/docs-only, so the deployed frontend bundle remains `index-OdVIUiqZ.js`.
- No classification changed: **20 proven / 6 partial / 3 blocked**. WIRD-14 and WIRD-28 remain PARTIAL because the learning route's own loading/long-page proof and natural backend error / complete mascot matrix were not established. WIRD-22 remains PROVEN. WIRD-17 and WIRD-18/P-3A-12 remain PARTIAL/BLOCKED-OWNER. Nusuk remains `not_signed_off`.
- Full closeout: `docs/evidence/post-381-readback-2026-12-25.md`.

## Post-#382 exact merge evidence — 2026-12-25

- PR #382 merged and deployed at exact SHA `1da09015a559cecd4eb1f17ef7ce53eef58793aa`; deploy `51842237055`, post-merge build `51842237118`, live-filled-demo `51842261146`, and post-deploy live-production QA `51842693671` all SUCCESS. Post-deploy QA completed 48/48 steps; intentionally skipped owner-controlled live session lifecycle steps remain skipped, not successful.
- Exact production bundle: `/assets/index-t87lujj5.js`, HTTP 200. Home and login HTTP 200. Admin-managed plans 40/55/70 USD at 390/1440; Bottom Sheet and role-route audits at 390/1440 passed.
- Natural audit artifact `17871520509`: 6 authenticated captures (student/teacher/admin × 390/1440), 24 PNG captures with JSON/SHA256SUMS, exact merge SHA and bundle pinned. Natural learning-route loading and empty observed; natural error `not_observed`. Zero production writes/deletes, blocked mutations, runtime errors, raw backend leaks or failures.
- Important visual discrepancy: the loading mascot was detected in the learning-route loading state, but the empty mascot was not detected in the settled learning-route screenshots. The source component includes the approved empty mascot, but the live evidence does not prove its visibility in these empty states. WIRD-28 remains PARTIAL.
- WIRD-14 remains PARTIAL: natural loading/empty now observed on the learning route for all three roles and both viewports; natural error not observed, and full state closure is not established.
- WIRD-22 remains PROVEN from #380's exact authenticated post-deploy teacher availability proof. The additional #382 account-linkage probe was skipped and is not used as proof.
- WIRD-17 remains PARTIAL/BLOCKED-OWNER (no real assigned teacher/student session). WIRD-18/P-3A-12 remains PARTIAL/BLOCKED-OWNER (no designated postponement session ID or write authorization). No real class, attendance, evaluation, homework, postponement, or two-account Mushaf writes were performed.
- Map total remains **20 PROVEN / 6 PARTIAL / 3 BLOCKED**. #02/#16/#25 remain BLOCKED. Nusuk remains `not_signed_off`; the official store comparison is directional only and not raw in-app parity evidence.
- Full ledger: `docs/evidence/post-382-readback-2026-12-25.md`.
- No production writes/deletes, migrations, price edits, real sessions, cleanup, landing changes, or PR #200 changes.


## Row-level reconciliation — 2026-12-25 (supersedes stale aggregate)

The post-#381 readback carries an aggregate of 20/6/3, but its item-level notes do not explicitly resolve #11. The #373/#374 evidence explicitly retained #11 as PARTIAL because file-picker cancellation is not upload/save/reload proof, and #378–#382 add no completed avatar-upload proof. This ledger therefore keeps #11 PARTIAL rather than silently upgrading it. The current row-level classification is **19 PROVEN / 7 PARTIAL / 3 BLOCKED**:

- PROVEN: #01, #03, #04, #05, #08, #09, #10, #12, #13, #15, #19, #20, #21, #22, #23, #24, #26, #27, #29.
- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #02, #16, #25.

#22 is proven from #380's exact authenticated teacher-availability evidence; #26 is proven from the connected same-session calendar → lesson detail → Mushaf trace. #14/#28 remain partial after #382 because natural error was not observed and the settled empty mascot was not visible. This correction changes no application behavior or production data.


## ملحق ما بعد PR #384 — 2026-12-26

- PR #384: `cd6dd498f99b0ca8cca38fd21253d6e7d7dc2ac6`، merge/main `6b7f7ecb24c18074ff569a1f05c7e3ebb425e5b2`.
- #02 أصبح **PROVEN**: 8 طبقات مصدرية من أقنعة SVG شفافة مشتقة من الرسم المعتمد، الجسم ثابت و7 أجزاء مستقلة الحركة، مع دليل حي exact-SHA في artifact `17876183339` (48 لقطة، 390/1440، الأدوار الثلاثة، light/dark، hero/loading/empty/error). قياس الحركة والرمش وreduced-motion محفوظ في JSON؛ اللقطة المفردة وحدها لا تُظهر الحركة.
- المصفوفة مصنفة `live-production-code-with-client-side-read-only-fault-injection`; حالات loading/empty/error مُتحكم فيها عبر اعتراض طلبات قراءة فقط. لذلك #14 و#28 يظلان PARTIAL لعدم رصد backend error طبيعي وحالات empty طبيعية كاملة.
- #11 يبقى PARTIAL؛ إلغاء file picker لا يثبت upload/save/reload. لذلك لا يُقبل aggregate 20/6/3 القديم الذي رفع #11 بلا دليل. قبل #384 كان row-level 19/7/3؛ بعد إثبات #02 أصبحت الحصيلة الصحيحة **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- الحالي PROVEN: #01,#02,#03,#04,#05,#08,#09,#10,#12,#13,#15,#19,#20,#21,#22,#23,#24,#26,#27,#29.
- الحالي PARTIAL: #06,#07,#11,#14,#17,#18,#28.
- الحالي BLOCKED: #16,#25.
- landing gate 22:55 محفوظة: App.tsx blob مطابق لنسخة base قبل #384، ولا يوجد ضمن changed files. `parityStatus=not_signed_off`.
- Codex وصل لسقف المراجعة عند `2026-12-25T21:42:52Z`؛ المراجعة البديلة اليدوية بعد الدمج موثقة في `docs/evidence/pr384-alternate-review-2026-12-26.md`، وهي ليست مراجعة بشرية خارجية ولا موافقة مسبقة بأثر رجعي.


## ملحق PR #388 — تدقيق الحالات الطبيعية لـ#14/#28 (2026-12-26)

- فحص ما قبل الدمج على الإنتاج SHA `57b88181d2015a93fb432ad52754f81c71bba72b`، الباندل `/assets/index-BKbtH8mn.js`، run `51881718886`، artifact `17885864927`، digest `24bbd0147e010357c4d61044bcd5a3c24fba9022a657541aaed680411837e6c6`.
- 6 captures مصادق عليها (student/teacher/admin × 390/1440)، و24 لقطة. التصنيف `natural_live_observation_no_response_interception`.
- التحميل والرسائل الفارغة ظهرا طبيعيًا؛ الخطأ الطبيعي لم يظهر (`error=not_observed`) على لوحة الدور أو مسار التعلم.
- شخصية التحميل ظهرت في مسار التعلم في الحالات الست. رسائل الفراغ ظهرت، لكن شخصية الفراغ لم تظهر في مسار التعلم في الحالات الست؛ السبب في `LearningLoopPanel.tsx` هو استخدام فقرات نصية مباشرة في الفروع الفارغة. PR #388 يستبدلها بـ`WirdEmpty` ويضيف شخصية الخطأ مع `role=alert` وإعادة المحاولة.
- writes/deletes = 0/0، blockedMutations = 0، runtimeErrors = 0، rawBackendLeaks = 0، audit failures = 0.
- #14 و#28 يظلان **PARTIAL** حتى ظهور خطأ backend طبيعي؛ لا يُستخدم حقن العميل أو fixture بديلًا عن ذلك.
- الحصيلة لا تتغير: **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. `parityStatus=not_signed_off`.
- لا تغيير للـlanding، ولا إنشاء جلسات أو تعديل بيانات، ولا تغيير أسعار أو schema/RLS/secrets. #200 untouched.


## ملحق ما بعد PR #388 — 2026-12-26

### الحكم المبني على الدليل الحي
- PR #388: merged؛ merge SHA: `25c93b2c5d405fed2c784fd3ba206f4fa8c71ca0`.
- النشر: Cloudflare Pages deployment `82fd970a-91ea-4208-9f29-9850f12d3a17`، ومراحلا build/deploy مكتملتان SUCCESS على SHA الدمج.
- Post-deploy live QA: [run 51893444616](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51893444616) — SUCCESS.
- 390px: الصفحة العامة وAdmin Bottom Sheet ناجحان؛ تطابق الباندل المنشور مع بناء SHA المستهدف ناجح؛ مصفوفة الطالب/المعلم/الأدمن المصادق عليها ناجحة؛ اختبار التأجيل الحي read-only ناجح.
- 1440px: الصفحة العامة الإنجليزية ومصفوفة الطالب/المعلم/الأدمن المصادق عليها ناجحتان.
- Bottom Sheets: فحص الشيتات المشتركة فوق شريط التنقل والتمرير الداخلي، وتدقيق نماذج الطالب/المعلم/الأدمن عند 390 و1440، اكتملت خطواتهما SUCCESS في post-merge build run `51893407976` (الخطوتان 29 و30). نتيجة الوظيفة الكاملة لا تُعلن PASS قبل اكتمال بقية الرحلات.
- المصحف: خطوة فتح Quran.ws ومزامنة الكلمة بين المعلم والطالب كانت SKIPPED بسبب غياب `LIVE_DEMO_MUSHAF_SESSION_ID`؛ خطوة تسجيل عائق المالك نجحت. لا تُحسب المزامنة كنجاح.
- لا كتابة أو حذف في الإنتاج.

### إعادة تصنيف #14 و#28
- **#14 — PARTIAL:** التغطية الحية عند 390px للأدوار الثلاثة اكتملت، وتثبت ظهور مسارات التعلم في الإنتاج. لم يُرصد خطأ backend طبيعي؛ غياب الخطأ الطبيعي يمنع إغلاق مصفوفة الحالات. لا نستخدم fixture أو حقنًا عميلًا بديلًا.
- **#28 — PARTIAL:** أدلة المصفوفة البصرية/العقدية لا تثبت ظهور natural backend error/empty من استجابة حقيقية؛ لا ترقية اعتمادًا على حالات مصطنعة أو client-side read-only fault injection.
- **الحصيلة الصفّية لا تتغير:** 20 مثبتة / 7 جزئية / 2 محجوبة.
- `parityStatus: not_signed_off` — نجاح اختبارات الشيتات لا يساوي اعتماد مطابقة نُسك.

### حدّ العمل التالي ومانع المالك
- **#06 — كثافة الكروت والمحاذاة:** المانع المحدد هو غياب لقطة شاشة خام من داخل تطبيق نُسك، لنفس الدور/الشاشة/الحالة عند عرض 390px. صور المتجر الترويجية لا تصلح مرجع مقارنة متكافئًا. المطلوب: المالك يرفق اللقطة الخام؛ بعدها تُجهز مقارنة جنبًا إلى جنب ومراجعة المالك.
- **#07 — الألوان والخطوط والمسافات:** يحتاج مصدر tokens داخليًا معتمدًا أو قيمًا صريحة يوافق عليها المالك. لا نستنتج قيمًا من صور المتجر.
- فحص Bottom Sheets الحالي مكتمل في النطاق المثبت أعلاه؛ لا يوجد عيب حي محدد يبرر تغييرًا تخمينيًا في سلوك النماذج. تبقى القاعدة: النماذج القصيرة Bottom Sheets من أسفل الشاشة، مع بقاء شريط التنقل ظاهرًا والتمرير داخل الشيت؛ النماذج المزدحمة صفحات مستقلة.
- PR #200 لم يُلمس. لم تُنشأ جلسات أو سجلات إنتاج ولم تُغيّر الأسعار أو الأسرار أو المخطط.



## ملحق ما بعد PR #392 — 2026-12-26 (لا تغيير في التصنيف)

- PR #392 دُمج على الرأس `5ae6b7593167f861c22e1c991f259e67f8e4a663`، وكوميت الدمج/النشر `23d37c9b9c59dc1046eff549d853bb488026f36b`.
- فحوص الرأس نفسه: validate وbuild×2 وGitGuardian وlive-production-qa كلها SUCCESS. بعد الدمج: TypeScript build وCloudflare deploy وlive-filled-demo-390 وpost-deploy live-production-role-mushaf كلها SUCCESS.
- الدليل الحي: `https://wirdacademy.pages.dev`، SHA المنشور مطابق، bundle `/assets/index-CMAM8f74.js` HTTP 200، والهوم/الدخول عند 390 و1440.
- مصفوفة الأدوار المصادقة: student/teacher/admin عند 390×844 و1440×1000، بلا runtime errors. نهاية السكرول عند 390 نجحت للأدوار الثلاثة، وخلوص المحتوى 44.75px/49.25px/15.63px على الترتيب.
- Bottom Sheets: PASS، 18 دليلًا، teacher/admin form surfaces عند 390 و1440؛ التمرير داخلي، وشريط التنقل السفلي ثابت وظاهر على الهاتف. لا نضيف ادعاءً بوجود نموذج طالب ضمن اللقطات الفعلية.
- الباقات الثلاث الحية المدارة من الأدمن: 8/$40 و12/$55 و16/$70 USD؛ المعاينة التفاعلية محلية بلا حفظ، وطلبات الكتابة `[]`.
- التدقيق الطبيعي لـ#14/#28 رصد loading وempty ولم يرصد error؛ productionWrites=0 وproductionDeletes=0 وblockedMutations=[] وruntimeErrors=[] وrawBackendLeaks=[]. لذلك #14 و#28 يظلان PARTIAL.
- #17 يظل PARTIAL/BLOCKED-OWNER لغياب جلسة معلم حقيقية معيّنة؛ #18 يظل PARTIAL/BLOCKED-OWNER لغياب جلسة التأجيل المعتمدة.
- #06 و#11 يظلان PARTIAL مع مانع المالك: لقطة نُسك خام داخل التطبيق عند 390، وبيئة اختبار غير إنتاجية قابلة للكتابة لإثبات رفع الصورة وحفظها وإعادة تحميلها.
- #16 و#25 يظلان BLOCKED؛ مزامنة المصحف بين حسابين وصلاحية إرسال الأدمن لم تُنفذا.
- خطوات الحصة/الحضور/التقييم/الواجب/مزامنة المصحف الحية كانت SKIPPED وفق no-production-write وowner UI/UX-only. لا تُحسب PASS.
- مرجع نُسك في هذه الدفعة صور المتجر الرسمية فقط؛ ليست raw in-app screenshots. `parityStatus=not_signed_off`.
- **الحصيلة الصفّية ثابتة: 20 مثبتة / 7 جزئية / 2 محجوبة.** لا ترقية أو تغيير حالة دون دليل يحقق معيار البند.
- لا كتابات أو حذف أو جلسات أو تغييرات أسعار أو cleanup في الإنتاج. PR #200 لم يُلمس.


## ملحق ما بعد PR #393 — 2026-12-26 (دون تغيير التصنيف)

- PR #393 دُمج بعد خضرة الفحوص الخمسة على الرأس نفسه `e1d7dc8c0c71e830b4150018262c841b619f1a1d`؛ merge/main `934ccd9fa45c667e0379e4bbfc7450d941200272`.
- Cloudflare Pages deployment `183fff23-5607-4e61-9552-85deaacba9cf` نجح بجميع المراحل على SHA الدمج. Post-merge build `51920609993` وlive-filled-demo `51920656724` وpost-deploy live QA `51921080123` كلها SUCCESS.
- الباندل الحي `/assets/index-CMAM8f74.js` HTTP 200، وexpected/deployed SHA متطابقان. الهوم والـLogin 390/1440 ناجحان.
- مصفوفة الأدوار المصادقة: 94 دليل/مسار للطالب والمعلم والأدمن عند 390 و1440، بلا runtime errors. فحص Bottom Sheets: 18 دليلًا؛ شريط التنقل السفلي ظاهر على الهاتف عند y=780، ونهاية الشيت عند y=778، والتمرير داخلي `overflow-y:auto`. على 1440 لا يظهر شريط الهاتف وتظل أسطح النماذج قابلة للتمرير داخليًا.
- الباقات الحية المدارة من الأدمن: 8/$40 و12/$55 و16/$70 USD. محرر الأدمن حمّل القيمة الحالية؛ معاينة المسودة محلية، أغلقت دون حفظ، و`writeRequests=[]`.
- التدقيق الطبيعي #14/#28: ست لقطات مصادقة (3 أدوار × 390/1440)، loading وempty مرصودان، error الطبيعي `not_observed`، وproduction writes/deletes=0/0؛ لذلك لا ترقية.
- WIRD-22: artifact `17901193783` يثبت teacher linkage وقراءات `teacher_availability` HTTP 200 عند 390/1440، وتراجع المسودة المحلية بعد remount، و`writeRequests=[]`. خطوة التحقق الرسمية المنفصلة كانت SKIPPED؛ لا نغيّر التصنيف بسبب ذلك.
- فتح الأدمن جلسة قائمة غير تجريبية ثم فتح المصحف للقراءة فقط نجح؛ لم تحدث كتابة حضور/تقييم/واجب/موضع مصحف/بث. هذا لا يثبت مزامنة كلمة بين حسابي المعلم والطالب؛ #16 يظل BLOCKED-OWNER. لا توجد جلسة حقيقية معيّنة مرئية في تقويمي الطالب والمعلم؛ #17 يظل BLOCKED-OWNER.
- مقارنة نُسك artifact `17901752196` أربع مقارنات اتجاهية من صور المتجر الرسمية فقط؛ ليست raw in-app screenshots. #06 يبقى PARTIAL و`parityStatus=not_signed_off`.
- #11 يبقى PARTIAL / BLOCKED-OWNER حتى توفير بيئة اختبار غير إنتاجية قابلة للكتابة. #18 يبقى PARTIAL / BLOCKED-OWNER؛ #14/#28 يظلان PARTIAL لعدم رصد error طبيعي. #16/#25 يظلان BLOCKED.
- لا تغيير في الحصيلة: **20 مثبتة / 7 جزئية / 2 محجوبة**. لا ترقية لأي بند.
- لا كتابات أو حذف إنتاجية، ولا جلسات أو أسعار أو أسرار أو migrations أو RLS/schema أو cleanup. اللاندنج لم تُلمس؛ حركة الماسكوت داخل التطبيق فقط. PR #200 لم يُلمس.
- التفاصيل والروابط والأرتيفاكتات: `docs/evidence/post-393-readback-2026-12-26.md`.


## ملحق ما بعد PR #394 — 2026-12-26 (دون تغيير التصنيف)

- PR #394 دُمج عند `95b3dff531b8e79f160d9165207bcd30e05197cf`. Cloudflare Pages deployment `ee8c7a02-e230-4673-977d-270507388f55` نجح بمراحل build/deploy على SHA نفسه.
- Post-merge build `51926374605` وdeploy `51926374760` وlive-filled-demo `51926400385` وpost-deploy live-production QA `51926802490` كلها SUCCESS. نتيجة QA التفصيلية `passed_with_external_dependencies`.
- الباندل الحي `/assets/index-CMAM8f74.js` HTTP 200، وexpected/deployed SHA متطابقان؛ الهوم والـLogin عند 390/1440 نجحا على `https://wirdacademy.pages.dev`.
- مصفوفة الأدوار المصادقة: 94 route/viewport captures للطالب والمعلم والأدمن عند 390/1440، بلا runtime errors. تدقيق مسارات التعلم الستة (3 أدوار × مقاسين) نجح بلا production writes/deletes.
- نهاية السكرول عند 390: الطالب 44.75px، المعلم 49.25px، الأدمن 15.63px خلوصًا فوق شريط التنقل الثابت.
- Bottom Sheets: 18 دليلًا، سياق مصادقة للأدوار الثلاثة عند 390/1440، دون runtime errors؛ النماذج المصورة تشمل teacher assessment ونماذج الأدمن. لا ندعي تصوير نموذج طالب مستقل. plan-editor save لم يُستدعَ.
- الباقات الديناميكية قُرئت من مصدر الأدمن عند 390/1440: 8/$40 و12/$55 و16/$70 USD؛ تكرار التحميل وcache fallback نجحا. لا حفظ أو تغيير سعر.
- تدقيق #14/#28 الطبيعي: 6 captures مصادقة و24 visual captures؛ loading وempty مرصودان، error الطبيعي غير مرصود؛ writes/deletes=0/0. لذلك يظلان PARTIAL.
- WIRD-17 quick access سجّل BLOCKED-OWNER: صفوف العرض demo-only ولا توجد جلسة حقيقية معيّنة؛ لم تُنشأ جلسة أو وصلة اجتماع. #16/#18 ظلا محجوبين بسبب معرفات المالك؛ لا مزامنة كلمتين ولا دورة تأجيل.
- مقارنة نُسك أربع صور اتجاهية من أصول المتجر الرسمية للطالب/المعلم light/dark عند 390px، وليست raw in-app screens؛ `parityStatus=not_signed_off`.
- #06 و#11 يظلان PARTIAL مع owner blockers: raw Nusuk 390 screenshot وبيئة اختبار غير إنتاجية قابلة للكتابة. #07/#14/#17/#18/#28 جزئية؛ #16/#25 محجوبان.
- الحصيلة الصفّية لا تتغير: **20 مثبتة / 7 جزئية / 2 محجوبة**. لا ترقية لأي بند.
- Production writes/deletes=0/0؛ لا أسعار أو جلسات أو ملفات شخصية أو بيانات إنتاجية تغيّرت. اللاندنج لم تُلمس، وPR #200 لم يُلمس.
- التفاصيل: `docs/evidence/post-394-readback-2026-12-26.md`.



## ملحق ما بعد PR #399 — 2026-12-26 (دون تغيير التصنيف)

- PR #399 دُمج على `42cd67837a41941d9009cd011f3b0cdb542fdfba`. تشغيل ما بعد الدمج [51958419929](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51958419929)، المحاولة الثانية، انتهى SUCCESS.
- `live-production-readiness/summary.json`: expectedSha=deployedSha=`42cd67837a41941d9009cd011f3b0cdb542fdfba`؛ `/version.json` HTTP 200؛ الباندل `/assets/index-DT1GgEIn.js` HTTP 200؛ التقطت Home وLogin عند 390 و1440.
- مصفوفة الأدوار المصادقة: 94 route/viewport record للطالب والمعلم والأدمن عند 390/1440، SUCCESS، بلا runtime errors. تدقيق مسارات التعلم الستة نجح.
- Bottom Sheets: 18 سجل دليل مصادق للأدوار الثلاثة وسعري 390/1440؛ الشيت فوق شريط التنقل الظاهر والتمرير داخلي. اللقطات تشمل تقييم المعلم ونماذج الأدمن؛ لا ندعي تصوير نموذج طالب مستقل.
- نهاية السكرول عند 390 نجحت للأدوار الثلاثة؛ خلوص المحتوى: الطالب 45.16px، المعلم 48.66px، الأدمن 15.63px.
- الباقات العامة قُرئت من مصدر الأدمن عند 390/1440: 8/$40 و12/$55 و16/$70 USD، مع نجاح إعادة التحميل والـcached fallback؛ لم يُحفظ أي تعديل سعر.
- أرتيفاكت الدور/المصحف [17917260753](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51958419929/artifacts/17917260753)، 583 ملفًا، SHA-256: `b2950c4a3181f7dbc7d9e6806f443d89b2baa3b6a21e16f38ed5b98be6bdf98e`. أرتيفاكت مقارنة نُسك [17917275558](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51958419929/artifacts/17917275558)، أربع مقارنات اتجاهية للطالب/المعلم light/dark عند 390 من أصول المتجر الرسمية، وليست لقطات داخلية خام.
- نتيجة التشغيل `passed_with_external_dependencies` وبنطاق `owner_ui_ux_only`: مزامنة المصحف بين حسابين محجوبة لغياب `LIVE_DEMO_MUSHAF_SESSION_ID`، ودورة التأجيل محجوبة لغياب `LIVE_DEMO_POSTPONEMENT_SESSION_ID`. إنشاء/إعادة استخدام حصة حقيقية ودورة الحضور/التقييم/الواجب لم تُنفذ؛ SKIPPED ليست PASS. تعديل سعر الأدمن محجوب بقرار المالك.
- لا يثبت هذا التشغيل معيارًا جديدًا لأي بند جزئي أو محجوب؛ الحصيلة تظل **20 مثبتة / 7 جزئية / 2 محجوبة**. الجزئية: #06,#07,#11,#14,#17,#18,#28. المحجوبة: #16,#25. `parityStatus=not_signed_off`.
- لا كتابة أو حذف إنتاجي، ولا إنشاء جلسات أو تغيير أسعار أو cleanup. #200 لم يُلمس.


## ملحق ما بعد PR #412 — 2026-12-27 (دون تغيير التصنيف)

- PR #412 دُمج: PR head e32d8f989b593eed05a8f2db0702308bc69b9220، وmerge/main/deployed SHA هو 1a29ede4423299f9e01fb5c468f9312341e6668f.
- فحوص PR الخمسة على الرأس نفسه كلها SUCCESS: validate، GitGuardian، build×2، وlive-production-qa. تشغيل ما بعد النشر [52037973693](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52037973693) انتهى SUCCESS على SHA الدمج.
- live-production-readiness/summary.json في artifact [17947427249](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52037973693/artifacts/17947427249): expectedSha=deployedSha=1a29ede4423299f9e01fb5c468f9312341e6668f، و/version.json وindex والباندل HTTP 200؛ الباندل /assets/index-C3EThIAR.js. Home/Login، role matrix للطالب/المعلم/الأدمن عند 390/1440، مسارات التعلم، Bottom Sheets، ونهاية السكرول 390 نجحت؛ runtimeErrors=[].
- artifact [17947103288](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52037973693/artifacts/17947103288)، digest sha256:d42fe07e93243aa5198152b193cb01c0a24159f761e1c9080229a8c28edc64e4: 12 سجل JSON/PNG للطالب (home/classes/postponement/calendar) والمعلم (home/calendar) عند 390×844 و1440×1000. لا توجد حصة قادمة مسندة؛ waiting states واضحة، ولا رابط اجتماع أو نموذج تأجيل مختلق، ولا raw backend leak أو overflow؛ writes/deletes=0/0.
- WIRD-14/28 natural artifact [17946860764](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52034974055/artifacts/17946860764)، digest sha256:155f96a725631b42eb170606ad1022708756b5512d810890e327c9b8ca51f60c: ستة سجلات مصادقة (3 أدوار × 390/1440) على live SHA السابق 751790d4220beb3cebf69c5573f228fcedb5db7f؛ loading وempty طبيعيان مرصودان، وnatural backend error=not_observed. لا response interception ولا writes/deletes أو runtime/raw leaks. post-deploy outcome لهذا النطاق صنّف natural audit not_required؛ لا نعد SKIPPED دليلًا.
- #17/#18: تدقيق readiness الحي نجح، لكنه أثبت حالة الانتظار الفارغة فقط؛ لا توجد جلسة معلم حقيقية معيّنة ولا جلسة تأجيل مالك معتمدة. دورة الحصة/الحضور/التقييم/الواجب ومزامنة كلمة المصحف لم تُنفذ؛ real_class=not_run_by_owner_ui_ux_order، وMushaf/postponement ظلا owner-blocked. لا ترقية.
- #411 أُغلقت دون دمج، والفرع لم يعد موجودًا. توجيه workflow واختبارات انتظار المعلم نُقلا إلى main تحت معرف الفرع canonical لـ#412، والخطة الأصلية محفوظة في docs/plans/2026-12-27-wird-17-18-post409-readonly-plan.md. فرع #412 أيضًا غير موجود بعد الدمج.
- أصول المقارنة الرسمية لنُسك ليست لقطات داخلية خامًا؛ parityStatus=not_signed_off.
- الحصيلة الصفّية ثابتة: 20 مثبتة / 7 جزئية / 2 محجوبة. #06/#07/#11 owner-gated؛ #14/#17/#18/#28 جزئية؛ #16/#25 محجوبة. لا ترقية لأي بند.
- الأرتيفاكتات روابط GitHub Actions مؤقتة وليست Git blobs دائمة؛ تم تسجيل IDs/digests في docs/evidence/post-412-readback-2026-12-27.md مع توضيح مدد الاحتفاظ.
- لا كتابات/حذف إنتاجية أو جلسات أو أسعار أو تغييرات schema/RLS/secrets أو cleanup. اللاندنج لم تُلمس، و#200 المؤجل لم يُلمس.

## ملحق ما بعد PR #416 — 2026-12-27 (تثبيت 20/7/2 دون ترقية)

- PR #416 دُمج بعد SUCCESS للفحوص الخمسة على الرأس الدقيق `27b70613224073a851dc82808f03b538d8a3a336`: validate، GitGuardian، build×2، live-production-qa. merge/main/deployed SHA هو `19976a2dfd1f34b7aed9b90301cab386626305bf`.
- ديبلوي Cloudflare وpost-deploy live-filled-demo وlive-production role/Mushaf كلها SUCCESS؛ أرتيفاكت [17953973255](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52055474907/artifacts/17953973255) يثبت expectedSha=deployedSha، `/version.json` وbundle HTTP 200، Home/Login عند 390/1440، ومصفوفة الأدوار المصادقة عند المقاسين بلا runtime errors.
- Home/Login PNGs عند 390 و1440 فُحصت بصريًا. لا overflow أفقي ولا raw backend error. الهوم العامة تعرض رسمة كتاب ثابتة ولا تعرض الماسكوت المتحرك؛ لم تتغير ملفات الهوم العامة.
- Bottom Sheets: PASS في مصفوفة الأدوار؛ عند 390 يبقى bottom navigation ظاهرًا والتمرير داخل الشيت. النماذج المزدحمة تبقى صفحات مستقلة.
- الباقات المدارة من الأدمن قُرئت حيًا عند 390/1440: 8/$40، 12/$55، 16/$70 USD. محرر الأدمن جرى تحميل قيمه ومعاينة مسودة محلية دون save؛ writeRequests=[]، ولا تغيير سعر/باقة/اشتراك.
- تدقيق مسارات التعلم الحي: ست لقطات مصادقة (student/teacher/admin × 390/1440)، لا أخطاء runtime ولا طلبات mutation؛ loading لم يكن ظاهرًا أثناء الالتقاط، وحالات empty الطبيعية ظهرت. Natural backend error لم يُرصد. مصفوفة error المحلية fixture لا تُحسب خطأ إنتاجيًا طبيعيًا؛ لا injection ولا response interception في الإنتاج.
- مقارنة نُسك [17954074664](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52055474907/artifacts/17954074664) أربع صور اتجاهية (student/teacher × light/dark) من مواد Apple App Store/Google Play الرسمية فقط. ليست raw in-app screenshots؛ لذلك `parityStatus=not_signed_off`. #06/#07 يظلان owner-gated، ولا تُخترع tokens أو كثافة بطاقات.
- #11 يظل PARTIAL بانتظار بيئة اختبار غير إنتاجية قابلة للكتابة. #14/#28 يظلان PARTIAL لأن الخطأ الخلفي الطبيعي غير مرصود؛ لا تُرقّى الحالة بسبب fixture محلي. #17/#18 يظلان PARTIAL دون جلسات مالك حقيقية وإذن صريح. #16/#25 يظلان BLOCKED.
- **الحصيلة ثابتة: 20 مثبتة / 7 جزئية / 2 محجوبة.** لا ترقية لأي بند. لا production writes/deletes، لا جلسات جديدة، لا تغييرات أسعار أو schema/RLS/secrets، ولا cleanup. #200 المؤجل لم يُلمس.
- تفاصيل SHA والـruns والحدود في `docs/evidence/post-416-readback-2026-12-27.md`.


## ملحق مصالحة 2026-12-28 — دفعة الاختبارات المحلية #441

- الرأس المرجعي عند بدء الدفعة: `807178a2c606ac6a403fa40513e65d53b7a2bef5`؛ الفرع الوحيد: `feat/wird-14-17-18-28-local-failure-regression-2026-12-28`.
- **#14 — PARTIAL:** الكود يحمّل ستة مصادر مستقلة عبر `Promise.allSettled`، ويحتفظ بنتائج المصادر الناجحة ويعرض تنبيهًا عامًا قابلًا لإعادة المحاولة عند الرفض. اختبارات Node المحلية الجديدة تشغّل الرفض الفعلي للوعود وتتحقق من أن أسباب backend الخاصة لا تدخل نص المستخدم. هذا اختبار محلي اصطناعي لحدّ المعالجة، وليس رصدًا لخطأ backend طبيعي على الإنتاج.
- **#28 — PARTIAL:** اختبارات المصفوفة والعقد الحالية تغطي ظهور الماسكوت وحالات loading/empty/error محليًا؛ هذه الدفعة لا تدّعي أن حالة backend error طبيعية شوهدت حيًا، ولا تغيّر سلوك الماسكوت أو اللاندنج.
- **#17 — PARTIAL:** مراجعة الكود واختبارات التقويم تحمي عرض أقرب حصة حقيقية من القائمة المسندة، وتمنع إنشاء جلسة أو رابط اجتماع. لا توجد جلسة حقيقية مخصصة للمالك لإثبات دورة حياة حية.
- **#18 — PARTIAL:** مراجعة الكود واختبارات الانتظار تحمي إتاحة نموذج التأجيل فقط عند وجود حصة حقيقية بحالة `planned`. لا يوجد طلب تأجيل حقيقي معتمد/غير صفري أو تفويض كتابة إنتاجية لإثبات دورة الحفظ.
- لا ترقية للحالات. الحصيلة تظل **20 مثبتة / 7 جزئية / 2 محجوبة**. #06/#07/#11 كما هي، و#200 لم يُفتح أو يُعدّل.
- التصنيفات: «قريت» لمراجعة المصدر؛ «اختبرت» لاختبارات Node المحلية على الوعود المرفوضة والعقود؛ «شفت حي» لا يُضاف لهذه البنود بهذه الدفعة.
- لا جلسات ديمو أو متغيرات `LIVE_DEMO_*` جديدة، ولا كتابة/حذف إنتاجي، ولا تغييرات أسعار أو schema/RLS أو أسرار أو landing.

## ملحق ما بعد PR #448 — 2026-12-28 (دون تغيير التصنيف)

- PR #448 دُمج بعد حكم Boss المستقل **PASS** على الرأس الدقيق 4f76fd9742eac2ecf670c8bc1731c816e8bd8126 (تعليق المراجعة المستقلة 8143115552). كوميت الدمج على main هو 87b9b0364883f47c69bdf04e3532923e9a21eee1؛ تم التحقق من إغلاق PR ووجود كوميت الدمج، وأعاد مرجع الفرع المحذوف 404 بعد الدمج.
- Cloudflare Pages deploy run [52249845267](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52249845267) انتهى SUCCESS على SHA الدمج. Post-deploy public read-only readiness run [52249877939](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52249877939) انتهى SUCCESS؛ artifact [18032395430](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52249877939/artifacts/18032395430)، digest sha256:641243ac4b596382119b392c2e95bea60c1feb13fffd46277985e51563f8370c.
- ملخص الإنتاج الحي يثبت expectedSha=deployedSha=87b9b0364883f47c69bdf04e3532923e9a21eee1، و/version.json والباندل /assets/index-KEwFWkPL.js ناجحان (HTTP 200). Home وLogin التُقطا وفُحصا عند 390 و1440؛ عرض document/body يساوي عرض viewport في الحالات الأربع، وruntimeErrors=[].
- الباقات الحية المدارة من الأدمن ظلت 8/$40 و12/$55 و16/$70 USD. لم يُحفظ أو يُغيّر سعر. لقطات/ملخص الدور في هذا التشغيل لا تمثل جلسات أدوار مصادقة؛ التحقق سجّلها owner-blocked دون تسجيل دخول. quick-access الظاهر في الملخص هو baseline UI visibility فقط، وليس إثبات جلسة أو مصادقة.
- **#11 يظل PARTIAL:** PR #448 أثبت validator مشتركًا وحدود MIME/الحجم ورسائل الرفض، لكنه لم ينفذ upload/save/reload؛ ما زالت بيئة الاختبار غير الإنتاجية القابلة للكتابة مطلوبة. #06/#07 يظلان بانتظار أصول نُسك الداخلية/مصدر tokens المعتمد.
- #14/#28 يظلان PARTIAL لعدم رصد backend error طبيعي؛ الاختبارات الاصطناعية لا تُحسب رصدًا حيًا. #17/#18 يظلان PARTIAL لعدم وجود جلسة حقيقية معيّنة/طلب تأجيل معتمد. لا تُرقّى أي حالة.
- الحصيلة ثابتة: **20 مثبتة / 7 جزئية / 2 محجوبة**؛ #16/#25 محجوبان، وparityStatus=not_signed_off. #200 المؤجل لم يُلمس.
- نطاق هذا التحقق قراءة عامة فقط: لا تسجيل دخول، لا جلسات ديمو LIVE_DEMO_*, ولا كتابة/حذف إنتاجي أو تغيير أسعار أو schema/RLS أو أسرار أو landing.


## ملحق 2026-12-28 — WIRD-17/18 malformed-metadata regression batch (#451)

- PR #451 بدأ من `79206d6e7ca22ae95252ab820b734bb414bda5db` بعد اعتماد بوابة الإنتاج الخاصة بـ#450 من بوس. أُضيفت خطة الدفعة أولًا قبل أي تعديل كود.
- #17: تحصين عرض التاريخ فقط؛ يجب أن يكون التاريخ `YYYY-MM-DD` صالحًا تقويميًا، بما في ذلك قواعد السنوات الكبيسة. القيم المستحيلة/المشوهة ترجع إلى fallback آمن. هذا لا يثبت وجود جلسة فعلية أو يغير حالة انتظارها.
- #18: لم يتغير منطق triage أو deduplication أو قرارات الإدارة؛ أضيف اختبار عقدي يؤكد أن شاشة المعلم تظل للعرض/البحث فقط ولا تعرض مسار قرار أو كتابة. لا يوجد طلب تأجيل حقيقي معيّن من المالك.
- #17: الاختبارات المحلية تغطي تواريخ مستحيلة وأيام كبيسة وأوقات غير صالحة؛ لا جلسة حقيقية أو دورة حياة حية. لذلك يظل #17/#18 PARTIAL، ولا تتغير حصيلة 20 PROVEN / 7 PARTIAL / 2 BLOCKED.
- لا LIVE_DEMO_*، ولا دخول/كتابة/حذف إنتاجي، ولا تغيير أسعار أو schema/RLS أو secrets أو landing أو إعدادات النشر. #200 لم يُلمس.


## ملحق دفعة WIRD-18 — تحصين هوية/توقيت طلبات التأجيل (2026-12-28)

- الرأس المرجعي: `c7d800fd15987d9a8eb78781b66b52e09bcc4ce5`؛ PR #451 سابقًا أضاف عقد العرض فقط ولم يغير منطق dedup أو ترتيب triage.
- فحص المصدر كشف أن dedup كان يفترض أن `createdAt` نص صالح ويستخدم `localeCompare` مباشرة؛ كما كان مفتاح pending غير المكتمل قد يتحول إلى `sessionId:` فيدمج طلبات مختلفة إذا غابت هوية الطالب.
- التعديل الحالي ينقل منطق dedup إلى helper قابل للاختبار: التاريخ الصالح يرتب الأحدث أولًا، والقيم غير الصالحة تبقى مستقرة في النهاية؛ إزالة التكرار بالمعرّف تتطلب معرّفًا غير فارغ؛ ودمج pending يتطلب sessionId وهوية طالب معروفة (studentId أو اسم غير فارغ). غياب الهوية لا يسقط صفًا مستقلًا.
- ترتيب صندوق المعلم صار يضع timestamps غير الصالحة بعد الصالحة داخل مجموعة الحالة، مع ثبات ترتيب التعادل والقيم المشوهة. لم تتغير صلاحيات الشاشة: تظل للعرض والبحث فقط.
- أضيفت اختبارات محلية لبيانات الوقت المشوهة/غير النصية، والهوية المفقودة، وتكرار المعرف، واختلاف الجلسات، وثبات المدخلات. لا تُنسب لهذه الاختبارات أي حالة طبيعية حية.
- #18 يظل **PARTIAL** حتى يعيّن المالك طلب تأجيل حقيقيًا غير صفري ويعتمد دليل دورة الحياة المطلوبة؛ لا ترقية للخريطة. الحصيلة ثابتة **20 مثبتة / 7 جزئية / 2 محجوبة**، و`parityStatus=not_signed_off`.
- لا `LIVE_DEMO_*`، ولا دخول/جلسات/كتابة/حذف إنتاجي أو قرارات تأجيل، ولا تغييرات أسعار أو schema/RLS/secrets أو landing. #200 المؤجل لم يُلمس.


## Post-#461 evidence and responsive/OS-223 follow-up — 2026-12-28

- Exact deployed/main baseline: `553cf200b51f833825eb69d3eee6a94fee8b9189`; PR #461 is merged. Deploy run `52373454538`, TypeScript build run `52373454625`, and live QA run `52373505965` are recorded SUCCESS for that head.
- Live QA artifacts include public Home/Login at 390px and 1440px (`18083580738`), public price freshness (`18082358426`), and deployed bundle parity (`18081969009`). Package values are dynamically admin-managed: 8/$40, 12/$55 (featured), 16/$70. The stale-price negative case suppresses 80/150/240 when the RPC is unavailable and presents a retry state.
- Role quick-access controls are visibility-only; this evidence does not claim production role authentication. Production writes/deletes remain zero.
- This follow-up adds 375×812 alongside 390×844 and 1440px to axe and role matrices and runs the Bottom Sheet geometry check at 375px. These are CI acceptance checks, not a claim that the new checks passed before CI runs.
- Evidence map remains exactly **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. No PARTIAL item is promoted. #14 and #28 require naturally observed backend errors in an approved non-production authenticated environment; no fixture/injection is accepted.
- Nusuk remains the approved UI/UX reference; no redesign from scratch and `parityStatus=not_signed_off` remains unchanged.


## Post-#462 deployed public verification and evidence boundaries — 2026-12-28

- PR #462 was squash-merged after the independent Boss PASS (review comment 8165421609) on head `f9369b3503fbaef83ac83a257d651c62a9e5d790`. The resulting main/deployed commit is `779d7b82dd7584525bcd01d984a7e4edc8df9303`.
- Cloudflare Pages deploy workflow run [52393042138](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393042138) completed SUCCESS for the exact merge SHA. Public read-only post-deploy workflow run [52393076884](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393076884) completed SUCCESS for the same SHA.
- The post-deploy proof read `/version.json`: HTTP 200, version `2.0.0`, SHA exactly `779d7b82dd7584525bcd01d984a7e4edc8df9303`. Live JS entry `/assets/index-CUvfcCfX.js` returned HTTP 200. The built and live bundle SHA-256 values matched exactly: `b3d222ef6b772d338211cf3b1bcb3733fb1331faa3fb9d294e340b4e4b99e9f3`.
- Public Home and Login were captured at 390px and 1440px. In all four cases viewport/document/body widths matched exactly (390 or 1440); the Arabic Home was RTL and the English Home was LTR. The Home hero reads **«رحلتك مع القرآن تبدأ بوِرد»**. No horizontal overflow was observed.
- The live admin-managed public plans at both widths were 8 sessions / 40 USD, 12 sessions / 55 USD (featured), and 16 sessions / 70 USD. The data came from the read-only `public_academy_plans` RPC; no price was saved or changed.
- The three quick-access role controls (admin, teacher, student) were visible at 390px and 1440px. They were **not clicked**; no role was activated and no production authentication was attempted. This is visibility evidence only.
- Public checks recorded `rawBackendError=false`, `publicMascotCount=0` on Home at both widths, `runtimeErrors=[]`, `authentication=none`, `productionWrites=0`, `productionDeletes=0`, and `supabaseMutations=[]`. The public landing page was not modified.
- Public price-freshness artifact [18092315043](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393076884/artifacts/18092315043) confirmed the fail-closed stale-cache behavior: locally seeded stale values 80/150/240 were not rendered when the test blocked the public plans RPC; the page showed the designed «الباقات قيد التحديث» state and retry control. The stale values were a localStorage-only test fixture, and the test recorded zero production writes/deletes/mutations. This is a negative test, not a naturally observed backend outage.
- Exact-head artifacts: public readiness [18091436645](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393076884/artifacts/18091436645), Home/Login 390 [18092265115](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393076884/artifacts/18092265115), price freshness [18092315043](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393076884/artifacts/18092315043), and bundle parity [18091521513](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393076884/artifacts/18091521513).
- Internal authenticated 390px comparison against original Nusuk screens was **not completed** in this batch. The only registered Remote Desktop development device was Offline (last seen 2563 hours ago), and no owner-approved real authenticated test session was available. Public Home/Login screenshots and local visual-only CI matrices cannot substitute for authenticated internal screenshots or the original Nusuk comparison. Therefore no claim of zero internal visual defects is made, no visual defect is confirmed, and `parityStatus=not_signed_off` remains.
- Partial evidence remains itemized and unchanged:
  - **#06 — PARTIAL:** prior official-store reference material is directional only, not a raw authenticated in-app 390px capture. Missing: original internal 390px screen evidence, Boss review, and owner approval.
  - **#07 — PARTIAL:** no owner-approved source of measured design tokens was supplied/verified in this batch. Do not infer or invent tokens.
  - **#11 — PARTIAL:** no approved writable non-production environment was available for a real upload → save → reload proof. No production upload/write was attempted.
  - **#14 — PARTIAL:** prior local rejected-promise tests remain synthetic. No naturally occurring backend error was observed in an approved authenticated non-production session.
  - **#17 — PARTIAL:** no owner-assigned real student/teacher session was available to prove the waiting lifecycle end-to-end.
  - **#18 — PARTIAL:** no owner-approved real non-zero postponement request was available to prove persisted lifecycle. No postponement was created.
  - **#28 — PARTIAL:** local mascot loading/empty/error matrices are not a naturally observed backend error in an authenticated internal session. No error was injected.
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; #16/#25 remain BLOCKED. No partial item is promoted. No production writes/deletes, no `LIVE_DEMO_*`, no production role login, no Facebook/publishing, no landing edits, and no #200 activity occurred.


## Post-merge scenario-flow diagnostic — 2026-12-28

- Post-merge TypeScript build workflow run [52393042050](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393042050) passed `npm run build`, `npm run check`, all 375/390/1440 axe checks, responsive profile geometry, and Bottom Sheet geometry/role matrices. Its full local scenario journey failed at the empty-admin-notification assertion; downstream scenario steps were skipped as a consequence.
- Root cause was a stale test fixture key, not a product notification defect. The local demo admin account uses the account/day-scoped key `ward-notifications-demo-${seedDate(0)}` (Cairo day). The test reset only `ward-notifications-v1`, which is not read for `@ward.demo` accounts. The demo bootstrap therefore correctly restored its seeded unread admin notification, and the bell correctly displayed its unread dot. The screenshot is in artifact [18092520140](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393042050/artifacts/18092520140), `academy-scenario/31-admin-notifications-390px.png`; the scenario JSON confirms `fixtureMode=local-browser-storage-only`, `productionWrites=0`, and `blockedRemoteMutations=[]`.
- Corrected only the local scenario fixture in `apps/web/scripts/scenario-flow.mjs`: reset the actual Cairo-day demo notification key before reload. No app component, badge logic, CSS, user data, or production behavior was changed. The PR now carries this narrow test-only correction alongside the requested documentation updates; exact-head CI must confirm the correction before it is considered closed.


## Timeline clarification — #461 merge to #462 merge (2026-12-28)

- PR #461 was squash-merged at 19:55:32Z (21:55:32 Cairo) to `553cf200b51f833825eb69d3eee6a94fee8b9189`. Its pre-merge live proof and Boss live check were against the prior deployed base `99af6e913214be2eb7806f6513ba1dd497698e6f`; that proof must not be relabelled as post-merge proof for `553cf200`.
- A separate exact-production verification of `553cf200` **was captured** by the #462 PR workflow `52389833939`, job `live-production-qa`. The job log at 21:33:47Z (23:33:47 Cairo) reports `expectedSha=deployedSha=553cf200...`, bundle `/assets/index-DQbzco76.js` HTTP 200, and Home/Login screenshots at 390px and 1440px. Home hero: «رحلتك مع القرآن تبدأ بوِرد»; live admin-managed plans: 8/$40, 12/$55 featured, 16/$70; all three quick-access role buttons visible only (not clicked); `rawBackendError=false`, `runtimeErrors=[]`, `authentication=none`, zero production writes/deletes/Supabase mutations, and public Home mascot count 0.
- This post-#461-merge proof landed **after the 23:30 Cairo closeout target by about four minutes**, not before it. Therefore the accurate statement is: the deadline was missed, but the exact-head 390/1440 evidence was subsequently captured before #462 merged. It was not absent altogether. This proof is distinct from #462's own post-merge verification at `779d7b82`.
- Exact artifacts from run `52389833939`: readiness `18087569481`, live production role/Mushaf bundle `18088653162`, and live price freshness `18090490430`. The authenticated internal role/Mushaf and natural-error steps were skipped/owner-blocked; this does not sign off internal Nusuk parity or promote any evidence-map item.


---

## متابعة ما بعد #489 — exact live release وWIRD-14 (2026-12-29)

- #489 squash-merged بعد Boss PASS على الرأس الدقيق `6752fd63ed5f020c5ca75daa8708de55a4e7b6e0` (تعليق #8187132713). main/live صار `b8ec9641ec3e09c74925d7ca85256632cfe434d9`، version `2.0.0`.
- Cloudflare deploy `52531280918` وLive public read-only QA `52531324426` انتهيا SUCCESS على SHA نفسه. `version.json` وbundle parity وHome/Login 390/1440 مثبتة في [ملحق ما بعد #489](post-489-live-and-wird14-natural-audit-guard-2026-12-29.md).
- الباقات العامة المقروءة بقيت 8/$40 و12/$55 و16/$70 USD؛ `rawBackendError=false` في Home/Login؛ `consoleErrors=[]`, `runtimeErrors=[]`, و0 production writes/deletes/Supabase mutations. الأدوار visibility-only بلا نقر أو مصادقة. `strictConsoleErrors=false` ولا ندعي اجتيازه.
- WIRD-14: أضيف عقد اختبار يحمي preflight لهويات student/teacher/admin الموجودة مسبقًا؛ يمنع إنشاء output أو تشغيل Chromium قبل وجود بيانات الأدوار الست. الاختبار المركّز 14/14 في validate run `52532607976` على الرأس السابق للتحديث التوثيقي. هذا تقدم في ضمانات التدقيق فقط، وليس backend error طبيعيًا.
- المانع: لا توجد هويات أدوار مصادق عليها ومعتمدة من المالك متاحة لتشغيل natural audit. لا استخدام أو إنشاء credentials أو جلسات، ولا خطأ مصطنع. لذلك WIRD-14 يبقى PARTIAL.
- خريطة الأدلة تبقى **20 PROVEN / 7 PARTIAL / 2 BLOCKED**؛ لا ترقية لأي جزئية. WIRD-28/WIRD-17/WIRD-18 وغيرها كما هي.
- Nusuk `not_signed_off`; الصفحة العامة والأسعار لم تتغير؛ لا production writes/deletes؛ #200 لم يُلمس.
- سجل main TypeScript build `52531280992` كان لا يزال IN_PROGRESS عند 38/49 في لحظة كتابة الملحق؛ لا يُحسب نجاحًا نهائيًا.



## ملحق دفعة ما بعد #490 — 2026-12-29

- main/الحي بعد #490: `de9ad29cfbc9b574d64eb947cf1fc6a980037b19`، version `2.0.0`.
- Live read-only run `52546157353`: SUCCESS على SHA الحي نفسه. `version.json` والباندل مطابقان؛ Home و`/login` عند 390/1440؛ الهيرو المعتمد؛ الباقات الديناميكية 8/40 و12/55 و16/70 USD؛ الأدوار الثلاثة ظاهرة دون ضغط أو مصادقة؛ `rawBackendError=false` و`consoleErrors=[]` و`runtimeErrors=[]`؛ `authentication=none` وكتابات/حذف الإنتاج وSupabase mutations = صفر. `strictConsoleErrors=false` ولا ندعي strict-console PASS.
- WIRD-18: اكتُشف أن `Date.parse` يقبل timestamp بلا timezone ويفسره بتوقيت الجهاز، ما ينتج ترتيبًا مختلفًا بين Kiritimati وLos Angeles. PR #491 يقيّد الفرز بطوابع ISO ذات `Z` أو offset صريح، ويضيف subprocess regression test لنفس القائمة عبر المنطقتين؛ القيم المحلية/التالفة تذهب للنهاية بترتيب ثابت.
- هذا تقدم **اختباري/تنفيذي محدود** في فرز صندوق التأجيل؛ لا يثبت طلبًا حيًا أو قرارًا محفوظًا. WIRD-18 تظل PARTIAL، ولا ترقية.
- الحصيلة ثابتة: **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- لم يُنشأ أو يُعدّل أو يُحذف طلب تأجيل؛ لا مصادقة، لا LIVE_DEMO، لا كتابة إنتاج، لا Supabase mutation، لا schema/RLS/migration/secrets أو cleanup.
- نُسك يظل `not_signed_off`، واللاندنج والباقات وBottom Sheets دون تغيير. #200 مؤجل ولم يُلمس.
- التالي للتحضير فقط: WIRD-17 ينتظر جلسة حقيقية معيّنة من المالك؛ لا إنشاء جلسة بديلة.



## متابعة ما بعد #491 — تحقق حي وتقدم WIRD-14 (2026-12-29، PR #492)

- #491 squash-merged إلى main `8648c502f50f4aaabd9d6f66ae2cbc4e85ad69aa`. PR #200 المؤجل هو الوحيد المفتوح ولم يُلمس.
- Live-production-qa في PR #492، run [52557069292](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52557069292)، تحقق من الإنتاج على SHA نفسه: `/version.json` SHA مطابق، bundle `/assets/index-BaMok3s7.js` HTTP 200، Home و`/login` عند 390/1440، RTL، widths بلا overflow، الهيرو المعتمد، والباقات المقروءة ديناميكيًا 8/40 و12/55 و16/70. الأدوار الثلاثة visibility-only بلا دخول أو ضغط؛ rawBackendError=false، console/runtime errors فارغة، وكتابات/حذف الإنتاج وSupabase mutations = صفر. `strictConsoleErrors=false` ولا ندعي strict-console PASS.
- **تقدم WIRD-14:** candidate preview audit نجح على الرأس الأولي لـ#492 `12d6b5cf094b286a520a41a7f60b167d9334ef5d`، artifact [18159497299](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52557069292/artifacts/18159497299). ست لقطات/JSON للطالب والمعلم والأدمن عند 390 و1440؛ أربعة disclosures لكل دور اختُبرت فتحًا/إغلاقًا واستعادة؛ خلوص آخر محتوى عن bottom nav في 390: 39.67/40.19/39.55px؛ عرض 1440 بلا overflow؛ صفر runtime errors أو mutating requests. كل النتائج `demo_ui_only_BLOCKED_OWNER` و`candidate-preview-ui-only` وليست مصادقة إنتاج.
- الخطوة الطبيعية المصادقة لـWIRD-14/WIRD-28 كانت SKIPPED؛ لم يُرصد backend error طبيعي. لذا WIRD-14 تبقى PARTIAL، ولا ترقية. يجب إعادة تشغيل audit على رأس #492 النهائي بعد تحديث هذا السجل.
- WIRD-18 تبقى PARTIAL حتى يثبت طلب تأجيل حي كامل وقرار/دورة حياة محفوظة. خريطة الأدلة تظل **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- نُسك يظل `not_signed_off`، واللاندنج لم تتغير، والباقات ديناميكية ومقروءة فقط، لا أسرار أو auth أو production writes/deletes أو Supabase mutations. #200 مؤجل ولم يُلمس.


## متابعة ما بعد #492 — WIRD-18 تقويم طوابع الطلبات (2026-12-29)

- #492 اندمج إلى `main` عند `151db3aa268748e03f5efae507d56a012371bb9d`. تحقق الإنتاج للقراءة فقط في run [52561115827](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52561115827) على الرأس نفسه: `expectedSha=deployedSha=151db3aa268748e03f5efae507d56a012371bb9d`، version `2.0.0`، الباندل `/assets/index-BaMok3s7.js` HTTP 200، Home و`/login` عند 390/1440، widths مطابقة للـviewport، والهيرو المعتمد. الباقات الإدارية الديناميكية المقروءة: 8/40 و12/55 و16/70 USD. `rawBackendError=false`، `consoleErrors=[]`، `runtimeErrors=[]`، `authentication=none`، وكتابات/حذف الإنتاج = 0/0، ولا Supabase mutations. `strictConsoleErrors=false`؛ لا ندعي strict-console gate.
- **شريحة WIRD-18 واحدة:** فحص `timestampOf` كشف أن `Date.parse` يقبل بعض التواريخ المستحيلة ويطبّعها (مثل 30 فبراير إلى مارس و31 أبريل إلى مايو)، رغم وجود timezone صريح. أضيف تحقق تقويمي/زمني قبل التحويل؛ التاريخ/الوقت/الإزاحة المستحيلة تُعامل metadata غير صالحة وتذهب بعد القيم الصحيحة مع الحفاظ على ترتيبها الأصلي. تمت إضافة حالات regression للتواريخ المستحيلة، أوقات غير صالحة، leap day، سنة صفر، offsets صحيحة، وثبات الترتيب.
- تحقق محلي محدود لمنطق JavaScript المعزول أكد رفض الحالات المستحيلة وقبول leap day وoffset صالح. لا يُحسب هذا بدل اختبارات المشروع أو CI؛ نتائج exact-head تُسجل بعد اكتمالها.
- **لا ترقية WIRD-18:** لا يوجد طلب تأجيل إنتاجي حقيقي غير صفري أو دورة حياة قرار محفوظة مصرح بها. لم يُنشأ/يُعدّل/يُعتمد/يُرفض أي طلب. تظل WIRD-18 PARTIAL.
- خريطة الأدلة تظل **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. WIRD-14 تظل PARTIAL لغياب natural authenticated backend error؛ نُسك `not_signed_off`.
- لا مصادقة إنتاجية أو LIVE_DEMO، لا production writes/deletes، لا Supabase mutation أو schema/RLS/migration/secrets أو cleanup. اللاندنج العامة والباقات وBottom Sheets لم تتغير. #200 مؤجل ولم يُلمس.


## متابعة ما بعد #502 — تحقق حي، ترجمة عناوين الحصص التجريبية، وإصلاح فحص الدخول (2026-12-30، PR #503)

- #502 اندمج بعد PASS exact-head إلى `main` عند `14a64aeec33952ace42dab8622c0bb94e1c09bb6`. تحقق الإنتاج للقراءة فقط في PR run [52630092543](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092543)، job `162866820536`: expected/deployed SHA متطابقان، `/assets/index-Gswb5MP2.js` HTTP 200، Home و`/login` عند 390/1440، والباقات الإدارية الديناميكية المقروءة 8/$40 و12/$55 و16/$70. أزرار الأدوار الثلاثة visibility-only دون نقر/مصادقة؛ `rawBackendError=false`، `consoleErrors=[]`، `runtimeErrors=[]`، `authentication=none`، `productionWrites=0`، `productionDeletes=0`، `supabaseMutations=[]`. `strictConsoleErrors=false` ولا ندعي strict-console PASS.
- تشغيل ما بعد الدمج [52628625928](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52628625928) أخفق بسبب timeout 30 ثانية عند انتظار `.login-card` بعد HTTP 200 على `/login`؛ لم يكن فشل Bottom Sheet. نفس main SHA نجح لاحقًا في run [52628587831](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52628587831) في live 390 smoke وlogin وpublic assessment Bottom Sheet. التشخيص: hydration race في test harness. أضيف انتظار مرئي لجذر React قبل محدد login، مع contract regression. لم تتغير شاشة الدخول أو المنتج.
- **إثبات ترجمة الحصص التجريبية في المعاينة:** PR build [52630092399](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092399)، job `162865932875`، نجح 50/50. سجل Playwright عند 390px: `PASS English seeded demo session titles: Daily wird recitation & review | Aal-Imran memorization`، مع نجاح fallback العربي والإنجليزي وEnglish dark mode وتبديل اللغة. هذا candidate-preview/local-demo evidence، وليس authenticated production evidence.
- exact-head code candidate `302b98b16e562e02c2a0341ee633fc5a0b7a0404`: push build [52630080704](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630080704) SUCCESS؛ PR build [52630092399](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092399) SUCCESS؛ OS-213..215 [52630092523](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092523) SUCCESS؛ live production role/Mushaf [52630092543](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092543) SUCCESS؛ PR body guard [52630092403](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092403) SUCCESS؛ GitGuardian SUCCESS. Boss verdict bootstrap [52630092405](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52630092405) ما زال fail-closed بانتظار الحكم الموثوق؛ publish/refresh SKIPPED حتى صدوره.
- لا ترقية للخريطة: تظل **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. #06/#07/#11 و#14/#17/#18/#28 تبقى PARTIAL؛ #16/#25 تبقيان BLOCKED. لا هويات QA أو جلسات مالك جديدة، ولا مصادقة أو كتابات/حذف إنتاجية أو Supabase mutations.
- نُسك `not_signed_off`، #200 مؤجل ولم يُلمس، اللاندنج والباقات الديناميكية وواجهات Bottom Sheet لم تتغير. PR #503 يظل Draft/open/unmerged حتى PASS موثوق من بوس على الرأس النهائي.
