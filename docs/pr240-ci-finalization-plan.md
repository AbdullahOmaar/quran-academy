# PR #240 CI finalization plan

**PR:** #240 — `feat/wird-renewable-academy-demo-dataset`
**Inspected head before fixes:** `d921920beffa589841dc94466bf5acd573166aa8`
**Base:** `main`

## Goal

Finish exact-head validation for the renewable demo dataset without weakening localization, bypassing the authenticated Quran.ws contract, or changing hosted data.

## Findings

1. The 390px localization matrix fails on the English admin-members route because the renewed demo dataset adds two Arabic person names and two avatar initials that are not yet classified. These are data/identity values, not interface labels.
2. The authenticated Mushaf verifier reports exactly one missing owner-managed value: `LIVE_DEMO_MUSHAF_SESSION_ID`. The other student/teacher login values are present.
3. The existing realtime contract test explicitly requires an owner-designated disposable session and rejects choosing an arbitrary active session. The session selector must remain mandatory; no automatic session selection is permitted.

## Planned changes

- `apps/web/scripts/localization-visible-arabic-allowlist.json`
  - Add only `ل` and `ن` as `avatar_initial`.
  - Add only `ليلى أحمد` and `الأستاذة نورهان محمود` as `person_name`.
  - Keep all UI localization assertions strict; do not add a wildcard or broad exception.
- Keep `LIVE_DEMO_MUSHAF_SESSION_ID` mandatory in `apps/web/scripts/live-mushaf-390.mjs`.
  - The designated session must be shared by the authenticated student and teacher and be planned/active.
  - Never substitute an arbitrary session; never create or update a session, account, role, or database record.
- Keep the final workflow evidence guard aligned with the five required owner-managed values.
  - A missing designated session ID must remain an explicit `BLOCKED-OWNER` proof state, not an authenticated pass.

## Verification

- Run syntax checks and `npm run check`.
- Re-run all CI on the exact final PR head: `validate`, `validate-schema`, GitGuardian, and the full TypeScript/browser build.
- Require the full student/teacher/admin journey, 390px Arabic/English light/dark route matrix, 1440px desktop role matrix, and teacher calendar metadata to complete successfully.
- Require authenticated Quran.ws screenshots and same-word server restore for a live-proof pass. If the designated session selector remains unavailable, record the exact `BLOCKED-OWNER` proof and do not claim live sync success.
- Upload screenshot artifacts; inspect mobile and desktop captures before merge.

## Acceptance

Merge #240 only when every required check on the exact latest head is green, with no skipped role matrix or desktop checks. The authenticated Quran.ws result must be reported separately as either a real pass or a genuine owner blocker. Then verify Cloudflare Pages auto-deploy and the live 390px/1440px site independently.


## Latest exact-head CI observation (2026-12-18 02:27Z)

- The English admin/groups localization matrix surfaced two additional exact seeded-data fragments: `مسار نور البيان` (`sample_group_name`) and `مريم علي، سارة محمود، ليلى أحمد` (`sample_student_names`). They are data values, not UI labels; classify only these exact strings while keeping static UI localization assertions strict.
- The authenticated Mushaf proof has all four student/teacher login values available but lacks `LIVE_DEMO_MUSHAF_SESSION_ID`. This remains a genuine `BLOCKED-OWNER` until the owner-designated disposable session ID is supplied to GitHub Actions. Do not make the selector optional and do not choose an arbitrary active session.
- The earlier CI attempt also showed the 1440px role matrix and malformed-calendar check as skipped after the localization failure. The next exact-head run must execute both and finish successfully before merge.


## Latest visual-matrix failure and owner-only boundary (2026-12-18)

- The exact 390px English admin postponements route surfaced four static labels that were already wrapped in the generic `uiText` helper but still rendered Arabic during the browser matrix. The fix is scoped to the `AdminPage` reactive locale state for those four labels; the Arabic sample reason remains classified only as `sample_postponement_reason`.
- The browser matrix now asserts that `documentElement.lang`, `body.lang`, and `ward-language-v1` storage all match the requested locale before scanning visible copy. This is an additional consistency assertion, not a relaxed allowlist.
- Authenticated Quran.ws proof reached the explicit owner-blocker branch. The four account login secrets are present; the only missing value is `LIVE_DEMO_MUSHAF_SESSION_ID`. The CI finalizer correctly records `BLOCKED-OWNER` and does not fabricate or select a session. No secret values were exposed.


## Latest matrix data-classification finding (2026-12-18)

- After the admin postponements labels were switched to `AdminPage`'s reactive locale state, the 390px English matrix passed that route and advanced to admin records.
- The next failure was exact Arabic sample learning data only: Quran verse-range/title fragments (`الآيات 1–5`, `الآيات 1–10`, `جزء عمّ`, `سورة النبأ`, `سورة الملك`, `نور البيان`, `الحروف المتشابهة`) and one sample recitation feedback sentence (`تحسن تدريجي في التمييز بين الضاد والظاء.`). These are user-facing content records, not static UI labels; classify only these exact values.


- The next English admin learning route reached one additional exact seeded assignment composite, `مريم علي · مسار نور البيان`. It is classified as `sample_student_assignment` only; static interface localization checks remain unchanged.


## Admin release footer polish (2026-12-18)

- The CI screenshots exposed the technical `BLOCKED-OWNER` marker in the admin release footer. The footer now shows only the release version and short SHA; owner-only blockers remain in CI evidence/docs and are not rendered as user-facing errors.
