# خطة إصلاح بوابة QA الآمنة بعد PR #341

**الهدف:** منع تشغيل سيناريوهات إنشاء/تعديل الحصص الإنتاجية تلقائيًا بعد دمج دفعة UI/UX #341.

**السبب الجذري المثبت:** ملف .github/workflows/live-production-role-mushaf.yml يحدد دفعات UI/UX عبر قائمة فروع في شرط pull_request وقائمة ثانية داخل jq لحدث workflow_run. الفرع fix/uiux-admin-chat-empty-release-badge غير موجود في القائمتين، لذلك يصنف التشغيل المدمج كـstandard production verification، ويفتح خطوة live-real-class-390.mjs التي تنشئ/تعيد استخدام حصة حية عبر randomUUID() وعمليات Supabase.

**الملفات:**
- تعديل .github/workflows/live-production-role-mushaf.yml: إضافة اسم فرع #341 إلى قائمتي تصنيف UI/UX.
- تعديل apps/web/scripts/smoke-check.mjs: اختبار عقد يمنع حذف الفرع من أي من القائمتين.

**الفحوص:**
- npm run check
- npm run build
- GitHub CI على رأس PR الواحد.
- مراجعة النص النهائي للشرطين وإثبات أن اسم الفرع موجود في موضعي التصنيف.

**معيار القبول:**
- PR #341 يُصنف UI/UX-only في كل من pull_request وworkflow_run.
- خطوة Schedule or reuse one authenticated class لا تعمل لدفعة UI/UX.
- لا تغيير في إعدادات Supabase أو بياناته أو نشر Pages أو سلوك المنتج.
- لا لمس لـ#200.

**حد مهم:** تعديل التصنيف يمنع التشغيلات المستقبلية بعد دمج الإصلاح، ولا يستطيع تغيير workflow run بدأ بالفعل على SHA السابق. لم تتوفر في موصل GitHub الحالي أداة لإلغاء run الجاري؛ لذلك لا أدعي إيقافه.