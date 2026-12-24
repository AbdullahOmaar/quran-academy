# قراءة راجعة ما بعد #368 — أدلة #14/#17/#28 ومقارنة نُسك 390

التاريخ: 2026-12-24
الفرع: `docs/post-368-evidence-readback-2026-12-24`
الأساس: `76b3f332ef54c5ab18f1cab1c37e3447cba9e7e6`
النطاق: أدلة وتوثيق فقط.

## 1) القراءة الراجعة النهائية لـ #368

تمت قراءة الحالة من GitHub API ثم قراءة Jobs وخطوات كل Run:

- TypeScript build run [51595182746](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51595182746): `completed / success`.
- Deploy run [51595182955](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51595182955): `completed / success`.
- وظيفة TypeScript نفسها انتهت `success`، وكل الخطوات المدرجة مكتملة وناجحة، بما فيها:
  - `npm install`, `npm run build`, `npm run check`.
  - `Test WIRD evidence archive idempotency and Actions output handoff`.
  - التقاط مصفوفة WIRD-28، ومصفوفة WIRD-14، ورفع artifact `wird14-learning-matrix`.
  - تدقيق Bottom Sheets، رحلات الطالب/المعلم/الأدمن، مصفوفة 390px و1440px، واختبارات shell والتنقل.
- Deploy job: `Request Cloudflare Pages build` و`Complete job` كلاهما SUCCESS.
- Artifact `wird14-learning-matrix`: ID `17772680199`, SHA-256 digest `32c9cc43f02868081f3ea64c7e937cd38dc64ba2d11f703d30b8cdbdb06c3450`, مربوط بـmain SHA أعلاه. هذا artifact من تشغيل TypeScript/preview وليس بحد ذاته إثباتًا حيًا من الإنتاج.
- Branch read-back: `main` لا يزال عند `76b3f332ef54c5ab18f1cab1c37e3447cba9e7e6`.
- PR #200 لا يزال مفتوحًا ومؤجلًا؛ لم يُعدّل أو يُعلّق عليه أو يُعاد تأسيسه.

هذا يغلق فحص TypeScript الذي كان معلقًا في التقارير السابقة. لا تُخلط نتيجة CI مع نشر Cloudflare أو مع تحقق يدوي حي مستقل.

## 2) #14 — التعلم

### دليل الإنتاج المحفوظ
المجلد الدائم:
`docs/evidence/wird-14-17-nusuk-390-closeout-2026-12-24/`

- `learning-student-390.png` + `learning-student-390.json`
- `learning-teacher-390.png` + `learning-teacher-390.json`
- `learning-admin-390.png` + `learning-admin-390.json`
- `provenance.md`, `summary.json`, `SHA256SUMS`.

هذا الدليل مربوط بالنشر الحي `b61213ed9c0c6cfcefb8aaad3da5419584a7627b` والباندل `/assets/index-BGMXyEro.js`، ومصدره run `51576747644` / artifact `17766210540`. اللقطات الثلاث مصادق عليها عبر Supabase، 390×844، وتثبت المسارات ورسائل الفراغ الحالية. السجلات تسجل صفر mutation requests وصفر runtime errors.

### حدود التغطية
- loading لم يكن ظاهرًا في هذه اللقطات الثلاث.
- error لم يُحقن أو يُلتقط على الإنتاج.
- مصفوفة `docs/evidence/wird-14-learning-state-matrix/` ذات 24 لقطة و72 توليفة هي صراحةً `local-preview-fixture-not-production-live`، من `http://127.0.0.1:4173` وعلى source SHA `0698b24228a05e6af90afada1c98481ad02bf1a0`.
- Artifact #368 `wird14-learning-matrix` يثبت أن CI التقط مصفوفة أخرى ورفعها، لكنه ليس دليل إنتاج حي ولا يغيّر تصنيف المصدر.

**الحكم: #14 PARTIAL.** المسارات والفراغ الحي موثقان؛ مصفوفة loading/error الحية المصادق عليها غير متوفرة. لا ترقية.

## 3) #17 — انتظار المعلم بالوضع الداكن

### ما هو محفوظ
- `docs/evidence/wird-17-teacher-waiting-dark-2026-12-23/`: أربع صور dark (عربي/إنجليزي × 390/1440)، `summary.json`, `provenance.json`, `SHA256SUMS`.
- provenance يحدد المصدر `http://127.0.0.1:4173`، التصنيف `local-preview-fixture`، وfixture ID `wird17-waiting-dark-fixture`. هذه لقطات preview فقط وليست حالة إنتاج حقيقية.
- `docs/evidence/wird-14-17-nusuk-390-closeout-2026-12-24/teacher-calendar-no-visible-session-390.png` و`wird-17-live-blocker.json` يوثقان اختبار التقويم الحي المصادق للمعلم: 50 صف جلسة في المصدر (5 demo)، لكن 0 صفوف تقويم مرئية، 0 جلسات حقيقية مرئية، و0 جلسات demo مرئية.
- المسار الحي المختبر: `/teacher?tab=calendar` عند 390px. لا توجد جلسة حقيقية معيّنة يمكن فتح تفاصيلها للوصول إلى حالة انتظار الرابط. لم تُنشأ جلسة أو رابط اجتماع ولم تحدث كتابة/حذف.

**الحكم: #17 PARTIAL / BLOCKED-OWNER.** الدليل المرئي لحالة الانتظار Preview fixture؛ الإنتاج يثبت غياب الجلسة المؤهلة فقط، ولا يثبت أن الحالة نفسها عُرضت حيًا. المتطلب الدقيق: جلسة حقيقية موجودة ومصرح بها ومُعيّنة لهذا حساب المعلم، دون إنشاء أو تعديل أي سجل من الاختبار.

## 4) #28 — حالات شخصية وِرد

المجلد الدائم:
`docs/evidence/wird-28-live-mascot-state-matrix-2026-12-23/`

- 18 لقطة PNG عند 390×844: 3 أدوار × ثيمين × 3 حالات (loading/empty/error).
- 18 JSON لكل لقطة، `summary.json`, `provenance.json`, `SHA256SUMS`.
- المصدر هو كود الإنتاج الحي على `https://wirdacademy.pages.dev` مع fault injection مضبوط من جانب العميل لطلبات قراءة فقط؛ RPC المقروء هو `academy_visible_people`.
- الأرشيف يثبت أن حالات العرض رُسمت من باندل الإنتاج مع اعتراضات قراءة محدودة، ويثبت صفر طلبات mutation محظورة وصفر أخطاء صفحة في السجل.
- هذا ليس إثباتًا بأن backend الإنتاجي أنتج طبيعيًا حالات empty/error، وليس موافقة المالك على شكل الشخصية أو الدليل.

**الحكم: #28 PARTIAL.** مصفوفة الحالات الحية ذات fault injection محفوظة، لكن القبول النهائي للأدلة قرار مالك ولم يحدث بعد. لا ترقية.

## 5) مقارنة نُسك — 390px

المراجع المقروءة:
- `docs/ui-ux-reference-nusuk.md` — عقد نُسك المرجعي، بما فيه ضرورة فحص الشاشة المكافئة وعدم التخمين.
- `docs/NUSUK-RESOURCES.md` — يشرح حدود أصول المقارنة المتاحة.

الملف المقارن:
`docs/evidence/wird-14-17-nusuk-390-closeout-2026-12-24/nusuk-side-by-side-390.md`
والتصنيف الآلي:
`docs/evidence/wird-14-17-nusuk-390-closeout-2026-12-24/nusuk-comparison-classification.json`.

| شاشة وِرد الحية 390px | التصنيف | السبب |
|---|---|---|
| الهوم الداخلي | **محجوب** | أصول المتجر لا تحتوي شاشة Nusuk داخلية خام مكافئة للـhome/dashboard. |
| التعلم | **محجوب** | لا يوجد raw internal Nusuk learning screen مطابق للمسار والحالة. |
| الملف الشخصي | **محجوب** | لا يوجد raw internal Nusuk profile screen مكافئ. |
| الشات | **محجوب** | لا يوجد raw internal Nusuk chat screen مكافئ. |

المتاح من App Store/Google Play مواد ترويجية/صور listing، ومرجع case-study المضغوط ليس raw capture ولا أصل Figma. لذلك لم تُصنف أي شاشة «مطابق» أو «قريب» أو «مختلف» من هذه المواد؛ كل مقارنة like-for-like محجوبة لغياب المرجع الخام. الصور الترويجية لا تُستخدم لإثبات parity.

**الحكم: `parityStatus=not_signed_off`.** لا يوجد اعتماد مالك، ولا ادعاء مطابقة.

## 6) خريطة البنود الـ29 — المعنى والحصيلة

- **18 مثبتة بالدليل:** يوجد دليل يحقق معيار البند في النطاق المذكور؛ كلمة مثبت لا توسع الدليل خارج حدوده.
- **8 جزئية:** يوجد دليل مفيد لكنه ناقص، أو Preview بدل live، أو ينتظر اعتماد المالك/شرط إثبات إضافي.
- **3 محجوبة:** يوجد شرط خارجي أو قرار مالك أو أصل غير متاح يمنع الاختبار/الحسم؛ ليست نجاحًا ولا تُرفع بالاستنتاج.

التوزيع الحالي محفوظ كما هو:
- مثبتة: #01، #03، #04، #05، #08، #09، #12، #13، #15، #19، #20، #21، #22، #23، #24، #26، #27، #29.
- جزئية: #06، #07، #10، #11، #14، #17، #18، #28.
- محجوبة: #02، #16، #25.

**الحصيلة: 18 مثبتة / 8 جزئية / 3 محجوبة.** لا تغيير في الأعداد ولا ترقية لأي من #14/#17/#28.

## 7) السلامة والنطاق

- Production writes: 0.
- Production deletes: 0.
- لا جلسات أو حصص أو روابط اجتماعات جديدة.
- لا تعديل أسعار أو باقات أو إعدادات Supabase أو RLS أو migrations أو secrets.
- لا كود منتج ولا تغيير UI/UX ولا landing page.
- لا تعديل أو تعليق أو دمج أو إغلاق لـ#200.
- قواعد الواجهة ثابتة: نُسك مرجع جاهز، Bottom Sheets من أسفل مع بقاء شريط التنقل والتمرير الداخلي، والنماذج المزدحمة صفحات مستقلة.
