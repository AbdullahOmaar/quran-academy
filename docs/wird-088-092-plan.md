# WIRD-088..092 — implementation and evidence plan

**Branch:** `feat/wird-088-092-assessment-notifications-live390`  
**Base:** `main` at `33515a6d6a79903ec9fbdf3078d1a46bddde64ad`  
**Isolation:** PR #200 is documentation-only and remains untouched. This is the sole execution branch for this batch.

## Objective and acceptance

### WIRD-088 — upcoming-session boundary classification
- Inspect the existing academy-timezone conversion and upcoming-session selector.
- Add deterministic boundary tests for a planned session immediately before, exactly at, and immediately after its start; active sessions immediately before, exactly at, and immediately after their end; invalid/non-positive intervals; and an academy-local date boundary where relevant.
- Fix only a demonstrated classification defect. Preserve the contract that a planned session is upcoming only while its start is in the future, and an active session remains visible only during its interval.

### WIRD-089 — unread notification badge
- Trace the notification source, account scoping, sync-ready gate, unread calculation, and rendered badge.
- Add regression coverage for empty notifications, all-read notifications, one unread notification, and the not-yet-synced state.
- The badge must be absent for zero unread notifications and appear only for a positive actual unread count. Do not add synthetic notifications or change persistence semantics.

### WIRD-090 — functional placement assessment
- Replace the descriptive-only level choice with a short, accessible question flow, deterministic scoring/level result, and an explicit save/submit action.
- Persist the assessment through the existing public inquiry model/API only after verifying its current contract. Store answers/result in fields already supported by that contract; do not add a table, migration, self-registration, or a parallel persistence mechanism.
- Keep the form in the existing bottom-sheet interaction pattern, with internal scrolling and safe clearance above the bottom navigation. If the current data contract cannot safely preserve the answers and result, document the exact limitation rather than inventing a schema.

### WIRD-091 — 390px role-entry evidence
- Add or extend a repeatable 390px verification for the existing student, teacher, and admin quick-access entries.
- Capture a screenshot and machine-readable viewport/overflow/content result for each role, and assert no horizontal overflow.
- Owner-authenticated live sign-in requiring `LIVE_DEMO_*_EMAIL` / `LIVE_DEMO_*_PASSWORD` remains `BLOCKED-OWNER` when secrets are unavailable. Never substitute local demo mode for authenticated live proof.

### WIRD-092 — evidence and audit closeout
- Update `docs/os-remaining-groups-audit.md` with only this batch's verified implementation/test/deployment evidence and explicit owner blockers.
- Add a WIRD-088..092 evidence record/reference bundle under `docs/`, including exact commit/PR/CI/live evidence once available.
- Link Ous P-3A-12 to the evidence only if an existing supported repository reference/record is discoverable; do not invent task metadata or mark external task status without its canonical record.

## Initial files to inspect (not an exhaustive change list)
- `apps/web/src/lib/session-utils.ts` and existing session utility tests.
- `apps/web/src/App.tsx`, notification state/badge rendering, and relevant contract tests.
- `apps/web/src/PublicSiteSections.tsx`, `apps/web/src/lib/sync.tsx`, and the existing public-inquiry schema/contract.
- Existing quick-access UI, role journey scripts, package scripts, and GitHub Actions workflows.
- `docs/os-remaining-groups-audit.md` and the latest WIRD evidence/reference documents.

## Verification gates
1. Run the narrow tests for each changed behavior.
2. Run the complete repository/web CI-equivalent check and production build; record each command and exact result, with no skipped check represented as passed.
3. Run the 390px role quick-access test and inspect all generated screenshots.
4. Open/update one PR from this branch to `main`; verify checks on the exact head SHA.
5. Merge only after all required CI checks are green; confirm the merge commit and automatic deployment.
6. Inspect the deployed `https://wirdacademy.pages.dev` at 390px and record the live bundle/viewport evidence. Keep owner-authenticated live proof separately `BLOCKED-OWNER` if required secrets are unavailable.

## Guardrails
- Do not touch PR #200 or its branch.
- Do not create a second execution branch for this batch.
- Do not use web search/tools.
- Do not add migrations, new data models, self-registration, or unrelated scope.
- Do not claim a check, screenshot, deployment, or live inspection without its direct evidence.
