# قراءة راجعة ما بعد #372 — الدمج والنشر والإنتاج — 2026-12-24

## الحكم
تم دمج PR #372 ونشره والتحقق منه على الإنتاج. لا تغيير في المنتج أو الأسعار أو بيانات الإنتاج في هذه الدفعة.

- PR: https://github.com/AbdullahOmaar/quran-academy/pull/372
- PR head الذي اجتاز البوابات: `2c0ef3a74731438fb778275ba902b7d7cdde26d7`
- merge/main SHA: `4c2cde60b0c6695a8adde42f0c655b39beeeb7d7`
- Cloudflare Pages deployment: `7b14eafd-12a1-4843-be5c-24d6a5b30a48`
- المشروع: `wird-academy-demo`; البيئة production؛ المصدر branch `main` والـcommit يطابق merge SHA.
- جميع مراحل Cloudflare (queued / initialize / clone_repo / build / deploy) انتهت SUCCESS.

## الفحوص بعد الدمج
- TypeScript build run [51635337733](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51635337733): SUCCESS. الأرتيفاكتات: [responsive-profile-visual-proof 17789366954](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51635337733/artifacts/17789366954) و[wird14-learning-matrix 17788721602](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51635337733/artifacts/17788721602).
- Live filled demo run [51635374922](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51635374922): SUCCESS؛ public home/login and bundle parity and authenticated role journeys passed. Artifacts: [live-filled-demo-390 17788476986](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51635374922/artifacts/17788476986), [live-home-390 17787294858](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51635374922/artifacts/17787294858), [live-home-desktop-english 17788486838](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51635374922/artifacts/17788486838), [g3-live-desktop-english 17787658988](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51635374922/artifacts/17787658988).
- Live production role/Mushaf postdeploy QA [51636006433](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51636006433): SUCCESS; outcome `passed_with_external_dependencies`, scope `owner_ui_ux_only`. Roles 390/1440, authenticated role sessions, route matrix, learning route audit, bottom-nav end-scroll, Bottom Sheets 390/1440, official Nusuk assets/comparison, and public plans succeeded. Artifact [17787858482](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51636006433/artifacts/17787858482); Nusuk comparison [17787949275](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51636006433/artifacts/17787949275); diagnostics [17789565848](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51636006433/artifacts/17789565848).

## التصنيف والحدود
- WIRD-28: PR #372 أثبت 36 لقطة من كود الإنتاج (3 أدوار × ثيمين × 3 حالات × 390/1440) مع provenance وchecksums، لكن loading/error اعتمدا على client-side read-only fault injection. يظل PARTIAL.
- WIRD-14: تدقيق مسارات التعلم الحية نجح؛ مصفوفة الحالات الإضافية local-preview fixture، لذلك يظل PARTIAL.
- WIRD-17: لا جلسة حقيقية معيّنة؛ يظل PARTIAL / BLOCKED-OWNER.
- Bottom Sheets: فحص الأدوار الثلاثة عند 390 و1440 نجح؛ الشريط السفلي يبقى ظاهرًا والتمرير داخل الشيت.
- Public plans: الباقات الثلاث قُرئت بنجاح من RPC `public_academy_plans` (HTTP 200): 8 حصص = 40 USD، 12 = 55 USD، 16 = 70 USD. هذه قراءة للقيم الديناميكية الحالية من إعدادات الأدمن وليست أسعارًا ثابتة في الواجهة. `admin_pricing_edit=owner_blocked_owner_financial_scope`: لم يتم حفظ أو تعديل سعر، باقة أو اشتراك.
- #18 postponement: live-filled-demo سجل `BLOCKED-OWNER` قبل أي تفاعل/كتابة، لأن `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` و`LIVE_DEMO_POSTPONEMENT_SESSION_ID` فارغان. لا يوجد إثبات سجل قائم غير صفري، ولا تُنشأ بيانات لهذا الغرض.
- Quran.ws Mushaf sync: `LIVE_DEMO_MUSHAF_SESSION_ID` مفقود؛ المزامنة بين حسابين لم تُنفذ.
- Nusuk: الأصول الرسمية من المتجر فقط؛ ليست raw in-app captures. `parityStatus=not_signed_off`.
- حقول quick-access / WIRD-17 في ملخص workflow_run كانت PR-only ولم تُشغّل في حدث ما بعد الدمج؛ لا تُقرأ `failed_or_no_evidence` هناك كنجاح. دليل PR #372 هو المرجع لمصفوفة WIRD-28، ودليل WIRD-17 يظل owner-blocked.

## السلامة
- لا production writes/deletes/uploads.
- لا ربط حساب، لا إنشاء أو تعديل حصة/جلسة/طلب تأجيل، ولا كتابة حضور/تقييم/واجب.
- لا تغيير أسعار أو باقات أو اشتراكات.
- لا تغيير UI/runtime/CSS أو schema/RLS/RPC/secrets.
- لا ترقية #14/#17/#28، ولا توقيع نُسك، ولا لمس WIRD-22 أو #200.

## خريطة الـ29
تظل كما هي: **18 مثبتة / 8 جزئية / 3 محجوبة**. #10 و#11 و#18 ما زالت جزئية؛ #14/#17/#28 PARTIAL؛ #02/#16/#25 محجوبة. هذا readback لا يرفع أي بند.
