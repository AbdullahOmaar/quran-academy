# G1 — Arabic content classification on English routes

**Evidence source:** GitHub Actions run [49396315957](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49396315957), artifact [16813040855](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49396315957/artifacts/16813040855), generated from the post-#123 UI matrix at 390px.

## Coverage and extraction

- 124 role × route × language × theme captures.
- 31 role routes: student 10, teacher 8, admin 13.
- 62 English captures; 42 contain at least one Arabic text node.
- 55 unique Arabic strings extracted from those English captures; every extracted string is classified below.
- Matrix reported zero runtime errors, zero missing shell elements, zero overflowing fields, zero horizontal overflow, and zero forms open by default.
- The 390px live-home captures in this artifact are public landing-page captures, not authenticated role sessions. They do not prove live account access.

## Classification

### 1. Account names and initials — dynamic identity data

Names:
- أحمد
- الأستاذة مريم خالد
- الشيخ أحمد عبد الرحمن
- الشيخ حسن علي
- خالد سمير
- سارة محمود
- عمر خالد
- مريم علي
- يوسف
- يوسف محمد

Initials used as avatar/name fallbacks:
- أ، ح، خ، س، ع، م، ي

### 2. Academy group names and rosters — dynamic academy data

Group names:
- حلقة الإتقان
- حلقة الفرقان
- حلقة النور

Group rosters:
- مريم علي، سارة محمود
- يوسف محمد، سارة محمود، مريم علي
- يوسف محمد، عمر خالد
- يوسف محمد، عمر خالد، خالد سمير

### 3. Quran references and learning activity labels — domain content, not interface labels

- إتقان مخارج الحروف
- الآيات 1 – 5
- الآيات 6 – 10
- السورة كاملة
- تسميع جزء تبارك
- تسميع سورة الكهف
- تصحيح التلاوة وأحكام النون الساكنة
- حفظ سورة يس
- حفظ ومراجعة سورة البقرة
- مراجعة الآيات 1–5 من سورة البقرة.
- مراجعة الآيات 1 – 5.
- مراجعة جزء عمّ
- مراجعة سورة الفاتحة وأوائل البقرة
- مراجعة وتثبيت الحفظ
- سورة البقرة
- سورة الفاتحة

### 4. Student/teacher-entered notes, assessment feedback and homework — user content

- أداء ثابت مع مراجعة المدود في الآية الرابعة.
- الاستمرار على المراجعة اليومية.
- تثبيت الآيات بالتكرار.
- تحسن ملحوظ في ضبط أواخر الآيات.
- تحسن واضح في مخارج الحروف والوقف.
- تم تحسين مخارج الحروف والوقف.
- حصة مفيدة وتشجيع مستمر.
- حفظ متقن مع ملاحظة بسيطة في أحكام المد.
- شرح واضح ومتابعة ممتازة.
- Review verses 1–5 من سورة البقرة.

The mixed-language homework line is stored assignment content shown in the teacher's assessment history; it is not a translated navigation label, control, system message, or static UI string.

### 5. Schedule entries — composed of names and domain content

- خالد سمير — إتقان مخارج الحروف
- عمر خالد — تسميع سورة الكهف
- يوسف محمد — حفظ ومراجعة سورة البقرة
- يوسف محمد — مراجعة سورة الفاتحة وأوائل البقرة

### 6. Numeric symbol

- ٪ — percentage symbol in a student metric, not a word or untranslated UI control.

## Conclusion

The matrix's 55 Arabic strings are account names/initials, group names/rosters, Quranic learning content, or user-entered notes and homework. The extraction did not identify an Arabic navigation label, button, form label, system message, or other static UI string left untranslated on the English captures.

This closes the **classification pass for the captured English routes only**. It does not by itself close G1/#36: the screenshots still need fresh exact-head review after the app-bar/menu correction, and authenticated live-role coverage remains separate.

## Follow-up required

- Re-run the exact-head localization matrix after PR #126; expected app bar: profile photo → notifications → language, with the menu control inside screen content.
- Review the fresh 390px artifact for drawers, dialogs/popovers and relevant empty/loading/error states.
- Verify the same behavior on the deployed site after automatic Pages deployment.
- Keep #36 open until the fresh evidence is reviewed and accepted.