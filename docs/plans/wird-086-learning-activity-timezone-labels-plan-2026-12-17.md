# WIRD-086 — academy-local learning activity timestamps

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base: `main` at `7c64d5daa28383a0783622c453f58bd2c4af17c3`
Branch: `fix/wird-086-learning-activity-timezone-labels`
Status: pre-implementation audit and acceptance plan. This file is committed before code changes.

## Confirmed residual defects after WIRD-085

WIRD-085 corrected report period boundaries, report date defaults/labels, and new learning-plan start dates. A focused source audit of the remaining `LearningLoopPanel.tsx` timestamp renderers found three values still formatted in the viewer's browser timezone:

1. Assessment timestamps in the assessment selector use `new Date(a.createdAt).toLocaleDateString()`.
2. Recitation-error timestamps use `new Date(item.createdAt).toLocaleDateString()`.
3. Learning-session timestamps use `new Date(item.startsAt).toLocaleString()`.

The first two values are UTC instants from persisted learning records; the third is a UTC session instant. Rendering them without an explicit timezone means a teacher/student outside the academy timezone can see a different calendar date or time than the academy schedule and reports. The parent `LearningModulesPage` already passes `effectiveTimezone` into `LearningLoopPanel`, and the academy-local helper module already exists. No schema, secrets, or hosted database changes are required.

## Scope

1. Add a shared safe formatter in `apps/web/src/lib/timezone.ts` for timestamp instants using an explicit IANA timezone and current UI language.
2. Use the academy timezone for all three remaining timestamp renderers in `LearningLoopPanel.tsx`.
3. If the academy timezone is missing or invalid, show a localized safe unavailable label; do not silently fall back to the browser timezone.
4. Extend the pure regression contract to prove a timestamp near midnight renders as the academy-local date/time when the browser timezone differs, and invalid timestamps/timezones do not leak raw errors.
5. Add a 390px browser regression using the existing admin demo fixture to ensure the learning activity panel remains within the viewport and its labels render safely in Arabic and English. Reuse the existing login fixture; no session impersonation or production writes.
6. Preserve WIRD-084 atomic plan creation, WIRD-085 report boundaries, existing Bottom Sheet behavior, and all current Nusk-derived UI.

## Expected files

- `apps/web/src/lib/timezone.ts`
- `apps/web/src/LearningLoopPanel.tsx`
- `apps/web/scripts/wird-086-learning-activity-timezone-contract.test.mjs`
- `apps/web/scripts/learning-activity-timezone-390.mjs`
- `apps/web/package.json`
- `.github/workflows/typescript-build.yml` only if needed to wire the focused 390px check into the existing exact-head CI job
- `docs/evidence/wird-086-learning-activity-timezone-evidence-2026-12-17.md`

## Explicit exclusions

- No Supabase hosted API, migrations, RLS, Storage, accounts, secrets, or customer data.
- No changes to G1, #36, or #52; they remain BLOCKED-OWNER for the six `LIVE_DEMO_*` credentials and `OS207_WORKER_SECRET`.
- PR #200 is strictly out of scope and must remain untouched.
- No pricing/package/provider changes.
- No redesign: reuse current Nusk/Wird components, tokens, and learning surfaces.
- Preserve the existing full-width Bottom Sheet above persistent bottom navigation with internal scrolling; crowded forms remain dedicated pages.
- Preserve automatic Cloudflare Pages production deployments.

## Validation and acceptance

1. Run the new helper/contract tests.
2. Run `npm run check` and `npm run build`.
3. Require exact-head full PR CI, including the new timezone contract and 390px browser regression, with no failed, skipped-as-passed, or stale-head checks.
4. Merge by squash only after all applicable exact-head checks are successful.
5. Verify automatic Cloudflare Pages deployment for the exact merge SHA, then confirm production bundle parity and live 390px homepage/login/role-shell behavior.

## Proof boundaries

- The 390px browser fixture proves presentation and deterministic formatting only; it is not authenticated production role proof.
- Authenticated production student/teacher/admin verification remains BLOCKED-OWNER until all six `LIVE_DEMO_*` secrets are supplied.
- Worker proof remains BLOCKED-OWNER until `OS207_WORKER_SECRET` is supplied.
