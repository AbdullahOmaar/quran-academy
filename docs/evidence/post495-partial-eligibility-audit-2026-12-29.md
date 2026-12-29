# Post-#495 partial-item eligibility audit — no owner-independent promotion

Date: 2026-12-29 (EET)  
Repository: `AbdullahOmaar/quran-academy`  
Main/base SHA: `f5099954af1ba600faa1bfdd2e8654ae9c5681ac`  
Plan: [2026-12-29-post495-partial-eligibility-audit-plan.md](../plans/2026-12-29-post495-partial-eligibility-audit-plan.md)

## Verdict

**No current PARTIAL item has a complete, owner-independent acceptance path under the active safety boundaries. No item is promoted.** The highest-value first candidate was WIRD-28 because natural loading/empty/error behavior affects all three roles. Its natural-state proof requires owner-managed authenticated identities and genuine backend states; the available controlled visual matrix uses local/demo fixtures or client-side read-only fault injection. The audit therefore moved through the remaining candidates and found an explicit owner dependency for each.

The canonical evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. Nusuk remains `not_signed_off`. This is a documented eligibility result, not a completion claim or a product fix.

## 1. WIRD-28 — first candidate; owner-blocked

**Why first:** broad student/teacher/admin impact and a defined 3-role × 2-theme × 3-state × 390/1440 visual acceptance matrix.

### قريت — source and contract inspection

- `apps/web/scripts/wird-28-live-mascot-state-matrix-contract.test.mjs` asserts the controlled matrix's role/theme/state coverage, exact viewports, provenance, screenshots and no-write boundary.
- `apps/web/scripts/wird-28-mascot-state-matrix-contract.test.mjs` identifies the older matrix as a local seeded demo fixture.
- `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` is a separate natural observation path. It requires existing owner-managed `LIVE_DEMO_*` student, teacher and admin credentials, exact deployed SHA and bundle, and uses actual browser responses without response interception. It permits only the enumerated read-only RPCs and blocks other Supabase mutations.
- `apps/web/scripts/wird-14-28-natural-live-state-audit-contract.test.mjs` explicitly distinguishes controlled WIRD-28 fault injection from natural WIRD-14/28 evidence.

### Evidence boundary

Existing WIRD-28 screenshots and controlled 503 injection are useful controlled UI evidence, but they are **not natural authenticated backend states**. The natural audit cannot run without the owner-authorized identities and current deployment inputs. This batch does not access or infer credentials and does not manufacture a backend error.

**Disposition: PARTIAL. Owner input required:** authorize existing student/teacher/admin test identities for the exact read-only natural audit (or provide an approved equivalent non-production authenticated environment with naturally occurring states).

## 2. WIRD-14 — next candidate; same owner dependency

### قريت

- The same natural audit script requires the three existing owner-managed role identities and exact deployed SHA/bundle.
- The contract test verifies that natural evidence comes from actual responses, not route interception or synthetic errors, and distinguishes HTTP backend responses from transport failures.
- The existing learning matrix is explicitly local-preview fixture evidence, not a natural backend error observation.

### Evidence boundary

Public Home/Login success, source contracts, preview loading/empty/error states, rejected promises, injected HTTP faults, and transport failures cannot establish the missing natural authenticated learning-state behavior. No approved role credentials were available in this batch context, and no natural backend error was observed.

**Disposition: PARTIAL. Owner input required:** authorize existing role identities and the natural read-only audit. No account creation or fault injection.

## 3. WIRD-18 — next candidate; owner-designated record missing

### قريت

- `apps/web/scripts/wird-17-18-schedule-readiness-live.mjs` is gated by existing owner-managed student/teacher identities and exact release provenance.
- `apps/web/scripts/live-postponement-390.mjs` fails closed unless it receives an existing owner-designated postponement session, student/admin identities, and an explicit production-write opt-in. It records `BLOCKED-OWNER` when those inputs are absent.
- `apps/web/scripts/postponement-guards.test.mjs` covers role/session ownership, idempotency and atomic RPC contracts; those source tests do not prove a real persisted lifecycle.

### Evidence boundary

No existing non-zero owner-designated postponement request/session is identified in the current batch evidence. A real create/decision/persistence lifecycle would write production data and is prohibited without explicit owner authorization. No request was created, approved, rejected, or changed.

**Disposition: PARTIAL. Owner input required:** identify an existing authorized non-zero request/session for read-only inspection; any write/persistence proof requires a separate explicit owner decision. No synthetic record.

## 4. WIRD-17 — next candidate; real assigned session missing

The post-#494 audit `post494-wird17-owner-blocker-audit-2026-12-29.md` records the existing source contracts and the historical authenticated observation with zero legitimate visible assigned teacher sessions. The latest authenticated schedule-readiness disposition was SKIPPED because owner-managed identities and a real owner-assigned upcoming teacher session were not supplied/authorized.

**Disposition: PARTIAL. Owner input required:** an already-existing real upcoming session assigned to an authorized teacher identity, plus approval for the exact authenticated read-only workflow. No fixture, session creation, reuse, or meeting-link creation is acceptable.

## 5. #11 — profile media; non-production target missing

### قريت

- `apps/web/scripts/wird-109-113-profile-media-recovery.test.mjs` covers account-scoped media reads, stale-response rejection, supported MIME types, 3 MiB limit, private storage path, and the ordering of object upload, profile-path persistence, then signed URL return.
- These are source/contract checks. They do not prove the end-to-end file selection, upload, save, and reload flow against an approved non-production media target.

**Disposition: PARTIAL. Owner input required:** an owner-authorized existing test identity and approved non-production storage/media target. No production upload or account mutation.

## 6. #06 — Nusuk card density/alignment; raw reference missing

The current audit records official Nusuk store assets as promotional material, not equivalent raw in-app screens. Existing Wird screenshots and directional composites cannot support a like-for-like role/screen/state density comparison.

**Disposition: PARTIAL. Owner input required:** raw official Nusuk in-app capture at 390px for the matching role/screen/state. No greenfield redesign and no parity sign-off.

## 7. #07 — Nusuk tokens; source of truth missing

Existing screenshots and diagnostics can document rendered geometry but cannot establish approved font, color, radius, spacing or token values with provenance.

**Disposition: PARTIAL. Owner input required:** an owner-approved internal token export/source or explicit approved values with provenance. No token reconstruction from screenshots.

## 8. Fallback result

The fallback order was exhausted:

| Order | Partial | Value / evidence gap | Result |
|---:|---|---|---|
| 1 | WIRD-28 | Natural role/theme/state behavior; controlled fixtures are not natural backend evidence | Owner identities + natural states required |
| 2 | WIRD-14 | Natural authenticated learning loading/empty/error outcomes | Owner identities + natural states required |
| 3 | WIRD-18 | Real non-zero postponement lifecycle | Owner-designated existing record; writes separately gated |
| 4 | WIRD-17 | Real upcoming teacher-assigned session | Owner-designated existing session + authenticated read-only approval |
| 5 | #11 | Upload/save/reload media lifecycle | Owner test identity + non-production media target |
| 6 | #06 | Like-for-like Nusuk density comparison | Raw Nusuk in-app 390px capture |
| 7 | #07 | Approved UI tokens | Owner-approved token source and provenance |

No candidate can be advanced honestly without one or more owner inputs. The next executable product-evidence batch must begin only after the relevant owner input is supplied. This document intentionally does not convert the missing owner inputs into assistant-generated substitutes.

## 9. Evidence classifications and what was not done

- **قريت:** current main evidence records, the post-#494 WIRD-17 audit, WIRD-14/28 natural audit and contract tests, WIRD-28 controlled matrix contracts, postponement guards/readiness scripts, and profile-media recovery contracts were inspected.
- **اختبرت:** no new product test was run in this audit; exact-head PR CI will be reported separately. Existing test contracts are described as inspected, not newly executed.
- **شفت حي:** no new authenticated or live production partial-item observation was performed in this audit. Historical live observations retain their original SHA and scope; they are not represented as current-head proof.
- No production writes/deletes, no authentication, no account/session/request creation or reuse, no file upload, no meeting-link creation, no Supabase mutations, schema, RLS, migrations, secrets, or cleanup.
- Landing page unchanged. Prices/packages remain dynamic from admin-managed records. No UI, Bottom Sheet, or Nusuk assets changed.
- Nusuk remains `not_signed_off`; ready-made Nusuk UI/UX remains the reference, not a greenfield redesign.
- #200 remains deferred and untouched.
- Explicit owner blockers remain: **#06 raw Nusuk 390 capture; #07 token source; #11 non-production test environment**.
- WIRD-17 remains PARTIAL pending the real owner-assigned upcoming teacher session and authorized authenticated read.
- Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.

## 10. Next owner-owned inputs

1. For WIRD-28/WIRD-14: authorize the existing role identities and exact natural read-only audit.
2. For WIRD-18: designate an existing non-zero request/session; separately decide whether any write proof is authorized.
3. For WIRD-17: designate an existing upcoming teacher-assigned session and approve the exact read-only audit.
4. For #11: approve a non-production test identity and media target.
5. For #06/#07: supply raw Nusuk 390 in-app references and the approved token source.

Until the applicable inputs exist, the correct state is PARTIAL, not PASS.
