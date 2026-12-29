# Plan — post-#473 production readback and WIRD-14 trusted-origin evidence

Date: 2026-12-29
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `cc7b174914f29945e967d0fb9f8fe65353832e15` (squash merge of PR #473)
Branch: `fix/wird-14-natural-origin-boundary-2026-12-29`
PR: one Draft PR only; no Ready transition and no self-merge.

## Scope and selected map item

- Post-#473 read-only production evidence: exact `version.json` SHA/bundle, Home and Login at 390px and 1440px, canonical hero `رحلتك مع القرآن تبدأ بوِرد`, dynamic admin-managed package values/fingerprints, and explicit zero production writes/deletes/mutations.
- Selected item: **WIRD-14**, the oldest remaining PARTIAL item after excluding owner-gated #06/#07/#11.
- Why eligible for bounded engineering work: the missing natural authenticated backend-error observation is owner/credential-gated and cannot be produced in this batch, but the evidence collector itself is independently testable. Current inspection found that the audit listener records only the URL pathname for `/rest/v1/` responses and discards the response origin before classification. The trusted Supabase origin is already configured in the audit script but is not enforced by the classifier. Therefore a same-path HTTP response from an unrelated origin could be misclassified as backend evidence. This is a concrete provenance defect in the audit tooling, not proof of a WIRD-14 product/backend failure.
- No WIRD-14 promotion is allowed. It remains PARTIAL unless naturally observed, authorized authenticated evidence later meets its full acceptance criterion.

## Read-only inspection before this plan commit

- PR #473 is merged; exact squash/main SHA is `cc7b174914f29945e967d0fb9f8fe65353832e15`. Its PR branch is closed/merged.
- The only open PR found is deferred #200, explicitly excluded and untouched.
- Canonical 29-item state remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED; PARTIAL includes #06/#07/#11/#14/#17/#18/#28, BLOCKED includes #16/#25. #06/#07/#11 are owner blockers; #17/#18 require owner-designated real records; #28 is excluded here because mascot changes are prohibited. #14 is the oldest item for which a bounded evidence-tool correctness fix can be made without owner credentials or production mutation.
- Existing `natural-live-error-evidence.mjs` already separates HTTP failures from browser transport failures and accepts only GET/HEAD plus exact allowlisted read-only RPC POSTs. Its current API does not require a trusted origin.
- `wird-14-28-natural-live-state-audit.mjs` captures request path/status but omits origin in both response and transport-failure records before calling the classifier.
- Existing focused tests cover HTTP failure, approved RPC POST, transport-only failure, and denied writes, but not cross-origin path collisions or missing/invalid origins.
- Existing production workflow runs on main-targeting PRs and has an owner-marked read-only evidence lane for `.github/workflows/`, `apps/web/scripts/`, and `docs/`, plus one narrowly scoped exact-file exception: `apps/web/src/lib/natural-live-error-evidence.mjs`. That file is the pure classifier support module consumed by the read-only audit; no broader `apps/web/src/lib/` path is permitted. The classifier test must enumerate the actual complete eight-file PR changed-file set and reject other `src/lib` files. No LIVE_DEMO credentials, authentication, role login, session creation, or production-write opt-in.
- The existing merged-PR UI/UX-only resolver must explicitly recognize this branch so the post-merge workflow remains public/read-only and captures Home/Login and public plans against the exact deployed merge SHA. The natural authenticated WIRD-14 audit selector will remain disabled.
- Current PR #473 evidence established the canonical Home hero, 8/40, 12/55, 16/70 USD admin-managed plans, 390/1440 geometry, and zero production mutations; this batch repeats that evidence against `cc7b174914f29945e967d0fb9f8fe65353832e15`, not against an old release.

## Planned files and changes

1. This plan file — first branch commit, before any code edits.
2. `apps/web/src/lib/natural-live-error-evidence.mjs`
   - Require a valid trusted Supabase origin as an explicit classifier input.
   - Count failed read HTTP responses only when their captured origin exactly equals that trusted origin, the path is under `/rest/v1/`, and the method is GET/HEAD or the exact approved read-only RPC POST.
   - Keep transport failures as a separate diagnostic class and apply the same exact-origin boundary.
   - Fail closed for missing, malformed, or mismatched origins.
3. `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs`
   - Capture request origin alongside method/path/status and pass the configured `supabaseOrigin` to the classifier.
   - Preserve the read-only request policy, exact deployment SHA/bundle pin, and zero-write/delete assertions.
4. `apps/web/scripts/natural-live-error-evidence.test.mjs`
   - Add exact-origin positive cases and negative cases for foreign origin, absent/invalid origin, transport failure, unapproved POST, and disallowed mutations.
5. `apps/web/scripts/wird-14-28-natural-live-state-audit-contract.test.mjs`
   - Require origin capture and trusted-origin classifier input; forbid the previous origin-blind response collection.
6. `.github/workflows/live-production-role-mushaf.yml` and `apps/web/scripts/live-production-role-mushaf-workflow.test.mjs`
   - Route this exact branch through the existing owner-marked workflow-only read-only lane.
   - Add this exact branch to merged UI/UX-only post-deploy classification so the post-merge proof remains unauthenticated/read-only and is pinned to the exact merge SHA.
   - Do not enable the natural authenticated audit, role credentials, mascot matrices, session operations, or any production write path.
7. Exact-head evidence publication (PR conversation comment; no standalone evidence file)
   - The initial plan proposed `docs/evidence/post-473-production-and-wird14-origin-boundary-2026-12-29.md`, but that file was not created and is explicitly withdrawn from this PR's deliverables. The exact-head package will instead be published as a PR #474 conversation comment after the final head's checks and artifacts are verified. The plan file records this correction; it is not itself evidence.

## Validation and acceptance

- Focused Node tests for the evidence classifier and audit/workflow contracts.
- Full `npm run check` and configured TypeScript builds via CI.
- On one identical final PR head, require both build runs, validate, GitGuardian, preview-eligibility, and `live-production-qa` to finish SUCCESS; SKIPPED, absent, stale-head, or in-progress checks are not PASS. Publish the complete exact-head evidence in the PR conversation comment; no separate evidence-doc file is claimed.
- Live QA must pin the PR baseline to `cc7b174914f29945e967d0fb9f8fe65353832e15`, read production only, verify Home/Login at 390px and 1440px, canonical hero, dynamic public plans/fingerprints, and zero production writes/deletes/mutations. Authentication remains `none`; no role entry is clicked.
- After a later Boss merge, require post-deploy public Home/Login and plans proof against the exact merge SHA; no authenticated audit is implied.
- Keep WIRD-14 PARTIAL and the map at 20 PROVEN / 7 PARTIAL / 2 BLOCKED; Nusuk stays `parityStatus=not_signed_off`.

## Explicit exclusions

No LIVE_DEMO, secrets, authenticated role login, session/class/meeting creation, production writes/deletes/cleanup, schema/RLS/migrations, app runtime/UI changes, landing redesign, mascot changes, price/package edits, Bottom Sheet redesign, #06/#07/#11, #438/#439, or deferred #200 activity. No PR other than this one batch.