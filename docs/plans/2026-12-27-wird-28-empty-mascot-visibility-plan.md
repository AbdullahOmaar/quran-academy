# خطة دفعة WIRD-28 — ظهور شخصية الحالة الفارغة

التاريخ: 2026-12-27
الأساس: `main` عند `e4600d597a381906765111f9af63fc4a9bb2cfd6`
الفرع: `fix/wird-28-empty-mascot-visibility-2026-12-27`

## نتيجة فحص ما بعد #421
- GitHub Deploy run `52072892169`: SUCCESS على SHA `e4600d597a381906765111f9af63fc4a9bb2cfd6`.
- GitHub TypeScript build run `52072892170`: SUCCESS (46/46).
- GitHub live-filled-demo run `52072942801`: SUCCESS.
- GitHub post-deploy `live-production-qa` run `52073261065`: SUCCESS (26 successful steps). خطوة التقاط الحالات الطبيعية WIRD-14/WIRD-28 كانت SKIPPED؛ لا يوجد دليل على خطأ backend طبيعي. تبقى #14/#28 PARTIAL.
- Cloudflare Pages production deployment `e998dce6-5a51-4718-8071-b06a18b47ea1`: build/deploy SUCCESS، commit exact match أعلاه.
- لا تغيير تصنيف الخريطة: 20 PROVEN / 7 PARTIAL / 2 BLOCKED؛ Nusuk `not_signed_off`.

## البند المختار ولماذا
**WIRD-28 — ظهور الماسكوت في حالة الفراغ.** سجل الخريطة يذكر أن empty mascot لم يظهر في لقطات حالة التعلم الفارغة رغم وجود مكوّن approved empty pose. هذا عيب UI قابل للإصلاح والاختبار محليًا دون الحاجة إلى #06/#07/#11 أو جلسة مالك أو بيانات إنتاج. لن ندّعي إغلاق البند؛ غياب natural backend error يظل فجوة مستقلة.

## الفحص والخطة
1. فحص تنفيذ الماسكوت وCSS الداخلي واختبار عقده؛ المصدر المعتمد الحالي فقط، لا رسومات من الصفر.
2. إصلاح عرض/مزج pose الحالة الفارغة كي يظل واضحًا في خلفيات الثيم الفاتح والداكن، مع الحفاظ على أبعاد portrait وعدم تغيير landing.
3. إضافة اختبار عقدي يمنع إخفاء pose أو مزجه بما يطمس الرسم، ويتحقق من wrapper/visibility وreduced-motion.
4. تحديث سجل الـ29 في نفس PR مع توضيح أن هذا إصلاح UI واختبار مصدر، وليس دليل backend طبيعي أو ترقية #28.
5. تشغيل الاختبارات المستهدفة، validate، GitGuardian، buildين، وlive-production-qa على SHA واحد. لا merge قبل SUCCESS الخمسة.
6. بعد الدمج: تحقق من merge SHA، حذف الفرع بعد التحقق، Cloudflare deployment، version.json والهوم/login، وفحص 390/1440. لا production writes/deletes.

## حدود
- لا مساس بـ#06/#07/#11، ولا PR منفصل لطبقة رصد ما بعد الدمج.
- لا إنتاج writes/deletes، ولا sessions أو class lifecycle.
- لا تعديل landing أو التسعير أو صلاحيات أو schema/RLS أو الأسرار.
- Bottom Sheet contracts، أسعار الأدمن الديناميكية، و«قريبًا» للميزات النائمة تبقى دون تغيير.
- PR #200 مؤجل وغير ملموس.
