# WIRD-073..077 completion — execution plan

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Branch: `feat/wird-073-077-completion-2026-12-17`
Base: `f26480325b62abeab4871c520bf3ac7d1c360e50`
PR #200: explicitly out of scope.

## Preflight inspection

- PR #209 merged cleanly to main as `f26480325b62abeab4871c520bf3ac7d1c360e50`; its exact-head build, validate, and GitGuardian checks passed.
- The merge automatically queued the Cloudflare Pages deploy workflow and the TypeScript build workflow; neither workflow is disabled or modified.
- Current main source sizes before this batch: `App.tsx` 266,797 bytes / 1,144 lines; `lib/sync.tsx` 111,678 bytes / 1,446 lines; `styles.css` is already a 7-line ordered import entry.
- Existing `lib/sync-learning.ts` contains the complete learning-domain implementation, but `sync.tsx` still duplicated the same 21 exported learning declarations and 16 KB of implementation. The smoke contract only inspected `sync.tsx`.
- Existing `App.tsx` still owned academy domain types, role labels, demo fixtures, seed-date helpers and chat decoding in one large file. Existing consumers use these values and types throughout the role routes.

## Chosen bounded implementation

1. Make `sync-learning.ts` the single learning-domain implementation and expose its existing public API from `sync.tsx` with a compatibility re-export. Remove the duplicate implementation only; do not change queries, RLS, schema, writes, or operation semantics.
2. Update the smoke contract to inspect the extracted module and explicitly require the compatibility export.
3. Extract academy domain types, deterministic demo fixtures, role metadata and pure identity helpers into `lib/academy-model.ts`. Preserve exact data, IDs, strings, and runtime-relative demo dates; App consumes the same exported names.
4. Update source-based contracts to follow the new module boundary rather than forcing declarations back into App/sync.
5. Continue only with behavior-preserving App/sync modularization and measurable localization/visual governance after exact-head CI confirms this extraction.

## Acceptance

- TypeScript production build and complete `npm run check` pass.
- Validate and GitGuardian pass on the exact PR head.
- Existing Playwright role journeys and 360/390/768/1440 responsive checks remain green; no new raw errors, overflow, Bottom Sheet/nav regressions, or changes to dynamic admin-managed pricing.
- No Supabase schema/migration/function/secret/account writes.
- Merge only when all required checks are green; automatic Pages deployment stays enabled; verify the deployed bundle and public live 390px readback after merge.
- PR #200 remains untouched.

## BLOCKED-OWNER

- `BLOCKED-OWNER: LIVE_DEMO_*` — six authenticated live demo secrets; fixture checks are not authenticated production-role evidence.
- `BLOCKED-OWNER: OS207_WORKER_SECRET` — no worker-secret creation or deployment.
- `BLOCKED-OWNER: WIRD-050` — Hafs corpus source/version/license/checksum and redistribution approval.
- `BLOCKED-OWNER: WIRD-048/051` — daily-goal default and recitation provider/source/cost/consent decisions.
- `BLOCKED-OWNER: package price activation` — preserve dynamic admin catalogue and inactive drafts; no real price activation.
- `BLOCKED-OWNER: WIRD-071 monitoring provider` — no remote destination, retention, budget or paid SDK selected.
- `BLOCKED-OWNER: canonical Ous record URL` — do not invent or substitute an unrelated project identifier.

## Execution notes

- One branch and one writer until merge.
- Preserve the existing Nusk/Wird UI; no redesign from zero.
- Compact forms remain internal-scroll Bottom Sheets above persistent bottom navigation; crowded forms remain dedicated pages.
- Unreleased features keep a designed “قريبًا / Coming soon” state rather than raw errors.
- Do not use public web, Browser Use, or TinyFish. Any permitted Supabase inspection is limited to the owner's narrow read-only/Allow once scope on project `xcgyepborwglivrmyyto`.


## Exact-head CI correction — 2026-12-17

The first PR #210 build exposed three extraction-boundary issues, not behavior regressions:
- `App.tsx` retained unused `seedDate` and `seedTimestamp` imports after their fixtures moved to `academy-model.ts`; removed those imports.
- The existing `sync-learning.ts` intentionally contains the contest/audio/homework/report service group, while the remaining learning-plan/assessment/checkpoint functions in `sync.tsx` still use the small private `getLearningContext` helper. Restored that helper locally in the facade.
- Removed the now-unused timezone converter import from `sync.tsx`; the existing public re-export remains intact.

The compatibility facade keeps the complete public API, and no schema, query, authorization, RLS, or hosted data behavior changed. Re-run the exact-head CI after this correction.
