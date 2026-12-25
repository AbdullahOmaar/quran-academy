# WIRD-14/28 Natural Live State Audit Implementation Plan

> **For agentic workers:** Implement this plan inline, task by task. Every change is read-only and must preserve the exact production data state.

**Goal:** Capture genuine loading, empty, and error states observed from the deployed application and its real backend responses, so WIRD-14 and WIRD-28 can advance only on natural evidence.

**Architecture:** Add one authenticated Playwright audit to the existing role workflow. It runs before merge against the exact current production base SHA/bundle and again after merge against the exact deployed merge SHA/bundle. It observes the real application without fulfilling or rewriting responses, slows only browser network delivery to make transient loading observable, and blocks all non-allowlisted PostgREST mutations. Missing natural states are recorded as `not_observed`, not synthesized or treated as pass evidence.

**Tech Stack:** Node.js, Playwright, GitHub Actions, JSON/PNG evidence with SHA-256 manifests.

**Spec:** `docs/evidence/post-379-readback-2026-12-25.md`, `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`, and this plan.

## Global Constraints

- Use `https://wirdacademy.pages.dev` and require exact deployed SHA and bundle identity.
- Authenticate only with existing owner-managed test credentials.
- Never create or change production sessions, users, records, prices, schemas, migrations, or secrets.
- Allow only existing read-only RPCs `academy_visible_people` and `halaqa_learning_progress`; block all other PostgREST writes.
- Never use `route.fulfill`, mock data, client-side fault injection, local fixtures, or injected error responses.
- Do not touch landing-page files or PR #200.
- Nusuk remains the official UI/UX reference; no new UI design from zero.
- Keep all forms as Bottom Sheets below the bottom bar, with internal scrolling; crowded flows use a dedicated page.
- Keep public package values sourced dynamically from admin-managed records; do not edit or save prices.
- Dormant features must show the designed “قريبًا” state, never raw technical errors.
- `BLOCKED-OWNER` real-class/student/teacher journey stays blocked without an owner-assigned real session.

## Review Focus

- Network throttling must delay real responses only; it must not synthesize any response body or status.
- Authentication POST is not an application-data mutation; only the two exact read-only RPC paths are allowed under `/rest/v1/`.
- A naturally absent state must be recorded as `not_observed`, not fabricated or used to promote an item.
- A real backend error must be captured verbatim in JSON diagnostics but customer UI must not expose raw backend details.
- 390px must retain the bottom navigation; 1440px must have no horizontal overflow.

---

### Task 1: Record #380 closeout and map baseline

**Files:**
- Create: `docs/evidence/post-380-readback-2026-12-25.md`
- Modify: `docs/evidence/post-379-readback-2026-12-25.md`
- Modify: `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`

- [ ] Record merge SHA `8c081c6a5f5fef0231ea14f59a982351cfea5107`, post-deploy run `51828579440`, deploy `51828129695`, filled-demo `51828152465`, build `51828129581`, and artifact IDs.
- [x] Promote only WIRD-22 based on exact post-deploy authenticated GET 200, local draft/remount baseline, and zero writes; keep WIRD-14/WIRD-28 partial.
- [x] Reconcile the 29-item map to 20 proven / 6 partial / 3 blocked and preserve Nusuk `not_signed_off` and WIRD-17 `BLOCKED-OWNER`.

### Task 2: Add natural-state live audit and contract tests

**Files:**
- Create: `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs`
- Create: `apps/web/scripts/wird-14-28-natural-live-state-audit-contract.test.mjs`

- [x] Test first: assert exact SHA/bundle pinning, authenticated role credentials, 390/1440 capture, no `route.fulfill`, no fixture injection, exact read-only RPC allowlist, mutation abort, and `not_observed` outcomes.
- [x] Implement a Playwright audit for student/teacher/admin at 390×844 and 1440×1000. Capture actual app loading state during a throttled real navigation/reload, then settled natural empty/error/mascot states from actual responses.
- [ ] Record request/response status, natural visible states, screenshot paths, runtime errors, writes blocked, and SHA-256 for every capture. Missing states remain explicitly unobserved.

### Task 3: Integrate post-deploy evidence

**Files:**
- Modify: `.github/workflows/live-production-role-mushaf.yml`

- [x] Run the natural-state audit on the PR against the exact production base SHA/bundle, then again after deployment against the exact merged SHA/bundle.
- [x] Upload JSON/PNG/SHA-256 evidence even when an audit fails; never downgrade existing CI gates or treat skipped as success.
- [ ] Require the audit process itself to complete safely, but do not require unavailable natural backend states to exist; their absence keeps the corresponding map items PARTIAL.

### Task 4: Verify and close

**Files:**
- Modify: `docs/evidence/post-380-readback-2026-12-25.md`
- Modify: `docs/evidence/wird-29-item-evidence-closeout-2026-12-23.md`

- [x] Run focused Node contract tests and syntax checks locally (505/505 non-Quran tests pass; the three Quran smoke tests cannot run in this checkout because the untracked `public/quran/hafs` payload is absent); run the full validate/build×2/GitGuardian/live-production-qa gates on one exact PR head.
- [ ] Merge only when all required checks are completed SUCCESS on the same head; verify deployment and live 390/1440 home/login, packages, Quick Access, and read-only authenticated captures.
- [ ] Update the map only where natural evidence meets the item definition; preserve partial/blocked classifications otherwise.
