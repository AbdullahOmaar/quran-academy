# دفعة إصلاح UI/UX المجمعة — أمر المالك 2026-12-22

**Base:** `efdf4371adbe0354b3ccd390e857706dcf3749df`
**Branch:** `fix/wird-owner-uiux-29-batch-2026-12-22`
**PR:** واحد فقط لهذه الدفعة؛ PR #200 خارج النطاق ولا يُفتح أو يُعدّل.
**المرجع:** أمر المالك المرقم (29 بندًا)، `docs/ui-ux-reference-nusuk.md`، `docs/NUSUK-RESOURCES.md`، `docs/implementation-plans/nusuk-internal-uiux-review-2026-12-22.md`، `gee-wird-rules.md`، `gee-skills.md`.

## الهدف ومعيار النجاح

إصلاح واجهات التطبيق الداخلية للطالب والمعلم والأدمن في دفعة مراجعة واحدة، مع الحفاظ على هوية وِرد ووظائف البيانات الحالية، واستخدام نُسك مرجعًا بصريًا وسلوكيًا دون نسخ علامته. المطلوب إثبات كل بند من الـ29 بلقطة/اختبار حي، أو تسمية العائق المحدد وعدم ادعاء اكتماله. لا توقيع مطابقة نُسك قبل مراجعة بوس واعتماد المالك.

## الحدود الصلبة

- لا تعديل على الصفحة العامة/اللاندنج أو مساراتها أو نصوصها أو أصولها.
- إبقاء الدخول السريع الثلاثي ظاهرًا أثناء التطوير.
- لا تغييرات Supabase أو migrations أو RLS أو env/secrets أو بيانات إنتاج أو أسعار/باقات.
- لا حذف أو تنظيف بيانات.
- لا تغيير إعداد النشر التلقائي.
- لا PR/branch آخر؛ لا لمس #200.
- لا إظهار تفاصيل داخلية أو أخطاء خام للمستخدم؛ الميزة غير المتاحة تعرض حالة «قريبًا» مصممة.
- الشات لا يوسّع صلاحيات الخادم أو يكتب كأدمن دون عقد API/RLS قائم يسمح بذلك.
- الحركة تحترم `prefers-reduced-motion`.

## ما كشفه الفحص قبل التعديل

1. `main` عند SHA أعلاه، والـPR المفتوح الوحيد هو #200 المؤجل.
2. `AppShell` مشترك للأدوار الثلاثة؛ الـAppBar الحالي لا يحتوي Brand، ويعرض صورة الحساب/الجرس/اللغة. القائمة الجانبية تفتح من صورة الحساب.
3. القائمة تُبنى من `role-navigation.ts`. للطالب: الرئيسية/التقويم/حصصي/الورد/التقييمات/المدفوعات/الشهادات/الشات/التعلم. للمعلم: الرئيسية/الجدول/الطلاب/التقييمات/التأجيلات/التقييمات/الشات/التعلم. للأدمن: الرئيسية/الباقات/الأعضاء/الحلقات/التقويم/التشغيل/التأجيلات/السجلات/الإشعارات/التقارير/المدفوعات/الشهادات/الشات/التعلم.
4. ملف `App.tsx` يجمع AppShell وصفحات الأدوار والشات والتقويم والملف الشخصي؛ `LiveMushafPanel.tsx` هو قارئ Quran.ws، و`LearningModulesPage.tsx` صفحة التعلم.
5. `Chat` الحالي يدعم طالب↔معلم فقط ويحتاج studentId وteacherId للحساب الموثق. شاشة الأدمن `AdminChatPreviewMessages` معاينة وليست عقد إرسال. لن نضيف إرسالًا للأدمن دون إثبات صلاحية API/RLS القائمة.
6. المصحف الحالي به فتح/إغلاق عبر details، أزرار السابق/التالي، وحالة اتصال؛ لا تظهر في واجهته الحالية أدوات اختيار السورة/الجزء/الصفحة أو الزوم. ألوان القارئ والعداد تحتاج مراجعة خاصة بالدارك.
7. الشخصية الحالية تُحمّل من `wird-mascot-approved.webp` وملفي pose sheet؛ توثيق التكامل يقول إن كل الأصول Raster مسطحة ولا توجد طبقات مستقلة للعين/اليد/الشريط. لذلك تحريك الأطراف المستقل غير مثبت من الأصول الموجودة.
8. مرجع الألوان/القياسات الداخلي موثق في `docs/NUSUK-RESOURCES.md`: dark canvas `#1A1D22`, surfaces `#23262B` و`#2A2B2D`, text `#F8F6F0` و`#C8CBCC`, gold `#B49264`; light canvas `#FDFDFD`, raised surface `#F7F5F0`, border `#E8E2D8`. القياسات الموثقة: side padding 20px، gap 12px، radius/padding hero 20px، regular card 16px، app bar 56px، avatar 40px، bottom bar 64px + safe area، hero 28–32px، card title 20px، section 18px، body 15–16px، secondary 13–14px، touch targets 40–48px.
9. لقطات المتجر الرسمية المتاحة ليست بالضرورة شاشات تطبيق خامًا؛ المقارنة الحالية لديها 4 أصول متجر فقط عند 390px ولا تمثل 1440px ولا توقيع parity. نحتاج مقارنة متساوية العرض/المود مع مرجع داخلي موثوق، مع توضيح طبيعة المصدر.
10. بيئة التنفيذ المحلية غير متاحة في جلسة الأدوات الحالية؛ اتصال جهاز Desktop Commander غير متصل، وبيئة الحاوية لا تستطيع الوصول إلى GitHub. التنفيذ سيعتمد على تعديلات GitHub الموثقة وتشغيل CI/QA على الفرع، وأي فحص محلي غير منفذ سيُذكر كما هو.

## المقاربات

- **إعادة بناء الشاشات من الصفر:** مرفوضة؛ تخالف مرجع نُسك وتزيد مخاطر تغيير الوظائف.
- **إصلاحات موضعية منفصلة بلا نظام:** مرفوضة؛ لا تعالج التكرار وتعارض CSS الحالي.
- **دفعة موحدة فوق AppShell ومكونات الدور الموجودة، مع عقود regression ولقطات exact-head:** المختارة؛ أقل تغييرًا للبيانات والمسارات، وتسمح بتقسيم العمل إلى مجموعات قابلة للفحص مع PR واحد.

## خريطة الملفات

- `apps/web/src/App.tsx`: AppBar/اختيار اللغة/الإشعارات/هوية drawer، ترتيب الشاشات، بروفايل، شات، تفاصيل الحصة وتقويم الأدمن.
- `apps/web/src/lib/role-navigation.ts` و`apps/web/src/i18n.ts`: وجهات القائمة والترجمة وتسميات الدور واللغة.
- `apps/web/src/WirdMascot.tsx`, `WirdMascot.css`, `WirdRoleHero.tsx`, `WirdEmpty.tsx`: الشخصية وحالاتها؛ لا تُدّعى حركة أطراف مستقلة دون طبقات Raster حقيقية.
- `apps/web/src/LiveMushafPanel.tsx` و`apps/web/src/styles/*`: قارئ المصحف، ألوانه، أدواته، حالات المزامنة.
- `apps/web/src/LearningModulesPage.tsx`, `LearningLoopPanel.tsx`, `AdminOperationsCenter.tsx`, `components/ProfileAcademicPanel.tsx`: التعلم، مركز التشغيل، البروفايل.
- `apps/web/src/bottom-sheet-standard.css`, `apps/web/public/internal-nusuk-theme.css`, `apps/web/src/design-system.css`: الأسطح/الدارك/اللايت/الشيتات/الخطوط والمسافات.
- `apps/web/scripts/*contract.test.mjs` والـPlaywright live scripts و`.github/workflows/live-production-role-mushaf.yml`: اختبارات العقود ومصفوفة الأدوار واللقطات.
- `docs/implementation-plans/` و`docs/evidence/`: خطة التنفيذ ونتيجة كل بند وروابط/بصمات الأدلة.

## خطة التنفيذ والاختبارات

### 1. Shell / AppBar / Drawer / الإشعارات / اللغة / الأرقام
- أضف Brand وِرد إلى AppBar الداخلي فقط، وحافظ على ترتيب الصورة/الجرس/اللغة وعدم عرض التاريخ والوقت.
- اجعل اللغة اختيارًا صريحًا بقائمة عربية/English بدل التبديل الفوري، مع إغلاق القائمة عند Escape/اختيار اللغة.
- صغّر notification popover وثبّته أسفل الجرس داخل حدود الشاشة، بعنوان وحالة loading/error/empty وقائمة مقروءة.
- أصلح بطاقة هوية المستخدم بالاسم واليوزرنيم والدور، واجعلها رابط الملف الشخصي؛ افصل تغيير الصورة عن رابط الملف وأبعد زر الكاميرا عن مساحة الصورة.
- أكمل وجهات القائمة حسب الدور، وتأكد من عدم قص النصوص وعدم عرض أدوات تشغيل/إصدار داخلية للمستخدم.
- اختبر اللغة/الاتجاه والأرقام والتواريخ والجرس والقائمة عند 390 و1440، Light/Dark، وEscape.

### 2. Tokens / Typography / Cards / Dark mode / Mascot
- طبّق قيم نُسك الموثقة أعلاه على المساحات الداخلية فقط؛ سجّل كل قيمة ومصدرها في جدول token source داخل تقرير الأدلة. لا تغيّر اللاندنج.
- قلّل ارتفاع/عرض الكروت وفق المحتوى، واصلح المحاذاة والتباين.
- راجع مفاتيح theme/reminders في drawer كعناصر إعدادات واضحة، مع حالة مفعّل/متوقف.
- حسّن حالات التحميل/الفراغ/الخطأ باستخدام الشخصية الحالية وحاويات مناسبة، مع reduced-motion.
- **بوابة أصول:** الأصول الحالية Raster مسطحة؛ لا نرسم بديلًا بالكود. إذا لم توجد ملفات طبقات شفافة بالريبو فلا يمكن إثبات تحريك اليد/الشريط/العين استقلاليًا، ويُسجل هذا كبند معطّل بدل تمويه حركة الصورة كلها على أنها حركة أجزاء.

### 3. Student
- تأكيد ترتيب التحية والهيرو ثم الحصة ثم ورد اليوم، وإزالة الارتفاعات/الفراغ والقص.
- إصلاح صفحة التعلم لتعرض هيكل تحميل/فراغ/خطأ، وتقسيم المحتوى الطويل إلى وجهات مركزة مع إبقاء وظائفه.
- إبقاء مدخل الشات ظاهرًا من القائمة، وعرضه بكامل مساحة العمل مع سجل قابل للتمرير وحقل ثابت أسفل الشاشة فوق nav.
- إصلاح تباين المصحف وأزرار القفل/التنقل/الزوم/اختيار الموضع، والتحقق من صدق حالة الاتصال دون ادعاء مزامنة عند انقطاعها.
- اختبر طالبًا على 390 و1440، Light/Dark، وحالة مصحف مفتوح/مغلق، وحالة التعلم الفارغة.

### 4. Teacher
- إزالة تكرار إحصائيات/حصص الرئيسية، وإظهار عدد التأجيلات كرقم حقيقي.
- تنظيف واجهة التعلم من أي نصوص داخلية، وإضافة وصول واضح للمصحف إذا كان متاحًا في سياق حصة حقيقي؛ وإلا حالة قريبة مصممة.
- توحيد الطالب المختار في تفاصيل الحصة والنماذج التابعة لها من sessionId واحد.
- توحيد كل النماذج على Bottom Sheet من أسفل الشاشة بعرض كامل، scroll داخلي، close/cancel، حالة disabled حقيقية، وترك nav ظاهرًا؛ النموذج المزدحم ينتقل لصفحة.
- تعديل المواعيد: إما مسار فعلي مدعوم، أو حالة «قريبًا» واضحة بلا رابط مسدود أو خطأ خام.
- اختبر تعارض السياق، form disabled/loading, Escape/cancel, nav visibility, 390/1440, Light/Dark.

### 5. Admin
- ترتيب الهوم: التحية/الملخص أولًا، ومنع زر مركز التشغيل العائم من تغطية المحتوى.
- إخفاء النصوص/الإصدار الداخلي من drawer، واستكمال وجهات المستخدمين/الطلاب/المعلمين دون تكرار.
- الشات: إظهار composer فقط إذا كان عقد الإرسال الحالي يسمح للأدمن وبالعلاقة الموثقة؛ وإلا إظهار واجهة تواصل صادقة ومحددة مع بيان أن إرسال الأدمن محجوب بسياسة الخادم، لا إنشاء API أو RLS جديد.
- جعل أحداث التقويم القابلة للتفاصيل قابلة للضغط وتوجيهها إلى SessionDetailRoute مع sessionId نفسه، وإتاحة المصحف من تفاصيل الحصة.
- إصلاح شيت إضافة الحساب والحدود/الشفافية/المقبض.
- اختبر 390/1440 وLight/Dark وclick-through للتقويم وتفاصيل الحصة.

### 6. Shared states / Bottom Sheets / regression
- وحّد أنماط loading/empty/error/coming-soon دون رسائل خام.
- أصلح التباين في الأسطح الداكنة والفاتحة والحدود.
- اختبارات عقود مستقلة لكل مجموعة، ثم `pnpm --dir apps/web run check` و`pnpm --dir apps/web run build` وفق أوامر CI الفعلية. لا تُحسب skipped أو blocked نجاحًا.

### 7. PR / Live QA / closeout
- PR واحد من هذا الفرع، لا merge قبل نجاح CI وbuild وGitGuardian وفحوص exact-head.
- بعد الدمج، انتظر Cloudflare auto-deploy؛ تحقق من SHA الحي واسم bundle وHTTP للصفحات.
- شغّل لقطات 390 و1440 لكل دور، Light/Dark، chat، drawer، sheets، Mushaf. احفظ صورًا فعلية وأدلة JSON.
- أنشئ مقارنة جانبية متساوية العرض والمود مع مصدر Nusuk موثق؛ ميّز أصول المتجر الترويجية عن لقطات التطبيق الداخلية.
- parityStatus يظل `not_signed_off` حتى مراجعة بوس واعتماد المالك.

## Review focus (مدخلات يجب أن تغطيها الاختبارات)

1. Arabic RTL / English LTR مع أرقام وتواريخ مختلطة واتجاه URL/username.
2. 390px مع أسماء/عناوين طويلة وحواف safe-area وdrawer/popover/sheet.
3. Dark mode مع مصحف مفتوح ومحتوى فارغ/تحميل ونص ثانوي.
4. عدم وجود student-teacher assignment أو جلسة صالحة؛ يجب ألا يظهر شات إرسال أو مصحف مزامن كاذب.
5. ميزة غير متاحة أو API فاشل؛ تعرض حالة مصممة ولا خطأ خام ولا action dead-end.

## سجل البنود الـ29 (يُحدّث بالأدلة بعد التنفيذ)

- [x] 01 AppBar brand / controls / no date-time
- [!] 02 mascot independent hand/scarf/eye animation from approved assets
- [x] 03 anchored notification dropdown and empty state
- [x] 04 explicit language choice and complete spacing/translations
- [x] 05 bidi and localized numbers/dates/times
- [~] 06 compact cards and correct alignment
- [~] 07 Nusuk-sourced typography/color scale and source table
- [x] 08 complete, unclipped role drawer
- [x] 09 drawer identity card and direct profile route
- [x] 10 theme and reminder settings pattern
- [x] 11 avatar/camera and duplicate profile data
- [x] 12 profile social/video/playlist tabs
- [x] 13 student home hierarchy and daily Wird card geometry
- [~] 14 learning route states and short focused pages
- [x] 15 student/teacher full-screen ChatGPT-style chat
- [!] 16 Mushaf dark contrast, close, navigation, zoom, truthful sync
- [~] 17 teacher waiting state dark contrast
- [~] 18 teacher duplicate stats and numeric postponement badge
- [x] 19 teacher learning clean user copy and Mushaf entry
- [x] 20 session/student context consistency
- [x] 21 consistent Bottom Sheets and working disabled/close/cancel behavior
- [x] 22 schedule edit supported flow or designed coming-soon
- [x] 23 admin home hierarchy and floating operations control
- [x] 24 admin drawer no internals + users/students/teachers destinations
- [!] 25 admin chat composer subject to existing backend permission
- [~] 26 clickable admin calendar sessions → details → Mushaf
- [x] 27 add-account sheet geometry
- [~] 28 shared mascot loading/empty/error states
- [x] 29 accessible dark/light surfaces, borders and contrast

## Known blockers at plan time

- No independent mascot layers exist in the documented approved runtime assets; must locate a layered/transparent source asset before claiming item 02.
- Current authenticated chat write contract is student↔teacher only; admin send permission is not established, so item 25 cannot expand server permissions in this batch.
- Current captured Nusuk store screenshots are not raw internal app screenshots and exist only at 390px; true 1440px internal screen comparison needs a valid source capture. No parity sign-off without it.
- Current Desktop Commander device is offline; local command execution is unavailable in this session. CI/Actions remains the verification route; any non-run local verification must be stated.


## CI scope correction — 2026-12-22

The first PR event showed the live production QA job as `skipped` because this new owner-authorized branch was not yet included in the workflow allowlist. The allowlist and its `owner_ui_ux_only` detector were updated on this same branch so the next exact-head run uses the read-only UI/UX scope and does not execute class/session write scenarios. The skipped first run remains skipped; it is not a pass.


The first exact-head build exposed a 566-byte compressed CSS budget overage from additive overrides. The follow-up reduces the CSS by reusing the existing notification surface and removes the extra shell override block; this is intended to preserve the 40,650-byte initial CSS gzip budget rather than raising it.


## CI diagnosis and correction — 2026-12-22 18:02 EET follow-up

The exact-head run for `2af5904346ebb6d13d5043a5f825a6ddd2cbe763` completed `vite build` successfully; the initial bundle budget was within limits (JS gzip 203.42 KB / 210 KB, CSS gzip 39.68 KB / 40.65 KB). Both `npm run check` and the live validation job failed at the same `scripts/smoke-check.mjs:40` assertion: the admin drawer must render `<ReleaseHealth enabled={user.role==='admin'}/>` inside the drawer and the component must remain static (not fixed). The prior change removed the component entirely, violating the existing invariant. Correction: restore the component inside the drawer, reduce it to a public-safe “Application available / التطبيق متاح” status, and remove version, SHA, and backend diagnostic output. The focused owner shell test now asserts this exact behavior. This is a test-contract correction, not a waiver; next exact-head CI is required.


A second exact-head run confirmed the drawer-placement assertion was resolved but exposed the next existing smoke contract at `scripts/smoke-check.mjs:39`: the safe status copy must remain `Static app OK` / `الواجهة سليمة`. The public-safe replacement had used different wording. Updated the component to retain the established safe status wording while still removing all version/SHA and backend details. Build and validation must be re-run on the resulting latest head; earlier runs are not evidence for it.


A third exact-head check found the legacy language assertion at `scripts/smoke-check.mjs:209` still required immediate `setLanguage(value=>value==='ar'?'en':'ar')`, which conflicts with the owner's explicit language picker requirement. Replaced that assertion with checks for both explicit `setLanguage('ar')` and `setLanguage('en')`, the accessible popover, and the selected-state attributes. No language behavior was reverted. Latest CI must validate this updated contract.


The next check exposed an additional stale shell assertion at `scripts/smoke-check.mjs:252`: it looked for the legacy positive `translateX(105%)` transform even though the effective drawer CSS in the current cascade is a left-side drawer hidden with `translateX(-110%)` and opened with `translateX(0)`. Updated the assertion to verify the actual fixed left drawer closed/open transforms. This preserves the intended drawer interaction and removes a contradictory legacy check. The latest head requires a fresh complete CI run.


## إقفال الأدلة — 2026-12-23

تم تحديث حالات البنود بناءً على الأدلة الحية والاختبارات على `c1dbfecbe2de8a95b751801b4b34742f203e9fbf`. السجل التفصيلي وتصنيف `قريت/اختبرت/شفت حي` وأسباب البنود الجزئية والمحجوبة في `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`. حكم diff #343 في `docs/evidence/pr343-diff-review-2026-12-23.md`.

**الحالة الحالية: 19 مثبتة / 7 جزئية / 3 محجوبة.** البنود التي أُقفلت من الجزئية بالدليل في هذه المراجعة: 10، 11، 19، 22. لا يُدّعى توقيع مطابقة نُسك.
