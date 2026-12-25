# تسليم الأدلة البصرية وإقفال خريطة الـ29 — 2026-12-23

## الحكم

- PR #350 مدمج في `main` عبر `daf592d54a30213473235bb016f7df9b948e358e`.
- هذا التحديث توثيقي فقط؛ لا يغيّر كود التطبيق ولا يكتب بيانات إنتاج.
- بعد فحص الأرتيفاكت الحي على `c1dbfecbe2de8a95b751801b4b34742f203e9fbf` ومقارنته بـ`b7bec1be05193998288b1739ee001265968f2ee0`، أُقفل #19 بدليل حي جديد.
- الحالة المحدّثة بعد دليل #22 (عقد المصدر واختباره) مع إبقاء #17 جزئيًا: **18 مثبتة بالدليل / 8 جزئية / 3 محجوبة حاليًا**. دليل #17 محلي Preview فقط ولا يحقق قبول حالة الانتظار على الإنتاج.
- مقارنة نُسك 390 تظل **`not_signed_off`**؛ لا Pixel parity ولا اعتماد مالك.

## مصدر الدليل والربط بالإنتاج

### PR #350

- PR: https://github.com/AbdullahOmaar/quran-academy/pull/350
- Merge commit: `daf592d54a30213473235bb016f7df9b948e358e`
- PR head: `48160b76138799757e7922fb740eec974fbe0a65`
- Artifact PR #350: `17621376912` — `responsive-profile-visual-proof`، 42.8MB تقريبًا.
- Workflow run: https://github.com/AbdullahOmaar/quran-academy/actions/runs/51232241565
- كل خطوات build والالتقاط في هذا الـrun نجحت، لكن لقطات `live-390/` و`g3-live-desktop-english/` داخله تشير إلى `http://127.0.0.1:4173`، لذلك تُصنّف **Preview/fixture** ولا تُستخدم كدليل إنتاج حي.

### دليل الإنتاج المستخدم لإقفال #19

- Artifact: `17617760228` — `live-production-role-mushaf-c1dbfecbe2de8a95b751801b4b34742f203e9fbf`.
- Workflow run: https://github.com/AbdullahOmaar/quran-academy/actions/runs/51222370133
- Head SHA: `c1dbfecbe2de8a95b751801b4b34742f203e9fbf`.
- `live-filled-demo-390/summary.json` و`live-role-screen-matrix/summary.json` يحددان الأصل `https://wirdacademy.pages.dev`، ومصادقة Supabase للأدوار، والتفاعل الفعلي لفتح المصحف.
- للمعلم: المسار يبدأ من `/teacher?tab=calendar`، ويحدد نفس `lessonId` الذي يظهر في ملخص الحصة، ثم يسجل `mushafOpen.status=passed` مع `real_pointer_click`، وعرض صفحة المصحف، و`writes=none` و`wordBroadcasts=none`.
- صور التسلسل: `live-filled-demo-390/teacher-calendar-sessions-ar-390.png`، `teacher-wird-026-lesson-live-390.png`، `teacher-mushaf-open-live-390.png`.
- مقارنة GitHub بين SHA `c1dbfec...` و`b7bec1be...` تُظهر أن الملفات المتغيرة كانت Workflow ووثائق فقط؛ لا توجد ملفات تطبيق متغيرة. لذلك دليل المسار الحي صالح لسلوك التطبيق الذي بقي منشورًا على باندل `index-DKm5qa8U.js`.
- حدود مهمة: هذا يثبت فتح المصحف في سياق تعلم المعلم؛ لا يثبت المزامنة بين جلستين، ولا دورة حضور/تقييم/واجب كاملة.

### تشغيل الإنتاج وحدوده

في run `51222370133`:
- نجاح: انتظار SHA الإنتاج والباندل، الهوم/اللوج إن، الباقات، لقطات الأدوار المصادق عليها 390 و1440، تدقيق 70 مسارًا، نهاية السكرول، مقارنة نُسك الاتجاهية، وBottom Sheets.
- `SKIPPED`: إعادة استخدام/إنشاء حصة ودورة حياتها، التحقق الحي التفصيلي للحصة والتقييم، ومزامنة كلمة المصحف بين حسابين. لا تُحسب هذه الخطوات نجاحًا.
- لا كتابة بيانات إنتاج في اختبار المصحف المقروء فقط.
- لا يُستنتج من نجاح run أن كل الـ29 بندًا مغلقة.

## خريطة البنود الـ29 — خط الأساس بعد الدليل الجديد

| # | الحالة | الدليل / الدين المتبقي |
|---:|---|---|
| 01 | مثبت | شريط التطبيق وترتيب عناصره موثقان في مصفوفة الأدوار الحية وعقد الشِل. |
| 02 | محجوب | الأصول Raster/pose sheets مسطحة؛ لا طبقات مستقلة معتمدة لتحريك اليد/الشريط/العين. |
| 03 | مثبت | عقد الإشعارات وقياسات الـpopover للأدوار؛ يبقى شريط التنقل ظاهرًا. |
| 04 | مثبت | اختيار اللغة واتجاه RTL/LTR مثبتان بعقود ولقطات الأدوار. |
| 05 | مثبت | تنسيق اللغة والأرقام/التواريخ موثق ضمن المسارات المغطاة. |
| 06 | جزئي | كثافة الكروت لا يمكن حسمها من صور نُسك الترويجية؛ يلزم مرجع شاشة داخلي خام ومماثل واعتماد المالك. |
| 07 | جزئي | جدول الألوان/الخطوط موجود، لكن لا يوجد مرجع داخلي خام يثبت القيم ولا توقيع مالك على tokens. |
| 08 | مثبت | Drawer الطالب والمعلم والأدمن ظاهر في الإنتاج عند 390 و1440؛ القائمة تفتح من صورة الحساب. |
| 09 | مثبت | بطاقة الهوية تفتح الملف الحقيقي؛ لا توجد صفحة وسيطة مكررة في المسار الموثق. |
| 10 | جزئي | Drawer حي للأدوار الثلاثة؛ تفضيلات الوضع الداكن/التذكير ظاهرة في الطالب والمعلم، لكن مصفوفة settings مكتملة لكل دور وحالة غير مثبتة. |
| 11 | جزئي | صورة الحساب وشارة الكاميرا ظاهرتان في Drawer؛ لا يوجد تدفق حي موثق لاختيار/التقاط/حفظ الصورة والصلاحيات. |
| 12 | مثبت | الملف الأكاديمي والحضور والاجتماعي وملفات الأعضاء موثقة في المسارات الحية. |
| 13 | مثبت | هوم الطالب وبطاقة الورد اليومي موثقان في لقطات الإنتاج. |
| 14 | جزئي | أُرشفت مصفوفة preview من 24 لقطة و72 توليفة (3 أدوار × 2 مقاسين × لغتين × ثيمين × 3 حالات). المصدر محلي `127.0.0.1:4173` وموسوم fixture؛ لا يثبت حالات إنتاج مصادقًا عليها، لذلك يظل البند PARTIAL. |
| 15 | مثبت | محادثة الطالب/المعلم وحقل الإدخال الثابت موثقان؛ لا يشمل ذلك صلاحية إرسال الأدمن. |
| 16 | محجوب | لا يوجد معرف جلسة مصحف معتمد لإثبات المزامنة بين حسابين؛ لا تُنشأ جلسات لهذا الغرض. |
| 17 | جزئي | PR #364، run `51339058180`، source SHA `635ae25022c8d91c3dba9140e3692aa8a14f8c64`: أربع لقطات انتظار المعلم Dark (عربي/إنجليزي × 390/1440)، contrast 13.11:1، دون runtime errors أو mutation requests؛ provenance يصنّف المصدر `local-preview-fixture` على `http://127.0.0.1:4173`. الدليل Preview بصري فقط، ولا يثبت حالة انتظار على الإنتاج؛ لذلك يظل PARTIAL. |
| 18 | جزئي | لا يوجد طلب تأجيل حقيقي غير صفري مثبت؛ لا تُصطنع بيانات لإظهار الشارة. |
| 19 | **مثبت حديثًا** | دليل إنتاج حي: تعلم المعلم ← الحصة نفسها ← فتح المصحف بتفاعل فعلي، على نفس `lessonId`، دون كتابة أو بث كلمات. |
| 20 | مثبت | سياق الحصة نفسه ظاهر للطالب والمعلم في قراءة فقط؛ لا يُدّعى اكتمال دورة التقييم/الواجب. |
| 21 | مثبت | مصفوفة Bottom Sheets للأدوار الثلاثة عند 390/1440؛ التمرير داخلي والتنقل السفلي ظاهر. |
| 22 | **مثبت (مصدر + اختبار عقد)** | `TeacherAvailabilityEditor` في `App.tsx` واختبار `wird-063-067-accessibility-contract.test.mjs` يثبتان مسارات التحميل/الحفظ/الخطأ/النجاح والتحقق من الجدول والفترات؛ لا يوجد حفظ أو تغيير بيانات إنتاج. هذا إثبات عقد المصدر، وليس ادعاء تفاعل حي مع محرر الإنتاج. |
| 23 | مثبت | مركز تشغيل الأدمن وبطاقاته ومدخل التشغيل موثق في لقطات الدور. |
| 24 | مثبت | Drawer الأدمن ووجهات التشغيل موثقان في الإنتاج. |
| 25 | محجوب | صلاحية إرسال رسائل الأدمن غير مثبتة في عقد الصلاحيات؛ لا تعديل API/RLS دون قرار المالك. |
| 26 | **مثبت** | تشغيل إنتاج حي بعد دمج #359 في run `51301879993`: لكل دور (طالب/معلم/أدمن) `calendarSessionId === lessonDetailSessionId === mushafSessionId` لنفس الحصة المعيّنة غير التجريبية، وعنوان التفاصيل يطابق صف التقويم، وفتح المصحف بتفاعل فعلي؛ `productionWrites:0`، مع لقطة 390×844 دائمة في `docs/evidence/2026-12-23/session-identity-390.png`. تقرير provenance: `docs/evidence/2026-12-23/session-identity-verification.md`. مزامنة Quran.ws بين حسابين تظل SKIPPED بقيد سر `LIVE_DEMO_MUSHAF_SESSION_ID` ولا تدخل في معيار هذا البند. |
| 27 | مثبت | Bottom Sheets الإضافة والتنقل والتمرير الداخلي موثقة. |
| 28 | جزئي | مكونات حالات الشخصية موثقة؛ لا توجد مصفوفة Live تجمع loading/empty/error لكل دور وثيم. |
| 29 | مثبت | تدقيق axe 390 ولقطات الثيمات/الأدوار موثقة؛ لا يُدّعى تشغيل axe حي عند 1440. |

**الحصيلة:** 18 مثبتة بالدليل (#01، #03، #04، #05، #08، #09، #12، #13، #15، #19، #20، #21، #22 بعقد المصدر والاختبار، #23، #24، #26، #27، #29)؛ 8 جزئية (#06، #07، #10، #11، #14، #17، #18، #28)؛ 3 محجوبة حاليًا (#02، #16، #25). لا تعني كلمة «مثبت» أن كل بند مثبت إنتاجيًا؛ نطاق كل دليل موضح في صفه.

## الصور الموجودة فعلًا والحكم البصري

كل المسارات التالية فُحص وجودها محليًا. تصنيف المصدر مذكور بجوارها؛ لا تُعامل Preview كأنها Live.

### Live production على باندل main `b7bec1be...`

- `/mnt/data/wird-postdeploy-home/live-home-ar-390.png` — هوم عربي 390: هرم بصري واضح، خدمات وباقات منشورة، والأسعار ظاهرة؛ الصفحة طويلة وتحتاج تمريرًا طبيعيًا.
- `/mnt/data/wird-postdeploy-home/live-home-en-390.png` — هوم إنجليزي 390: الهيكل متوازن وLTR واضح؛ أسماء الباقات وبعض تفاصيلها ما زالت بالعربية، أي أن التوطين ليس كاملًا.
- `/mnt/data/wird-postdeploy-home/live-login-390.png` — Login 390: ترتيب الحقول والزر واضح؛ قسم الدخول السريع/الحسابات التجريبية ظاهر، لذلك هذه لقطة تحقق وليست اعتمادًا لواجهة عميل نهائية.
- `/mnt/data/wird-postdeploy-home/live-admin-notifications-sheet-390.png` — Bottom Sheet الإشعارات 390: الشيت من أسفل، والـbottom nav ظاهر ولا يُغطى؛ الحقول واضحة، ويلزم استمرار اختبار التمرير الداخلي عبر القياسات المرفقة.
- `/mnt/data/wird-postdeploy-desktop/live-home-en-desktop-1440.png` — هوم إنجليزي 1440: توزيع hero والخدمات وثلاث الباقات متزن؛ تبقى أسماء الباقات بالعربية داخل واجهة إنجليزية.

JSON الحاكم للهوم/اللوج إن والشيت: `/mnt/data/wird-postdeploy-home/live-home-390.json`؛ يربط الدليل بـ`https://wirdacademy.pages.dev` وSHA المتوقع/المرصود `b7bec1be...` وباندل `/assets/index-DKm5qa8U.js` وحالة 200. هذا النطاق لا يثبت كل الأدوار.

### Live authenticated role evidence على SHA `c1dbfec...` (كود التطبيق لم يتغير حتى b7)

- `/mnt/data/wird-audit-c1dbfec/live-role-screen-matrix/drawer-student-mobile-390.png` — Drawer الطالب: الهوية والوجهات والتفضيلات ظاهرة؛ ترتيب القراءة واضح.
- `/mnt/data/wird-audit-c1dbfec/live-role-screen-matrix/drawer-teacher-mobile-390.png` — Drawer المعلم: الهوية والوجهات ومفاتيح الوضع الداكن والتذكير ظاهرة؛ كثافة القائمة أعلى من الطالب.
- `/mnt/data/wird-audit-c1dbfec/live-role-screen-matrix/drawer-admin-mobile-390.png` — Drawer الأدمن: وجهات التشغيل كثيرة لكنها مرتبة؛ لقطة الأدمن لا تعرض مجموعة التفضيلات نفسها.
- `/mnt/data/wird-audit-c1dbfec/live-filled-demo-390/teacher-calendar-sessions-ar-390.png` — تقويم المعلم 390: صفوف الحصص ظاهرة، لكن طول الصفحة يجعل التفاصيل الدقيقة صغيرة في لقطة كاملة.
- `/mnt/data/wird-audit-c1dbfec/live-filled-demo-390/teacher-wird-026-lesson-live-390.png` — تفاصيل الحصة: عنوان الحصة وهوية المعلم/الطالب واضحان؛ تظهر طبقة تسجيل خطأ تسميع، فلا تُستخدم وحدها لإثبات دورة التقييم.
- `/mnt/data/wird-audit-c1dbfec/live-filled-demo-390/teacher-mushaf-open-live-390.png` — المصحف: صفحة القرآن ظاهرة داخل سياق المعلم، والتنقل السفلي حاضر؛ طبقة خطأ التسميع/محتوى تفاصيل الحصة أسفلها تجعلها إثبات فتح لا لقطة نهائية نظيفة.

### مقارنة نُسك 390 — Live Wird مقابل مواد نُسك الرسمية

Artifact المقارنة: `17615818471`، run `51222370133`. مصدر وِرد هو Live Production عند 390؛ مصدر نُسك صور رسمية من Apple App Store وGoogle Play لكنها مواد متجر/ترويج، وبعضها يتضمن إطار هاتف أو تصميمًا تسويقيًا. الصور الأربع:

- `/mnt/data/nusuk-live-c1dbfec/student-light-390-official-nusuk-vs-wird.png` — الطالب فاتح: وِرد يعرض لوحة طالب فعلية منظمة؛ مرجع نُسك صورة هاتف/محفظة تسويقية، فلا توجد شاشة مكافئة.
- `/mnt/data/nusuk-live-c1dbfec/student-dark-390-official-nusuk-vs-wird.png` — الطالب داكن: تباين وِرد مقروء وبطاقاته متماسكة؛ مادة نُسك تعرض المصحف/مرافقة يومية ضمن تصميم متجر، لا واجهة طالب مماثلة.
- `/mnt/data/nusuk-live-c1dbfec/teacher-light-390-official-nusuk-vs-wird.png` — المعلم فاتح: بطاقة الحصة وإجراء فتحها واضحان؛ مادة نُسك «One Destination» إعلان ترويجي، وليست لوحة معلم.
- `/mnt/data/nusuk-live-c1dbfec/teacher-dark-390-official-nusuk-vs-wird.png` — المعلم داكن: تباين وِرد جيد، ومعلومات الحصة واضحة؛ مرجع نُسك لقطة ترويجية بهاتف، لا شاشة معلم مكافئة.

**الحكم البصري العام:** المقارنة مفيدة لاتجاه الهوية والتباين والهدوء البصري فقط. لا تثبت Pixel parity، ولا تغطي admin، ولا توجد شاشة نُسك خام مكافئة. `parityStatus=not_signed_off` حتى اعتماد المالك.

## ما لم يُغلق

1. لا يوجد مرجع داخلي خام من نُسك يحسم كثافة الكروت أو tokens (#06/#07).
2. لا يوجد إثبات settings مكتمل لكل الأدوار، ولا تدفق تغيير صورة/كاميرا حي (#10/#11).
3. #14 يظل PARTIAL: المصفوفة المؤرشفة Preview، وفحص الإنتاج الأخير غطى المسارات المصادق عليها فقط ولم يثبت loading/empty/error الحقيقي لكل دور.
4. #17 يظل PARTIAL: لقطاته Preview فقط ولا يوجد سجل انتظار إنتاجي.
5. #22 مثبت بعقد المصدر والاختبار فقط؛ لا يوجد تفاعل حي مستقل مع محرر الإنتاج.
6. لا توجد مصفوفة Live كاملة لحالات الشخصية (#28).
7. مزامنة كلمة المصحف بين حسابين وصلاحية إرسال الأدمن والأصول المتحركة ما زالت محجوبة (#16/#25/#02).

## حدود التنفيذ

- لا كود منتج، لا migrations، لا RLS، لا env، لا أسعار، لا جلسات جديدة، ولا كتابة إنتاجية.
- نُسك يظل المرجع الجاهز؛ لا تصميم من الصفر.
- كل النماذج Bottom Sheet من أسفل الشاشة مع بقاء bottom navigation ظاهرًا؛ الزحام الشديد يتحول إلى صفحة.
- الأسعار والباقات تظل ديناميكية من الأدمن.
- PR #200 لم يُلمس.
- لا يبدأ تطوير UI/UX قبل اعتماد المالك لمراجعة نُسك.



## ملحق قراءة ما بعد #372 — 2026-12-24

- PR #372 مدمج على `4c2cde60b0c6695a8adde42f0c655b39beeeb7d7` ونشر Cloudflare Pages production `7b14eafd-12a1-4843-be5c-24d6a5b30a48` نجح بكل المراحل.
- TypeScript build `51635337733` وlive-filled-demo `51635374922` وpostdeploy live-production-qa `51636006433` انتهت SUCCESS.
- WIRD-28: أضيفت 36 لقطة على 390/1440؛ loading/error client-side read-only fault injection، لذلك #28 PARTIAL.
- Bottom Sheets: نجاح أدوار الطالب/المعلم/الأدمن عند 390/1440؛ شريط التنقل يبقى ظاهرًا والتمرير داخلي.
- Public plans: قراءة RPC `public_academy_plans` (HTTP 200) أثبتت القيم الحالية من إعدادات الأدمن: 8 حصص = 40 USD، 12 = 55 USD، 16 = 70 USD؛ تحرير الأسعار `owner_blocked_owner_financial_scope` ولم يتغير أي سعر/باقة/اشتراك.
- #18: تأجيل الحصة `BLOCKED-OWNER` قبل التفاعل لأن `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` و`LIVE_DEMO_POSTPONEMENT_SESSION_ID` غير موجودين؛ لا سجل غير صفري مثبت، ولا كتابة.
- #14/#17/#28 تبقى PARTIAL؛ مزامنة المصحف بين حسابين محجوبة بغياب `LIVE_DEMO_MUSHAF_SESSION_ID`.
- نُسك يبقى `not_signed_off` لأن المرجع صور متجر رسمية وليس raw in-app captures.
- الخريطة لا تتغير: **18 مثبتة / 8 جزئية / 3 محجوبة**. #10/#11/#18 تظل جزئية؛ لا تغيير لـ#22 أو #200.
- القراءة التفصيلية والأرتيفاكتات: [post-372-readback-2026-12-24.md](post-372-readback-2026-12-24.md).


## ملحق القراءة الحية بعد #373 — 2026-12-24

- PR #373 مدمج على `71a002d0a787b62b9ebb46339b4e8731a9016b1d`؛ أضاف دليلًا حيًا للدرج/الأفاتار دون تعديل product runtime أو CSS.
- Run `51649490949` نجح على الإنتاج المطابق، والباندل `/assets/index-BGMXyEro.js`.
- #10: 24 حالة Drawer/settings (3 أدوار × لغتين × ثيمين × مقاسين)؛ الثيم استُعيد محليًا، والتذكير لم يُفعّل. يبقى PARTIAL.
- #11: ست حالات فتح/إلغاء file picker (3 أدوار × 390/1440)، دون ملف أو upload أو production mutation. يبقى PARTIAL لغياب upload/save/reload.
- #18: لا `LIVE_DEMO_POSTPONEMENT_SESSION_ID` ولا write opt-in؛ لا سجل غير صفري مصرح به مثبت. يبقى PARTIAL / BLOCKED-OWNER.
- #14: ستة مسارات تعلم مصادق عليها نجحت (3 أدوار × 390/1440)، لكن حالات loading/empty/error الكاملة غير مثبتة. يبقى PARTIAL.
- #17: التشغيل السابق تخطّى quick-access capture لعدم إدراج الفرع في شرطه. أُدرج الفرع الآن لتشغيل التقاط demo-only قراءة فقط، مع تصنيف `BLOCKED-OWNER` لأن `visibleRealSessionRows=0`؛ لا حصة أو رابط اجتماع يُنشأ. يبقى PARTIAL حتى يقدّم المالك جلسة حقيقية معيّنة.
- #28: run `51658843106` / artifact `17798605537` التقط 36 صورة (3 أدوار × ثيمين × 3 حالات × 390/1440)، مع `productionWrites=0` و`productionDeletes=0` وبدون page errors. استدعاءات `academy_visible_people` POST هي RPC قراءة فقط، وحالات error تستخدم fault injection مضبوطًا؛ لا يثبت ذلك حالات backend طبيعية. يبقى PARTIAL.
- WIRD-22: الربط النشط مخوّل ومثبت بـGETs على الجداول الثلاثة في artifact `17798531375`؛ فشل المسار كان من full-page reload/session-restore race، لا من غياب الربط. الفاحص الحالي يستخدم SPA navigation وroute-remount، ولا يُرقّى دليل محرر التوافر قبل أرتيفاكت 390/1440 ناجح.
- مقارنة نُسك الحالية run `51649490949` / artifact `17793128917`: أربع مقارنات 390 اتجاهية من أصول متجر رسمية، لا raw in-app screens؛ `parityStatus=not_signed_off`.
- القراءة التفصيلية والخريطة المسماة: [post-373-readback-2026-12-24.md](post-373-readback-2026-12-24.md).
- الحصيلة لا تتغير: **18 مثبتة / 8 جزئية / 3 محجوبة**؛ #200 لم يُلمس.

- **WIRD-22 — الربط النشط مثبت:** run `51659422447` / artifact `17798531375` يثبت `profiles` صفًا واحدًا، و`academy_memberships` صفًا نشطًا بدور `teacher`، و`teachers` صفًا واحدًا؛ الجلسة المحلية موجودة والمستخدم مطابق. `writeCount=0` و`pageErrors=0`. إعادة تحميل المستند كانت تعيد `/login` بسبب race في استعادة الجلسة؛ فاحص WIRD-22 استُبدل فيه full reload بـSPA navigation وroute-remount. الربط لم يعد مانع مالك؛ إثبات واجهة التوافر الحي ما زال ينتظر التشغيل المصحح.


- **WIRD-22 — مانع ربط حساب المعلم:** run `51656466163` / artifact `17796942320` أثبت Auth HTTP 200 وهوية حساب الاختبار، لكن فتح `/teacher` أعاد التوجيه إلى `/login`؛ لا وصول إلى بطاقة المعلم أو محرر التوافر، مع `writeCount=0` و`pageErrors=0`. النسخة الأولى من الفاحص لم تصنف redirect التفويض كمانع مالك؛ عُدّل الفاحص لانتظار نتيجة التوجيه وتصنيفها `owner_blocked_missing_linked_teacher_account`، ويعاد تشغيله.


---

## الحالة الحاكمة بعد #376 — 2026-12-25

هذا الملحق أحدث من كل أعداد الخريطة والقراءات السابقة في الملف، ويعتمد على artifacts post-deploy على SHA الإنتاج المطابق.

### خريطة الـ29

**18 مثبتة / 8 جزئية / 3 محجوبة.**

- **#22 PROVEN:** Artifact post-deploy رقم `17852503878` من run `51797261916` يثبت أن SHA المتوقع والمنشور هو `6c330d3429ffc4796021e1ee8165f8178d25a976`، والباندل `/assets/index-OdVIUiqZ.js` HTTP 200. حساب المعلم المصادق مرتبط وroute مخوّل؛ GET `teacher_availability` رجع 200 أربع مرات عند 390×844 و1440×1000؛ تعديل المسودة محلي فقط، وroute-remount أعاد baseline fingerprint نفسه؛ `writeRequests=[]` و`writeCount=0` ولا أخطاء صفحة. هذا يحقق قبول WIRD-22 الموثق.
- **#28 PARTIAL:** Artifact `17853178722` من نفس run يحتوي 36 لقطة حية (3 أدوار × ثيمين × 3 حالات × 390/1440)، مع تطابق SHA والباندل و`productionWrites=0` و`productionDeletes=0` وبدون page errors. provenance يصرّح أن empty/error تستخدم client-side read-only fault injection؛ ليست حالات backend طبيعية ولا اعتماد مالك، لذلك لا ترقية.
- **#14 PARTIAL:** route audit والمصفوفة المصادقة نجحت، لكن اكتمال حالات backend الطبيعية لكل loading/empty/error لم يثبت.
- **#17 PARTIAL / BLOCKED-OWNER:** quick-access teacher waiting capture متخطٍ؛ لا توجد جلسة حقيقية معيّنة معتمدة للمعلم. لا إنشاء حصة أو رابط اجتماع.
- **#02/#16/#25 تبقى محجوبة** كما هي؛ لا دليل جديد يغيّرها.
- بقية العناصر تحافظ على تصنيفاتها السابقة؛ لم تتم ترقية أي بند آخر.

### دليل النشر والأدوار

- PR #376 merged على `6c330d3429ffc4796021e1ee8165f8178d25a976`؛ branch حُذف تلقائيًا بعد الدمج.
- Deploy run `51796878410` SUCCESS على SHA الدمج نفسه.
- Live filled demo run `51796908505` SUCCESS؛ تحقق الهوم واللوج إن والباندل والباقات الحية. لقطات الهوم/اللوج إن موجودة عند 390، والهــوم الإنجليزي عند 1440.
- Post-deploy role/mushaf run `51797261916` SUCCESS، outcome `passed_with_external_dependencies`.
- Artifact الأدوار `17853697422`: roles 390/1440، route audit، learning route audit، Bottom Sheets، end-scroll وauthenticated role sessions SUCCESS.
- Artifact Nusuk `17853765990`: أربع مقارنات اتجاهية من مواد متجر Apple/Google الرسمية، `parityStatus=not_signed_off`. لا raw in-app parity ولا اعتماد مالك.

### ما لم يُنفذ / قيود المالك

- `LIVE_DEMO_MUSHAF_SESSION_ID` و`LIVE_DEMO_POSTPONEMENT_SESSION_ID` ما زالا blocker؛ دورة الحصة/الحضور/التقييم/الواجب ومزامنة المصحف بين حسابين لم تُنفذ في هذه الدفعة.
- تحرير الأسعار محجوب بنطاق مالي للمالك؛ لا تعديل على أي باقة أو سعر.
- لا كتابة/حذف/تنظيف بيانات إنتاج، لا migrations، لا تغييرات secrets أو schema/RLS، ولا جلسات جديدة.
- PR #200 مؤجل ولم يُلمس.



---

## تحديث خريطة الـ29 بعد #377 — دليل ما بعد النشر (2026-12-25)

**19 مثبتة / 7 جزئية / 3 محجوبة.** التغيير الوحيد في العدّاد هو ترقية #10 بعد فحص artifact حي كامل على SHA `4b085e7e854a583e7476b33259ab602f99b1c827`.

- **#10 PROVEN:** Post-deploy run `51802546737`, artifact `17855700800`, folder `live-role-screen-matrix`: 24 لقطة و24 JSON لمصفوفة Drawer/Settings الحية (3 أدوار × لغتين × ثيمين × 390/1440)، إضافة إلى 6 ملفات تلخيص (كل دور × viewport). كل حالة تبدأ والدرج مغلق، ويفتح من avatar، ويختبر معاينة الثيم محليًا ثم يستعيد قيمة localStorage الأصلية، ويغلق بـEscape وبزر الإغلاق دون تغيير route. جميع الحالات تسجل `themePreviewRestored=true` و`reminderActivation=not-exercised-no-permission-or-scheduling`; أخطاء التشغيل صفر. لم يُضغط التذكير ولم تُطلب صلاحية أو جدولة. admin مشمول بنفس الاختبار؛ لا نفترض تكافؤًا غير موجود، بل نثبت عناصره الفعلية.
- **#14 PARTIAL:** نفس run/artifact يثبت 6 مسارات تعلم مصادق عليها (3 أدوار × 390/1440)، 6 screenshots، accordion open/close، نهاية الصفحة، zero writes/deletes، و390px clearance غير سالب. لكنه لا يثبت مصفوفة backend طبيعية مكتملة loading/empty/error؛ لذلك لا ترقية.
- **#17 PARTIAL / BLOCKED-OWNER:** لا حصة حقيقية معيّنة للطالب أو المعلم؛ waiting-state الخاص غير قابل للإثبات. لم تُنشأ جلسة أو وصلة اجتماع.
- **#18 / P-3A-12 BLOCKED-OWNER:** Artifact `17855458473` يحتوي `p3a12-390` بأربع لقطات Student/Admin على 390×844، لكن summary يصرّح `passed_fixture` و`origin=http://127.0.0.1:4173`. Live step في run `51802156402` انتهى `BLOCKED-OWNER` لغياب `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` و`LIVE_DEMO_POSTPONEMENT_SESSION_ID`. لا كتابة/قرار تأجيل إنتاجي. لا يوجد canonical Ous P-3A-12 record في نتائج Notion/Linear؛ لم يتم تعديل سجل آخر بديلًا عنه.
- **#28 PARTIAL:** لا capture طبيعي جديد؛ الدليل السابق 36 حالة يستخدم client-side fault injection للـempty/error، فلا يثبت backend states الطبيعية.
- **#06/#07/#11 تبقى PARTIAL**؛ #02/#16/#25 تبقى BLOCKED. #200 لم يُلمس. Nusuk `not_signed_off`.

### المراجع الدقيقة
- Build main `51802129091` SUCCESS؛ deploy `51802129113` SUCCESS؛ live filled-demo `51802156402` SUCCESS؛ post-deploy role QA `51802546737` SUCCESS.
- Live 390 home/login/pricing artifact `17854323452`; live desktop role matrix `17854931903`; public desktop home `17854911996`.
- WIRD-14 live route evidence and Drawer/Settings proof are in `17855700800`; Nusuk official-store comparison remains directional only (`parityStatus=not_signed_off`).

لا production writes/deletes، لا migration/schema/RLS/secrets، لا تعديل أسعار أو إنشاء جلسات أو cleanup.
