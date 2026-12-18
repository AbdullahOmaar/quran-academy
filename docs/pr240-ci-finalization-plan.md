# PR #240 CI finalization plan

**PR:** #240 — `feat/wird-renewable-academy-demo-dataset`
**Inspected head:** `d921920beffa589841dc94466bf5acd573166aa8`
**Base:** `main`

## Goal

Finish the exact-head validation for the renewable demo dataset without weakening localization, bypassing the real Quran.ws proof, or changing hosted data.

## Findings

1. The 390px localization matrix fails on the English admin-members route because the renewed demo dataset adds two Arabic person names and two avatar initials that are not yet classified. These are data/identity values, not interface labels.
2. The authenticated Mushaf script already knows how to select a shared planned/active session when no explicit session ID is supplied. However, its preflight incorrectly treats `LIVE_DEMO_MUSHAF_SESSION_ID` as mandatory. The only missing value reported by CI is this session selector; student and teacher login credentials are present.

## Planned changes

- `apps/web/scripts/localization-visible-arabic-allowlist.json`
  - Add only `ل` and `ن` as `avatar_initial`.
  - Add only `ليلى أحمد` and `الأستاذة نورهان محمود` as `person_name`.
  - Keep all UI localization assertions strict; do not add a wildcard or broad exception.
- `apps/web/scripts/live-mushaf-390.mjs`
  - Require the four student/teacher login values.
  - Make the explicit session ID an optional selector; when absent, use the existing read-only shared planned/active session selection.
  - Never create or update a session, account, role, or database record.
- `.github/workflows/typescript-build.yml`
  - Align the final evidence guard with the four required login values.
  - Treat the session ID as optional, while still requiring authenticated page screenshots and same-word server restore for a pass.
  - Preserve a real failure if authenticated session selection, Quran page rendering, word sync, or persisted restore fails.

## Verification

- Run syntax checks and `npm run check`.
- Re-run all CI on the new exact PR head: `validate`, `validate-schema`, GitGuardian, and the full TypeScript/browser build.
- Require the full student/teacher/admin journey, 390px Arabic/English light/dark route matrix, 1440px desktop role matrix, teacher calendar metadata, and authenticated Quran.ws proof to complete successfully.
- Upload screenshot artifacts; inspect mobile and desktop captures before merge.

## Acceptance

Merge #240 only when every required check on the exact latest head is green, with no skipped role matrix or desktop checks and no owner blocker. Then verify Cloudflare Pages auto-deploy and the live 390px/1440px site independently.
