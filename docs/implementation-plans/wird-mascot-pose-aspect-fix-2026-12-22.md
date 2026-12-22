# خطة إصلاح نسبة أبعاد شخصية وِرد — 2026-12-22

Base: `ecb371af45b95604f153b4b63ab50637fe2d18dc`
Branch: `fix/wird-mascot-pose-aspect-2026-12-22`
Scope: إصلاح عيب P2 موثّق في مراجعة PR #334 فقط. لا ميزات جديدة ولا تغيير محتوى أو تخطيط الدور.

## الهدف
الحفاظ على نسبة أبعاد خلايا شخصيات pose sheets (1408×1760، شبكة 3×2، الخلية 469×880 تقريبًا) بدل تمديدها داخل حاويات شبه مربعة.

## الملفات
1. `apps/web/src/WirdMascot.css`: تصحيح أبعاد حاويات teacher/loading/empty/error/achievement لتطابق نسبة الخلية 469:880. تبقى صورة student المعتمدة المستقلة كما هي.
2. `apps/web/scripts/wird-mascot-internal-contract.test.mjs`: إضافة عقود صريحة تمنع رجوع الحاويات sprite إلى النسبة المربعة وتتحقق من مقاسات hero/mobile.
3. `.github/workflows/live-production-role-mushaf.yml`: إدراج اسم هذا البرانش في بوابة PR UI/UX-only وفي كشف PR المدمج؛ من غير تغيير deploy triggers أو صلاحيات أو سلوك بيانات.
4. هذا المستند لتسجيل الخطة والنتيجة.

## الفحوص
- `npm run check` و`npm run build` عبر CI على رأس PR النهائي.
- validate وGitGuardian وPR `live-production-qa` على نفس الرأس، بلا Skipped محسوبة نجاحًا.
- فحص 390px و1440px للأدوار الثلاثة ولقطات نُسك وBottom Sheets من سير العمل الموجود.
- بعد الدمج: التحقق من نشر Cloudflare التلقائي على SHA الدمج، bundle وHTTP، ثم post-deploy QA على الحي.

## معيار القبول
- كل sprite container يحافظ على نسبة 469:880 ولا يتعرض لتمدد أفقي.
- hero student (الصورة المنفصلة) لا يتغير؛ teacher/admin يحافظان على حدود الهيرو دون قص أو تمدد.
- empty/loading/error states تظل ظاهرة وبحركة تحترم reduced-motion.
- لا تغيير في landing/login أو quick access أو nav أو Bottom Sheets أو الباقات/الأسعار أو Supabase.
- لا ادعاء مطابقة Nusuk؛ اعتماد المالك يظل منفصلًا.
