# Proposed OS-216 — role-scoped competition and periodic-report preflight

Status: **Draft acceptance/preflight only. Not canonical OS task mapping and not implementation completion.**
Base: `main` at `e763105f868d3dc6325c2a8b70b835100ee45b7a`.
Product grounding: `docs/product-review-2026-12-15.md`, WIRD-001 through WIRD-004 (P0), and `docs/os-remaining-groups-audit.md`.

## Why this is the next safe slice

The product review identifies cross-role visibility of competition submissions and periodic reports as P0. It also calls out the teacher's report-student selector as a separate scope boundary. These can be specified and regression-tested without touching live data, auth accounts, credentials, secrets, prices, database policies, or the deployed application.

The OS-216 label is a **proposal for sequencing only**. The canonical OS-209..OS-225 mapping lives in the owner-controlled PGOS tracker, which is not currently readable through the connected project context. Do not update PGOS status or claim this is the canonical OS-216 task until the owner record is confirmed.

## Existing product constraints

- Roles in scope: student, teacher, academy admin. No parent/guardian role.
- Teacher scope is limited to students assigned to that teacher in the same academy.
- Student scope is self-only.
- Academy admin scope is academy-wide, never cross-academy.
- UI must reuse current Wird components and the current Nusuk interaction reference; no new design system or screen architecture.
- App bar contains only profile photo, notifications, and language controls (hamburger remains separate).
- Forms open as Bottom Sheets and default closed. If the workflow becomes crowded or multi-step, use a dedicated page.
- Filters remain paused; do not add or reactivate them.
- Web only. Flutter remains stopped.

## Required visibility matrix

| Surface | Student | Teacher | Academy admin |
|---|---|---|---|
| Competition submissions | Own submissions only | Submissions of assigned students only | All submissions in own academy |
| Periodic reports | Own reports only | Reports of assigned students only | All reports in own academy |
| Report creation student selector | Not available | Assigned students only | All students in own academy |
| Cross-academy records | Denied | Denied | Denied |

## Positive and negative acceptance cases

1. Student A can list and open their own competition submission and periodic report.
2. Student A cannot list, open by direct identifier, update, or infer Student B's records.
3. Teacher A can list/open submissions and reports for currently assigned Student A.
4. Teacher A cannot list/open direct identifiers for unassigned Student B, even if the UI is bypassed.
5. Teacher report creation selector contains assigned students only; a forged request naming an unassigned student is rejected server-side.
6. Academy admin can list/open all records belonging to the same academy.
7. An admin from Academy A cannot read Academy B records.
8. Empty datasets render an explicit localized empty state; they must not be replaced with fabricated rows or zero values presented as verified facts.
9. Unauthorized direct-object requests return a safe denial/not-found response and do not leak record existence, student names, or report contents.
10. Role changes and assignment changes must take effect according to the server's current authorization source; stale browser state is not an authorization grant.

## Verification layers and evidence labels

### A. Repository/fixture CI (safe to run before demo)

- Add/retain contract tests for all positive and negative role cases above.
- Run the existing npm build/check and Playwright fixture journeys on the exact PR head.
- Capture affected role routes at 390px in Arabic RTL and English LTR, plus light/dark where supported.
- Confirm no horizontal overflow, no raw `undefined`/`null`, and no guardian entry points.
- Verify the report selector's options in fixtures, including an explicit unassigned student negative case.
- Label these results **fixture/source-level evidence**, never live JWT/RLS proof.

### B. Authenticated JWT/RLS proof (owner-controlled gate; do not fake)

- Use only owner-approved existing accounts and real authenticated sessions.
- Test SELECT and direct-object access for each role, including unassigned and cross-academy negative cases.
- Test server-side write rejection for forged student IDs.
- Record request status, role identity, academy identity, object IDs (redacted where needed), and response row counts.
- Never use local demo mode, localStorage impersonation, service-role credentials in a client, or synthetic JWT claims as proof.
- If owner secrets/browser budget are unavailable, record the exact blocker and continue with independent fixture tests. Do not block unrelated safe work.

### C. Database security gate (after demo, separately approved)

- Review existing policies and functions before proposing any SQL.
- Confirm every exposed table has RLS enabled and least-privilege grants.
- Ensure authorization derives from trusted server-side membership/assignment data, not user-editable metadata or client-supplied role/student IDs.
- Review views/functions for RLS bypass and privileged execution.
- No migrations, policy changes, grants, seeds, or hosted database writes are included in this PR.

## Demo safety boundary

This PR is documentation-only. It does not change the deployed bundle, runtime behavior, workflow triggers, CI branch allowlist, database schema/data, auth/session state, accounts, passwords, secrets, prices, or customer records. It does not merge, deploy, or disable automatic deployment. Preserve PR #147 unmerged until the demo is over; keep #145 frozen Draft; do not resolve #148 conflicts or modify #149/#150 workflow triggers.

## Exit criteria

This preflight may be marked reviewed when:
- the canonical PGOS task mapping and owner acceptance are confirmed;
- fixture tests pass on the exact head;
- the affected 390px role/language/theme evidence is attached;
- authenticated JWT/RLS evidence is either passed or explicitly marked owner-blocked;
- no evidence category is overstated.

This document alone does not close WIRD-001..004, OS-216, or any security gate.
