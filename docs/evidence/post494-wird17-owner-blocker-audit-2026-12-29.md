# WIRD-17 audit after #494 — owner blocker remains open

Date: 2026-12-29 (EET)  
Main/base SHA: `2c7abc2e588351722a9a9ad9d053edb92d26683b`  
Audit branch: `docs/post494-wird17-owner-blocker-audit-2026-12-29`  
Plan: [2026-12-29-post494-wird17-owner-blocker-audit-plan.md](../plans/2026-12-29-post494-wird17-owner-blocker-audit-plan.md)

## Verdict

**WIRD-17 remains PARTIAL. No evidence-map promotion is justified in this batch.**

The code-level waiting-state contract is present and guarded by existing tests. The missing proof is not another local/preview rendering: it is a current, owner-authorized authenticated observation of a real upcoming teacher session assigned to the teacher under test. The latest recorded WIRD-17 disposition says that the authenticated schedule-readiness audit was skipped because owner-managed student/teacher credentials and an owner-assigned real upcoming teacher session were not supplied/authorized. The older authenticated production blocker record found no legitimate visible teacher session. No session may be created, reused, or fabricated to fill this gap.

Canonical map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. Nusuk remains `not_signed_off`.

## 1. Source inspection — قريت

Inspected current `main` at `2c7abc2e588351722a9a9ad9d053edb92d26683b`:

- `apps/web/src/ScheduleWaitingState.tsx` — blob `af0b5fe72085ab02c377c185833d6078255dc5ea`. Teacher and student waiting messages are distinct; the waiting component only exposes a next-session selector when an existing `nextSession` is supplied. It has no form or meeting URL in this state.
- `apps/web/src/App.tsx` — blob `2a175143c105082deb00ce257bd2c66d6abd913c`. Calendar recovery uses the existing role-scoped session list; the selected date can offer the next actual upcoming session. Missing academy timezone fails closed rather than inheriting the device timezone.
- `apps/web/src/lib/session-utils.ts` — blob `93d1984c321dded0a5c813b74974657992626f9d`. Upcoming sessions are filtered by planned/active status and valid real start/end times, then sorted; missing timezone does not manufacture a local schedule.
- `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs` and `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs` — existing contract coverage includes real-list recovery, role scoping, no fabricated sessions/meeting links, timezone fail-closed behavior, safe display, and the owner/auth gate. Both are already in the canonical `apps/web/package.json` `npm run check` chain.
- `.github/workflows/live-production-role-mushaf.yml` — authenticated role credentials are withheld unless the exact branch, approval reference, and owner-controlled approval token all match. This docs-only branch is not an approved authenticated-read branch. The schedule-readiness script itself requires existing owner-managed student/teacher credentials and an exact deployed SHA/bundle.

This is source inspection only. It does not establish current natural authenticated production behavior.

## 2. Existing test and production evidence — اختبرت / شفت حي (historical, bounded)

### Contract test coverage

The two existing WIRD-17 tests are part of the standard build/check chain. They assert the source contract and workflow safeguards; they do not log into production or prove that a real assigned teacher session currently exists. This batch will rely on their fresh exact-head CI results, not relabel historical tests as newly executed.

### Historical authenticated production blocker

The repository's archived evidence at `docs/evidence/wird-14-17-nusuk-390-closeout-2026-12-24/` records:

- Origin: `https://wirdacademy.pages.dev`.
- Deployed SHA at that observation: `b61213ed9c0c6cfcefb8aaad3da5419584a7627b`.
- Route: `/teacher?tab=calendar`, viewport 390px.
- Authentication classification: authenticated Supabase teacher.
- 50 session rows were loaded, but zero legitimate visible real session rows and zero calendar rows were present.
- The blocker states that no legitimate session was assigned and visible for that teacher. It explicitly says no session creation, meeting URL, production write, or delete was attempted.
- Provenance classifies the teacher waiting screenshot as a live production quick-access demo route, not an authenticated Supabase session; the blocker JSON is the separately identified authenticated observation. Loading/error were not captured, and no production error was injected.

This is a historical live observation on its recorded SHA, **not a fresh live check on current main**.

### Latest disposition after #468 (2026-12-29)

`docs/evidence/post468-live-public-and-wird17-disposition-2026-12-29.md` records:

- Public production QA succeeded on its own exact deployed SHA and verified only the public Home/Login scope described there.
- The authenticated `Audit WIRD-17/18 schedule readiness (read-only)` and evidence upload were **SKIPPED**; candidate-preview schedule audit/upload were also **SKIPPED**.
- WIRD-17 promotion still required owner-managed student/teacher credentials and a real owner-assigned upcoming teacher session; neither was supplied/authorized for that batch.
- The document explicitly retained WIRD-17 as PARTIAL and the map as 20/7/2.

SKIPPED is not PASS. Public Home/Login success does not imply WIRD-17 authenticated session proof.

## 3. Why no further real proof can be produced safely now

The acceptance evidence requires all of the following together:

1. An existing, owner-designated upcoming teacher session that is legitimately assigned to the authenticated teacher.
2. Owner-authorized existing student/teacher identities and approval for the exact authenticated read-only workflow.
3. A current exact-release observation of the teacher calendar/waiting state at the required viewports, with the same real session identity traceable and no fabricated meeting link.
4. A read-only network boundary and explicit zero-write/zero-delete record.

What is available in the repository is source/test coverage, historical authenticated evidence showing no real assigned session, and a later owner-gated audit that was skipped. No new owner approval, identity, or real assigned session is present in this batch context. A local fixture, a seeded demo row, a synthetic screenshot, a public route, or a new session would not satisfy the acceptance criterion.

Therefore this batch does not run authenticated WIRD-17 QA and does not attempt to acquire/use `LIVE_DEMO_*` credentials. The standard PR live QA may still execute its public/read-only checks; any authenticated WIRD-17 step remains explicitly SKIPPED/owner-blocked.

## 4. Boundaries and unchanged ledger

- WIRD-17: **PARTIAL**.
- Evidence map: **20 PROVEN / 7 PARTIAL / 2 BLOCKED**.
- Nusuk parity: `not_signed_off`.
- #200: deferred and untouched.
- Landing page: unchanged.
- Admin-managed pricing: unchanged and dynamic.
- Forms/Bottom Sheets: unchanged; existing policy remains in force.
- Production writes/deletes: **0**.
- Supabase mutations, schema, RLS, migrations, secrets, auth/session creation/reuse, meeting-link creation, and cleanup: **none**.
- No product UI, CSS, pricing, or workflow approval settings changed.

## 5. Exact next evidence required (owner-owned)

To revisit WIRD-17, Boss must provide/authorize an already-existing real upcoming teacher session assigned to the intended teacher and approve the exact authenticated read-only workflow branch/reference. Once those inputs exist, run the existing schedule-readiness audit against the exact deployed SHA and bundle. Until then, keep PARTIAL; do not substitute fixtures or promote the map.

## 6. This batch's verification status

This document is an evidence-boundary audit. It does not claim that current production was opened during authoring. Exact-head PR CI, build, and public live QA outcomes will be reported separately in the final PR evidence comment. Any failure, head movement, or skipped required check will be reported explicitly; no skipped result will be treated as PASS.
