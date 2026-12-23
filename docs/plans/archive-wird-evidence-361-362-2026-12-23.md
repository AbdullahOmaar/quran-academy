# أرشفة أدلة #361 و#362 — 2026-12-23

## الحالة والحكم
- #363 ما زال Draft؛ الأرشفة لم تُلتزم بعد.
- بند #14: **PARTIAL** حتى تصبح صور 390 وJSON وSHA256SUMS وprovenance ملتزمة على الفرع.
- خريطة 29: **18 مثبتة / 8 جزئية / 3 محجوبة**.
- Nusuk: **not_signed_off**؛ لقطات المقارنة والتشخيص لا تعني اعتماد parity.
- لا تُرفع أي حالة قبل وجود الدليل الملتزم ومراجعته.

## خطة التنفيذ
1. workflow على نفس البرانش، بصلاحية `contents: write` فقط.
2. تشغيله بـ`push` مقيد باسم برانش الأرشفة وبمسار ملف workflow فقط؛ commit الأرشيف يغير `docs/evidence/**` ولا يطابق paths، فيمنع loop. GitHub Actions bot commit لا يطلق workflow جديدًا كذلك.
3. تحديد run الأصلي لأرتيفاكت Drawer #361 عبر صفحات metadata في GitHub Actions API حسب artifact ID `17655366010`، دون تخمين run ID.
4. تنزيل artifacts #361 و#362 المحددة بالـIDs الثابتة، والتحقق من ZIP واستخراج الملفات المطلوبة.
5. حفظ صور Drawer #361 وJSON المطابقة وتصنيفها preview/fixture لا production.
6. حفظ صور التعلم الثلاثة student/teacher/admin عند 390 من `wird-14-live-learning-route-audit` وملفات JSON المطابقة من artifact #362.
7. حفظ لقطات المقارنة الرسمية المتاحة وملخصات التشخيص، مع إبقاء Nusuk not_signed_off.
8. توليد `provenance.json` يتضمن run IDs وartifact IDs وتصنيف كل مجموعة وSHA-256 للأرتيفاكتات الأصلية ولكل ملف ملتزم؛ وتوليد `SHA256SUMS`.
9. بعد اكتمال الأرشفة، فحص PR على رأسه الأخير فقط؛ لا خروج من Draft ولا دمج قبل كل البوابات المطلوبة.

## مصادر الأدلة
- #362 learning: run `51323526880`, artifact `17659384512`.
- #362 Nusuk official comparison: artifact `17659547551`.
- #362 Nusuk diagnostics: artifact `17660695159`.
- #361 Drawer: artifact `17655366010`; run ID يُستخرج من artifact metadata أثناء workflow.

## حدود الإثبات
- لقطات #361 محلية preview/fixture وليست إنتاجًا.
- لقطات #362 learning مصنفة حسب JSON المرفق؛ لا تخلطها بلقطات preview الموجودة بأقسام أخرى في نفس ZIP.
- CI success لا يساوي build success ولا deploy ولا live verification.
- `SKIPPED` ليست `SUCCESS`.
- لا كتابة إنتاجية أو تغييرات Supabase/RLS/بيئة.
- لا تغيير للخريطة أو اعتماد Nusuk دون دليل ملتزم ومراجعة مستقلة.
