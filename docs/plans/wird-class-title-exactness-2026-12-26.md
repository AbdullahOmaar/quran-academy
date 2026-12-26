# Plan — exact customer-visible lesson title assertions

Date: 2026-12-26
Base/main SHA: a200f83ef9e05e9bee15d25c33b4384eb110a4bf
Branch: test/wird-class-title-exactness-2026-12-26
Scope: proof-only lesson-screen title integrity; no product runtime changes.

## Pre-work inspection and root cause

- PR #400 is merged and main is at the exact base SHA above.
- Current source renders the lesson heading through `safeSessionText(session.title, ...)`, which removes only a trailing internal UUID suffix.
- `live-real-class-390.mjs` derives the sanitized expected title for both teacher and student, but currently waits for `.lesson-detail-hero` text to `includes(expected)`.
- That assertion can pass when the visible heading contains the expected title plus an internal UUID or other trailing text. It does not prove the customer-visible H1 is exactly correct.
- Existing helper tests already protect ordinary suffixes and Arabic/Persian digit normalization. The missing proof is strict equality against the actual H1.

## Planned files

1. `apps/web/scripts/live-real-class-390.mjs`
   - For teacher and student, locate `.lesson-detail-hero h1`, normalize its text using the same Arabic/Persian digit and whitespace normalization, and require exact equality with the sanitized expected title.
   - Explicitly reject a trailing internal UUID in the rendered H1.
   - Keep failure diagnostics with role, route, language, actual H1 and expected title.
   - Do not run this production lifecycle script in this batch.

2. `apps/web/scripts/lesson-detail-contract.test.mjs`
   - Assert both teacher and student call sites use the exact H1 title assertion.
   - Assert the old broad hero-text `includes(expected)` assertion is absent.
   - Assert the shared lesson header continues to render through `safeSessionText`, preserving the runtime contract for all roles.

3. `apps/web/scripts/live-real-class-title.test.mjs`
   - Add focused cases for trailing UUID rejection at the rendered-title boundary, ordinary title suffix preservation, and Arabic/Persian digit normalization.
   - Keep this as pure local test coverage; no browser, credentials or network.

## Validation and acceptance

- Run focused title/lesson-detail Node tests through the normal `npm run check`.
- Run the full TypeScript build and the repository's standard validate/build/GitGuardian checks on the exact final PR head.
- Do not run `live-real-class-390.mjs`, `live-production-qa`, authenticated live class lifecycle, or any test that creates sessions/attendance/assessment/homework. Those are production-write paths and are outside this proof-only change.
- No hosted Supabase reads/writes, production writes/deletes, secret changes, pricing edits, migrations, account/session changes, or cleanup.
- The live runtime is unchanged by this test-only PR; after merge verify the automatic Pages deploy SHA and read-only public `/version.json`, home and login. Do not claim authenticated class lifecycle proof from this PR.

## Fixed product guardrails

- Nusuk remains the ready-made UI/UX reference; no redesign or new component style.
- Existing Bottom Sheet behavior remains unchanged: below visible/pressable bottom navigation, internal sheet scroll; crowded flows stay pages.
- Dynamic admin-managed prices remain untouched.
- Dormant features retain designed `قريبًا` states.
- Public landing is untouched; mascot remains inside authenticated app only with its existing articulated motion.
- PR #200 remains deferred and untouched.

## Implementation update — 2026-12-26

- Plan-first commit: `9d3c5e604b62e77eea8574a05a1aea756a170637`.
- Replaced both teacher/student lesson-title substring checks with exact normalized comparison against `.lesson-detail-hero h1`.
- Both checks explicitly reject a trailing internal UUID; failure diagnostics now include the actual visible H1.
- Extended pure Node source-contract tests to require the strict H1 assertions and the shared `safeSessionText` renderer.
- No application runtime source, styles, schema, workflow, landing page, mascot mount, pricing, or data changed.
- The production-writing `live-real-class-390.mjs` journey is not executed. This branch is explicitly allowlisted for the workflow's `owner_ui_ux_only` mode: read-only production screenshots and role checks only; real-class lifecycle, Mushaf session mutation, postponement writes, admin pricing edits, and production data writes/deletes remain out of scope.
- Read-only live QA is enabled for this exact branch in the workflow allowlist. The `owner_ui_ux_only` mode explicitly avoids live class/session writes and owner-controlled financial edits.
- CI must complete on the updated exact head: `npm run check`, TypeScript build(s), Validate, GitGuardian, and read-only live-production-qa; a skipped live QA is not accepted as a green gate.
