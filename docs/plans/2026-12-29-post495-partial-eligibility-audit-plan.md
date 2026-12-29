# Plan — post-#495 partial evidence eligibility audit

Date: 2026-12-29 (EET)
Base/main SHA: `f5099954af1ba600faa1bfdd2e8654ae9c5681ac`
Branch: `docs/post495-partial-eligibility-audit-2026-12-29`
Scope: evidence-only audit; no product or workflow behavior changes.

## Goal and candidate selection

Re-evaluate all seven current PARTIAL entries in the 20/7/2 evidence map and select the highest-value item that can be advanced with genuine, verifiable evidence under the current owner boundaries.

**First candidate: WIRD-28 — natural mascot loading/empty/error states.** It has broad user impact across student, teacher, and admin, and a well-defined 3-role × 2-theme × 3-state × 390/1440 acceptance matrix. However, existing local fixtures and client-side fault injection do not prove natural authenticated backend states. The current natural audit requires owner-managed authenticated identities and naturally occurring backend responses. If this owner gate is confirmed, move to the next candidate rather than substitute fixtures.

## Candidate fallback order and gates

1. **WIRD-14 — learning loading/empty/error states:** same natural authenticated backend provenance requirement; existing preview fixtures and source contracts do not establish natural backend outcomes. Requires owner-authorized existing student/teacher/admin identities and current naturally occurring states.
2. **WIRD-18 — postponement lifecycle:** requires an owner-designated existing non-zero postponement record for read-only observation; any persistence/write claim additionally requires explicit owner authorization. No create/update/approve/reject operation is permitted.
3. **WIRD-17 — teacher waiting:** requires a real existing upcoming session assigned to an owner-authorized teacher identity and an approved authenticated read-only run. No fixture or session creation.
4. **#11 — profile media:** requires an owner-authorized test identity and an approved non-production media target to prove picker/selection/upload/save/reload. No production upload.
5. **#06 — Nusuk card density/alignment:** requires raw in-app Nusuk captures for like-for-like role/screen/state comparison; store artwork is not equivalent.
6. **#07 — Nusuk tokens:** requires a trusted, owner-approved token source/export with provenance; screenshots do not define tokens.

The fallback audit stops at the first genuinely owner-independent acceptance path if one is found. If every candidate remains owner-gated, record each exact missing input and stop without promotion.

## Files

1. This plan: `docs/plans/2026-12-29-post495-partial-eligibility-audit-plan.md`.
2. Evidence disposition: `docs/evidence/post495-partial-eligibility-audit-2026-12-29.md`.

No source, tests, app UI, landing page, prices, admin catalog, Bottom Sheets, Nusuk assets, database, workflows, secrets, schema, RLS, migrations, or production data are to be changed.

## Verification and evidence rules

- Re-read the current main evidence ledger and the latest item-specific audit records, source contracts, and relevant workflow gates.
- Separate `قريت`, `اختبرت`, and `شفت حي`; do not relabel historical or preview evidence as current live proof.
- Run no authenticated workflow without owner authorization and existing approved identities/records.
- No fixture, synthetic screenshot, injected backend fault, transport error, or public route may substitute for natural authenticated evidence.
- If a suitable non-owner-gated item exists, execute only its existing read-only/local-safe audit and collect exact provenance. Otherwise document why each candidate is blocked.
- CI on the eventual PR head must be terminal on one immutable full SHA. `SKIPPED` is not PASS; bootstrap fail-closed remains visible until Boss issues a trusted exact-head PASS.
- Confirm zero production writes/deletes and zero Supabase mutations.

## Acceptance / stop conditions

- The evidence report lists the seven partials and exact closure evidence for each.
- The map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED** unless new evidence meets the actual acceptance criterion.
- WIRD-17 remains PARTIAL without an owner-authorized real upcoming assigned teacher session.
- Nusuk remains `not_signed_off`; owner blockers #06 (raw 390 capture), #07 (token source), and #11 (non-production test environment) remain explicit.
- #200 remains untouched. One branch and one Draft PR only.
- No Ready transition, assistant PASS, self-merge, or push after Boss's exact-head verdict.
