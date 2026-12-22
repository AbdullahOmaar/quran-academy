# PR #343 — قرارات الحسم الثلاثية وإصلاح بوابة التصوير

التاريخ: 2026-12-22  
PR: #343 — `fix(wird): owner UI/UX review batch (29 items)`  
الفرع: `fix/wird-owner-uiux-29-batch-2026-12-22`  
الرأس المشخّص: `53565942b972a646e37d2df0c326f6fb554cf50e`

النطاق: الشاشات الداخلية فقط. اللاندنج خارج النطاق. لا parity sign-off ولا حذف/كتابة بيانات إنتاجية.

## القرار 1 — هوية وِرد/أكاديمي

**القرار:** تظل كلمتا `وِرد` و`أكاديمي` بالعربية داخل مكوّن العلامة `.app-topbar-brand` فقط. كل نص عربي آخر ظاهر على مسارات الإنجليزية عيب ترجمة في المنتج، وليس استثناءً.

الاستثناءان المسميان حرفيًا:
- `وِرد` → `wird_brand_wordmark`
- `أكاديمي` → `wird_brand_descriptor`

الدليل: `apps/web/src/components/InternalBrand.tsx` يضع النصين في `.app-topbar-brand`. و`docs/ui-ux-reference-nusuk.md` ينص على «Reuse Nusuk's interaction and layout logic, not Nusuk's brand assets or identity» و«Keep Wird's existing brand identity». نُسك مرجع تخطيط وتفاعل، وليس هوية بديلة. ملف `localization-visible-arabic-allowlist.json` يسمي النصين ويصنفهما بالفعل؛ لن نضيف نصوصًا أخرى أو استثناءً عامًا.

**سبب فشل build على الرأس السابق:** `localization-matrix.mjs` قرأ `arabicClassification` في Node ثم استخدمه داخل callback مستقل ينفذ في سياق المتصفح عبر Playwright `page.evaluate`. متغير Node لا ينتقل تلقائيًا إلى سياق الصفحة، فظهر `ReferenceError: arabicClassification is not defined` في `visibleArabic` (السطر 114). الإصلاح يمرر خريطة التصنيف كوسيط صريح لـ `page.evaluate`; شرط التحقق نفسه باقٍ كما هو.

## القرار 2 — عقد drawer

**التصنيف:** انحراف في عقد الاختبار/harness، لا عيب فتح/قفل منتج مثبت على الرأس المشخّص.

الدليل: تنفيذ `App.tsx` يشتق الصنف `open` و`aria-hidden` من حالة `mobile` نفسها. العقد الصحيح: `#academy-drawer.sidebar.open` و`aria-hidden=false` عند الفتح؛ إزالة `open` و`aria-hidden=true` عند الإغلاق. سجل CI على الرأس المشخّص يثبت اجتياز اختبار app bar/فتح القائمة وإغلاقها، واجتياز إغلاق إشعارات الأدمن عبر Escape عند 390px. الإخفاقات السابقة جاءت من assertions/selector قديمة تتوقع transform أو عنصر إغلاق لا يطابق DOM/CSS الفعلي؛ تم تصحيح harness ليتحقق من الحالة الفعلية دون حذف أو تخفيف assertion. هذا لا يساوي اعتماد parity مع نُسك.

## القرار 3 — admin_pricing_edit

**الحالة:** `BLOCKED-OWNER` بسبب نطاق مالي محجوز للمالك؛ ليس نجاحًا وظيفيًا ولا فشلًا تقنيًا مثبتًا.

الدليل: `.github/workflows/live-production-role-mushaf.yml` يحدد `admin_pricing_edit` إلى `owner_blocked_owner_financial_scope` في مسار `uiUxOnly`. كما أن `live-role-screen-matrix.mjs` يصرح بأن عرض التسعير demo-only ما لم يثبت حفظ إداري حي مستقل. لا تعديل أسعار، لا تجربة كتابة على الإنتاج، لا توسيع RLS/صلاحيات، ولا اعتبار ظهور الشاشة إثباتًا للحفظ. يتطلب إعادة الفتح أمر مالك ماليًا صريحًا.

## قبول الإصلاح

- تمرير allowlist المسماة إلى Playwright دون توسيعها.
- بقاء رفض أي نص عربي ظاهر غير مصنف/غير مسموح خارج مكوّن العلامة.
- إبقاء فحوص فتح/قفل الدرج كاملة.
- إبقاء `admin_pricing_edit=owner_blocked_owner_financial_scope`.
- لا دمج إلا بعد نجاح build وvalidate وGitGuardian وlive-production-qa على SHA واحد ثابت.
- اللاندنج خارج النطاق، parity غير معتمد، ولا حذف بيانات إنتاجية.


## Follow-up CI contract correction — 2026-12-22

The first remediation passed the allowlist object explicitly into Playwright's page context as the `classification` argument. The next exact-head CI run then failed at `scripts/smoke-check.mjs:49`: the static smoke assertion still searched for the former free variable spelling `arabicClassification[text]`. This was a stale source-contract assertion, not a browser/product failure. The correction updates that smoke assertion to require the explicit `page.evaluate((classification)=>...)` bridge, both exact named classifications, and the explicit `},arabicClassification)` argument. It preserves the exact scoped brand boundary and the runtime assertion; no assertion is deleted or relaxed.


## Second smoke-check alignment — 2026-12-22

After updating the first static assertion, the same `npm run check` run reached the next assertion at `scripts/smoke-check.mjs:57`, which still searched for the old `arabicClassification[text]` spelling in both exact brand-classification checks. The runtime scanner correctly uses the explicit `classification` argument. This follow-up updates only those two source-shape expectations to the new explicit parameter name while retaining both exact strings, both named classifications, and the `.app-topbar-brand` containment assertion. No runtime condition is relaxed and no allowlist entry is added.


## Third CI diagnosis and consolidated correction — 2026-12-22

On exact head `b918489827a80ec08c98f4bc838a24241ff18180`, both `build` (run `51149274845`) and `validate` (run `51149274887`) reached the same failing test: `WIRD-093` in `wird-093-097-localization-empty-state-contract.test.mjs:31`. The test split the source on the obsolete signature `const visibleArabic=async()=>page.evaluate(()=>{`; the audit now correctly uses `page.evaluate((classification)=>{`, so `split(...)[1]` was undefined and the test threw `Cannot read properties of undefined (reading 'split')`. This is a stale static test parser, not a detected localization defect. The fix changes only the exact source delimiter and adds explicit assertions that the scanner uses `classification[text]` and receives `arabicClassification` as the serialized `page.evaluate` argument. All scanner behavior, the two named brand classifications, and the `.app-topbar-brand` boundary remain intact.

The same head's `live-production-qa` run `51149274893` completed successfully. Its recorded outcomes include `roles_390=success`, `roles_1440=success`, `role_screen_matrix=success`, `bottom_sheets=success`, `nusuk_reference_assets=success`, `nusuk_official_live_comparison=success`, and `public_plans=success`. It explicitly reports `admin_pricing_edit=owner_blocked_owner_financial_scope`; live class/Mushaf and postponement proofs remain owner-blocked because required session IDs were not supplied. The comparison workflow passing is evidence only; it is not an owner parity sign-off.

The previous `live-production-qa` run on `1a30d11f` had been cancelled with zero jobs, so there was no job log or product-level failure to diagnose for that run. The subsequent run above completed and supplied the live evidence.

This consolidated commit changes the WIRD-093 source-shape parser and records the evidence. It does not change application UI, drawer behavior, the allowlist, pricing permissions, the landing page, or production data.


## Fourth CI diagnosis and consolidated correction — 2026-12-22

On head `7c491f9bba7a6bffb8603d527b01a17dd03ebc3a`, `live-production-qa` passed (run `51151311797`), and `validate` plus GitGuardian passed. `build` (run `51151311921`) failed only at `Capture desktop English role matrix at 1440px`. The job log identifies `page.waitForFunction: Timeout 10000ms exceeded` in `setEnglish` at `g3-desktop-english.mjs:23`. Root cause: `.top-translate-toggle` is a language-picker trigger, not a direct language switch. The component `src/components/LanguagePicker.tsx` opens `.language-popover` with explicit `العربية` and `English` choices; clicking the trigger alone cannot change `documentElement.lang`, so the harness waited for a state it never selected. The correction now opens the picker and selects the exact `English` button before asserting `lang=en`, `dir=ltr`, and `body.dir=ltr`. No assertion is relaxed; the test now exercises the real product interaction. No application code, drawer behavior, brand allowlist, landing page, pricing permissions, or production data is changed.


## Fifth CI diagnosis and consolidated correction — 2026-12-22

On head `39ff01cd2f5defe1a3798a0fd660a9f651e347fd`, `validate`, GitGuardian, and `live-production-qa` passed. `build` run `51154209265` failed at `Verify malformed teacher calendar metadata at 390px`, with `page.waitForFunction: Timeout 30000ms exceeded` at `apps/web/scripts/teacher-calendar-metadata.mjs:87`. The immediately preceding log proves the Arabic fixture rendered correctly (`حصة بدون عنوان`, `المدة غير محددة`) at 390px. The script then clicked `.top-translate-toggle` and waited for `lang=en`, but that control only opens the language popover; it does not itself switch language. `src/components/LanguagePicker.tsx` renders an explicit `English` button inside the `Choose language`/`اختيار اللغة` group. This is a harness interaction defect, not a product localization or timing defect: the wait never received the user action that commits the language change. The correction explicitly selects the exact `English` button from the opened language group, then retains the original `lang=en`/`dir=ltr` and translated calendar fallback assertions. No assertion is weakened, no checks are removed, and no allowlist or app code is changed.

This single commit is a source-level consolidated correction. The environment available here does not provide the repository checkout/runtime required to execute the Playwright test locally before pushing; therefore local-green is not claimed. CI on the new immutable head is the required execution proof. No production data, pricing permissions, landing page, or parity sign-off is changed.
