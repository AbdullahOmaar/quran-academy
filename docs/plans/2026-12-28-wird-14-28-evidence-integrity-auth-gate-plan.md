# Plan — WIRD-14/28 evidence integrity and fail-closed Nusuk auth gate

Date: 2026-12-28
Base/main SHA: `a7f5c64ac5c3f690e53c0682e429fc5684f2c8eb`
Branch: `test/wird-14-28-auth-gate-negative-2026-12-28`
Scope: one read-only evidence/security batch. No production login, no `LIVE_DEMO_*` variables or session IDs, no Supabase writes, no session creation/reuse, no production data changes, no schema/RLS/secrets/price changes, and no changes to the public landing page.

## Inspection findings

1. The canonical map is 20 PROVEN / 7 PARTIAL / 2 BLOCKED. Actionable evidence gaps include #14 (natural backend error not observed) and #28 (natural mascot/backend error state not observed). #17/#18 require real assigned-session evidence; #16/#25 remain owner-blocked; #06/#07/#11 require owner inputs. No missing evidence may be fabricated or upgraded using a local fixture.
2. Student insight section dependencies are already source-specific: daily/streak requires plans plus ready plan days; juz map requires approved assessments; recurring focus requires assessments plus recitation errors; monthly recap requires plans, plan days and assessments. The resolver and exhaustive source-combination test exist and must remain intact.
3. #14/#28 already have controlled candidate-preview failure coverage and truthful loading/empty/error UI. These controlled faults prove safe UI behavior only; they are not natural production evidence and cannot promote the map.
4. Workflow #442 uses exact owner-approved branch + non-empty approval reference + `WIRD_AUTH_READS_APPROVAL_TOKEN=true` to set `live_auth_approved`. Each role credential is separately gated by that output. Authenticated Nusuk theme capture and its dependent comparison are gated by the same approval. The existing contract test checks these conditions, but its negative case can be made explicit for an arbitrary unlisted branch across credential injection and Nusuk comparison, not only production writes.
5. The post-#443 public-only readiness run verified exact production SHA/bundle, home/login, public assessment Bottom Sheet and desktop public homepage at 390/1440. Authenticated production roles remain BLOCKED-OWNER; no authenticated live claim is made.

## One implementation plan

1. Keep this plan as the first branch commit before implementation.
2. Add a focused negative test to `live-role-audit-contract.test.mjs` using an arbitrary unlisted branch (for example `qa/unlisted-negative-branch`). Simulate the approval predicate with no approved branch/reference/token and assert:
   - live-production-qa still runs for any PR targeting main;
   - every `LIVE_DEMO_STUDENT/TEACHER/ADMIN_EMAIL/PASSWORD` expression resolves to an empty value for the unlisted branch;
   - `live_auth_approved` remains false;
   - the authenticated Nusuk theme matrix and official live comparison are not eligible to run;
   - no test fixture branch is hard-coded into the workflow.
3. Add explicit assertions that the authenticated Nusuk comparison depends on successful authenticated theme capture and the exact owner approval gate, while official public reference-asset capture remains separate and does not receive role credentials.
4. Add a small evidence-integrity regression for #14/#28 proving controlled/injected preview faults are labeled as injected/preview-only and cannot be represented as natural live-state evidence or upgrade the 20/7/2 map.
5. Do not change product UI unless the inspection uncovers a concrete defect within this safe scope. Preserve the existing student insight dependency resolver, the 30-juz approved-assessment source, mascot loading/empty/error components, and reduced-motion behavior.
6. Run the focused node tests and full `npm run check` / build through the required CI. Required exact-head gates: validate, build x2, GitGuardian and live-production-qa; every one must finish SUCCESS on the same final head. SKIPPED is not PASS.
7. After merge, verify the automatic Cloudflare deployment and exact `version.json`/bundle SHA, public home/login and responsive 390/1440 evidence. Delete the merged branch only after merge and deploy verification.
8. Record #14/#28 as PARTIAL unless natural, authenticated production evidence becomes available through a separately approved non-demo read-only identity path. Do not attempt #17/#18 owner-controlled session flows.

## Files expected

- `docs/plans/2026-12-28-wird-14-28-evidence-integrity-auth-gate-plan.md` (this first commit).
- `apps/web/scripts/live-role-audit-contract.test.mjs` (negative auth/Nusuk branch assertions).
- `apps/web/scripts/wird-14-28-natural-live-state-audit-contract.test.mjs` (natural-versus-injected evidence provenance).\n- `apps/web/scripts/wird-14-28-learning-state-closeout.test.mjs` (independent source availability, no fabricated zeroes, assessment-only juz coverage, loading/empty/error and Bottom Sheet regression).\n- `apps/web/scripts/wird-17-calendar-next-session-recovery.test.mjs` (keep workflow-only lane regression aligned with the explicit security-only PR).\n- `.github/workflows/live-production-role-mushaf.yml` (route this exact security-only PR through the workflow-only lane; explicit auth and write gates remain unchanged).
- `docs/evidence/post-443-wird-14-28-auth-gate-readback-2026-12-28.md` (after merge only).

## Preserved product and owner constraints

- Nusuk remains the ready UI/UX reference; no from-scratch redesign and no parity sign-off (`not_signed_off`).
- Forms remain Bottom Sheets from below the persistent bottom bar; the bar stays visible/pressable; sheet content scrolls internally; crowded forms remain dedicated pages.
- Admin packages/prices remain dynamically sourced; no edits or financial writes.
- Public landing remains unchanged; mascot motion remains inside the authenticated app only.
- Dormant features keep designed “قريبًا” states; no raw backend errors.
- No Cloudflare intermediary operation, repeated credential/card access, disabled automatic deployment, production writes/deletes, or demo-session variables.
- #06/#07/#11 are not used as a blocker for unrelated work. #200 remains deferred and untouched.
- Keep one branch/one PR until merge, deployment verification, and merged-branch deletion.
