# WIRD-028..077 — consolidated residual closeout batch

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base: `e7dacf9cfe94ffc9730a8053c978ae7095e6a762`
Branch: `feat/wird-028-077-residual-closeout-2026-12-17`
PR #200: explicitly out of scope and untouched.

## 1. Goal

Close the remaining safe implementation, regression, and release-evidence gaps across WIRD-028..077 in one consolidated batch. The individual feature batches are already represented on main by PRs #191, #196..#205, and #210. This is a residual audit and evidence closeout, not a rewrite or duplicate implementation of already-merged work.

No item may be marked complete from a source read alone. Keep READ / TESTED / LIVE-OBSERVED evidence distinct. Existing implementation is retained unless an executable test, current source inspection, or live proof identifies a concrete defect.

## 2. Preflight facts

- Current main is `e7dacf9cfe94ffc9730a8053c978ae7095e6a762`, the squash merge of PR #210.
- PR #210 is merged; no other open PR was found except owner-reserved PR #200.
- Cloudflare Pages project `wird-academy-demo` is configured for the canonical repository's `main` branch with automatic production deployments enabled.
- Production deployment `f07c6fe9-7e5f-4ebf-8ffc-dff3b6b75eab` completed build and deploy successfully for exact commit `e7dacf9cfe94ffc9730a8053c978ae7095e6a762`.
- Live release workflow `49940513701` passed. It proved exact bundle parity: `/assets/index-ovr6iWK4.js` and identical local/live SHA-256 `f57320d09dd6eaf8aecb78093396535ce5d552674de84124113f50392ba9ee66`.
- Live 390px workflow proved homepage and `/login` HTTP 200, Arabic/English widths 390/390 with no horizontal overflow, four service cards, five FAQ items, inquiry form visible, and designed plans fallback visible when no active plans are returned. Three quick-access role entries were visible and navigable. Demo Bottom Sheet internal scroll and bottom-nav hit-test passed.
- Authenticated student/teacher/admin production login was skipped because all six owner-managed `LIVE_DEMO_*` secrets are absent. This remains BLOCKED-OWNER, not a pass.
- WIRD-028..077 work is already represented by merged feature batches: #191 (028..032), #196 (033..037), #197 (038..042), #198 (043..047), #199 (048..052), #201 (053..057), #202 (058..062), #203 (063..067), #204 (068..072), #205 and #210 (073..077).
- PR #200 must remain untouched. Automatic deployment must remain enabled.

## 3. Residual work packages

### A. Truth, sessions, notifications and role access (WIRD-028..032)
- Re-run exact-main CI contracts and student→teacher→admin fixture journey for nearest upcoming class, notification count, deduplicated postponement queue, meeting-link status copy, and designed loading/empty/error/Coming Soon states.
- Keep the six authenticated live demo secrets as BLOCKED-OWNER. Never use localStorage/sessionStorage impersonation or create/reset accounts.

### B. Authorization, meeting links, storage, worker and secrets (WIRD-033..037)
- Verify adversarial JWT/RLS SQL is wired in both clean-schema and ordered-migration workflows; inspect results and negative cases.
- Verify meeting join only exposes the server-authorized URL; private profile media remains UID-scoped and stores object paths, not signed URLs.
- Keep `OS207_WORKER_SECRET` BLOCKED-OWNER; no secret creation, production invocation, or service-role operation.
- Preserve the existing secure provisioning and browser-secret scanning behavior.

### C. Public acquisition and plans (WIRD-038..042)
- Verify four service cards, FAQ, placement request, dynamic admin-managed plans and the designed no-active-plan fallback on the current deployed build.
- Do not fabricate a contact destination, response-time promise, testimonials, or guarantees.
- Keep analytics persistence/retention activation BLOCKED-OWNER unless already explicitly authorized; no external analytics SDK or tracking identifiers.

### D. Scheduling and classroom lifecycle (WIRD-043..047)
- Recheck teacher availability, conflict-safe scheduling, room/session lifecycle and role boundaries against current source, SQL contracts and role journey.
- Fix only reproducible failures; do not mutate production records or invent classroom/provider credentials.

### E. Learning, Mushaf, recitation and homework (WIRD-048..052)
- Verify configurable daily goal remains unset until admin configuration, error ledger preserves private teacher notes, homework attachment lifecycle is private and tenant-scoped, and teacher/student position sync remains corpus-independent.
- WIRD-050 Hafs source/version/riwayah/license/stable word IDs are BLOCKED-OWNER: no Quran text or guessed segmentation.
- WIRD-051 external audio provider/cost/consent/retention is BLOCKED-OWNER: manual teacher review remains the safe path.

### F. Chat, notifications, reminders, social and reviews (WIRD-053..057)
- Verify conversation-scoped realtime cleanup/deduplication, idempotent reminders, academy-member visibility and moderation, and approved teacher-review eligibility.
- Email/push delivery provider, sender domain, consent, credentials and cost remain BLOCKED-OWNER; no real outbound delivery.

### G. Admin operations, audit, finance and certificates (WIRD-058..062)
- Verify priority center/search permission filters, append-only audit semantics, import/export preview and redaction, and designed unavailable states for backup/restore.
- No payment gateway, currency default, refund/settlement policy, price activation, certificate legal text, signer, public verification or issuance authority without owner approval. Record all as BLOCKED-OWNER.

### H. Mobile shell, localization, theme and accessibility (WIRD-063..067)
- Run the 390px role × language × theme accessibility and overlay matrix; verify focus lifecycle, 44px touch targets, 12px readable text floor, mixed-direction content, persistent navigation and sheet geometry.
- Resolve any reproducible untranslated UI, focus, overflow, contrast or nav hit-test regression without weakening axe or geometry assertions.
- Keep the broader G1 localization closeout issue open until its full role-route acceptance and canonical Ous evidence are complete.

### I. Performance, PWA and release operations (WIRD-068..072)
- Verify lazy route chunks, initial bundle budget, optimized image report, service-worker private-route exclusions, offline fallback/recovery, `/version.json`, `/health.json`, and rollback runbook against current main.
- Produce measured before/after Lighthouse/network evidence only if the existing workflow can collect it reproducibly; no guessed performance percentages.
- Monitoring provider/retention/ingestion/cost and licensed self-hosted Arabic font remain BLOCKED-OWNER.

### J. Modularization, localization governance and release evidence (WIRD-073..077)
- Continue only behavior-preserving extraction where a concrete high-cost module and consumer boundaries are evidenced.
- Keep one canonical implementation per domain, compatibility exports where required, and contracts that follow the real source module boundaries.
- Add no parallel app, new design system, or speculative refactor.

## 4. One implementation plan

1. Inspect exact main source, workflows, test wiring, and current artifacts for the packages above. Produce a task-by-task status table: READ / TESTED / LIVE-OBSERVED / BLOCKED-OWNER / NOT-RUN.
2. Run the full available CI locally/through repository workflows: production build, `npm run check`, clean-schema and ordered-migration SQL, adversarial RLS, PWA/offline, axe, responsive 390px/1440px, and full role fixture journey.
3. For every failure, identify the root cause and write a narrow correction plan before editing. A second failure for the same root cause triggers a stop-and-replan, not repeated blind edits.
4. Fix only proven gaps in this same branch and PR. Preserve existing Nusk/Wird UI, dynamic prices, Bottom Sheet/nav geometry, and designed Coming Soon states.
5. Update the consolidated evidence record with exact command/workflow IDs, head SHA, test outcomes, deployment SHA, bundle path/hash, and owner blockers. Never convert skipped to passed.
6. Push only after the local full check is green. Require Build + Validate + GitGuardian + database/role checks to pass on the exact final PR head.
7. Squash merge only when every non-owner gate is green; let the existing automatic Pages deployment run. Verify Cloudflare deployment, exact bundle parity, and live 390px home/login/quick-access/sheet checks after merge.

## 5. Files expected

- `docs/plans/wird-028-077-residual-closeout-plan-2026-12-17.md` (this pre-implementation plan)
- `docs/evidence/wird-028-077-residual-closeout-2026-12-17.md` (task-by-task evidence and blockers)
- Existing workflow/test/source files only where the audit demonstrates a concrete missing gate or defect.
- No PR #200 files, no new migrations or hosted data changes unless a current failing contract proves the need and owner authorization exists.

## 6. Acceptance

- All executable non-owner checks pass on the exact final PR head; no skipped check is called passed.
- No regression to mobile 390px, Arabic/English, light/dark, persistent navigation, Bottom Sheets, pricing source, or role isolation.
- Production deployment matches the merged main SHA and live bundle path/hash.
- Public 390px home/login/quick-access/sheet checks pass.
- Authenticated role access and all listed owner decisions remain explicitly BLOCKED-OWNER until supplied/approved by the owner.
- PR #200 untouched; automatic deployment remains enabled.

## 7. BLOCKED-OWNER register

- Six `LIVE_DEMO_*` secrets: authenticated student/teacher/admin live journeys.
- `OS207_WORKER_SECRET`: live offline-worker invocation/retry/lease proof.
- Hafs Mushaf source, version, riwayah, license and stable word IDs.
- WIRD-048 daily memorization default configuration.
- WIRD-051 audio provider, budget, consent and retention.
- Public contact destination, analytics activation/retention, placement response promise.
- Email/push provider, sender domain, consent, credentials and recurring cost.
- WIRD-061 finance policy: currency, settlement/reversal/refund/credit rules and payment provider.
- WIRD-062 certificate legal text, signer, personal fields, issuance/revocation and verification authority.
- WIRD-071 monitoring provider, endpoint, retention and cost.
- Licensed self-hosted Arabic font.
- WIRD-048/050/051 and other owner decisions recorded in source plans; do not infer or activate them.
- Canonical Ous task/record link and any Ous status mutation not independently verified.
- PR #200: completely out of scope; do not inspect, modify, merge, close or reference its contents beyond recording that it is reserved.
