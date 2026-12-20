# Homework demo-prefix display follow-up — 2026-12-20

## Evidence / inspection
The post-merge live filled-demo artifact for main commit `ad6b29de` exposed a student/teacher homework title beginning with `DEMO •` (the visible title was `DEMO • واجب مراجعة الفاتحة`). This is stored record content, not a UI badge, but it still violates the customer-facing requirement that demo labels not appear in the product.

## Scope
- Remove only the leading internal `DEMO •` marker from homework titles at display time in `LearningModulesPage`.
- Preserve the rest of the title exactly, including Arabic/English content, punctuation, and spacing after the prefix.
- Apply the display transformation consistently to student, teacher, and admin homework rows.
- Add a contract test and a live QA assertion proving the visible title has no leading demo marker at 390px and 1440px.

## Non-goals / safety
- Do not update, delete, or rewrite any Supabase homework record.
- Do not perform Supabase writes or migrations.
- Do not hide ordinary title text or remove a legitimate word "demo" unless it is the exact leading internal marker followed by the bullet separator.
- Do not alter accounts, sessions, homework state, permissions, or other demo fixtures.

## Implementation plan
1. Add a pure presentation helper that strips only a leading case-insensitive `DEMO •` marker from a title.
2. Use the helper only where homework titles are rendered in `LearningModulesPage`.
3. Add a Node contract test for the helper and its render binding.
4. Add a live-demo assertion that the visible student and teacher homework titles do not begin with the internal marker.
5. Run checks/build, then verify the deployed 390px and 1440px customer-facing role views after merge.

## Acceptance
- Stored Supabase title remains unchanged.
- Visible title is `واجب مراجعة الفاتحة` for the evidenced record; no leading `DEMO •` appears for any role.
- Existing homework submission/review behavior and data loading remain unchanged.
- All required checks are green on the exact PR head; live role verification succeeds at 390px and 1440px.
