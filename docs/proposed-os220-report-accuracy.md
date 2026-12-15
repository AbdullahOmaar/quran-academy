# Proposed OS-220 — WIRD-009 report accuracy contract

Status: **proposal / documentation-only; not canonical PGOS mapping**.  
Source task: **WIRD-009 — P1 — دقة التقرير** in `docs/product-review-2026-12-15.md`.  
Research input: `docs/os-reports-persistence-status.md` and the 2026-12-15 product review.  
Base: `main` at `e763105f868d3dc6325c2a8b70b835100ee45b7a`.

## Purpose

Make every report number traceable to authoritative, normalized academy records for an explicitly selected reporting period. A report must distinguish a real zero from missing, unavailable, not-yet-synced, or unsupported data. Never fill gaps with local demo arrays, placeholder zeros, inferred invoice totals, or UI defaults.

This contract specifies calculation and evidence requirements only. It does not assert that the current live academy has all required records or that every write path is already deployed.

## Source-of-truth matrix

| Report metric | Authoritative source | Calculation contract | Important exclusions |
|---|---|---|---|
| Students | Academy membership/student records | Distinct active student identities in the selected academy and period rule | Do not count invitations, deleted memberships, or duplicate profile rows |
| Teachers | Academy membership/teacher records | Distinct active teacher identities under the same academy scope | Do not count assistant accounts as teachers unless the domain model explicitly classifies them |
| Sessions | Normalized sessions | Count sessions whose persisted state is completed and whose effective start belongs to the reporting period | Exclude drafts, cancelled, scheduled, and malformed dates |
| Attendance | Attendance records joined to completed sessions | Count attendance by the persisted attendance outcome; publish denominator and numerator definitions | Do not count attendance for non-completed/cancelled sessions or infer attendance from session existence |
| Recitation / assessment | Canonical recitation assessment records | Count only persisted, accepted/approved assessment records in the period; keep attempts distinct from approved outcomes | Do not infer assessment from free-text notes, local state, or an unreviewed draft |
| Homework | Canonical homework assignment/submission/review records | Report assignments, submitted work, and reviewed work as separate lifecycle measures using persisted states and transition timestamps | Do not derive status from translated UI labels, optimistic state, or notification delivery |
| Collected payments | Recorded payment transactions | Sum successfully recorded/confirmed payment amounts in the period, using the canonical currency and transaction state | Do not infer collection from invoice paid flags, invoice face value, or unverified payment proof |
| Outstanding invoices | Issued/partially-paid invoices and their recorded payments | For each eligible invoice: max(issued amount − eligible recorded payments, 0); sum only within the academy and currency scope | Exclude drafts/void invoices and avoid double-counting payment rows |

The matrix is a target contract, not permission to assume table names, column names, enum values, or status semantics. Inspect the canonical schema and existing typed services before implementation. If the current schema cannot support a metric, mark it unavailable and open an owner-reviewed follow-up rather than guessing.

## Period and time semantics

- Every report request must carry an explicit start and end boundary; define the interval as half-open `[start, end)` to avoid double counting at adjacent periods.
- Resolve calendar boundaries using the academy's configured timezone, not the browser device timezone. If no academy timezone is configured, expose the unresolved configuration as a blocker; do not silently assume a timezone.
- Use the event's domain timestamp for each metric (for example, session effective start, payment recorded/confirmed time, submission time, review time), not an unrelated row creation or last-updated timestamp.
- Reject invalid, reversed, or excessively broad periods according to an owner-approved product limit. Do not silently clamp or substitute a default period.
- A record edited after the period closes must not move into a different period unless the metric definition explicitly uses the correction timestamp; define and test corrections before implementation.

## Calculation integrity

- Apply academy scope and role authorization before aggregation, at the trusted query/service boundary. Client-side filtering is not a security boundary.
- Count distinct domain entities where joins can multiply rows. Aggregate payments independently or pre-aggregate by invoice before joining to prevent one-to-many inflation.
- Preserve currency boundaries. Never sum unlike currencies; if multiple currencies exist, present separate totals or mark the combined total unavailable pending an owner decision.
- Treat duplicate/retried writes idempotently using canonical transaction/event identity. Do not deduplicate by matching amounts or display names.
- Use explicit persisted states and timestamps. Unknown enum/state values must be surfaced as data-quality issues, not silently mapped to completed/paid/submitted.
- Keep metric numerator, denominator, inclusion rule, and source relation explicit so totals can be reconciled to source records.

## Missing, zero, stale, and failed data

Each metric must have a distinguishable state:
- **Value (including zero):** the query completed successfully and authoritative source coverage is sufficient.
- **Empty:** query completed successfully and no eligible records exist for the requested scope/period.
- **Unavailable:** required source table/field or supported write path is absent, incomplete, or not yet deployed.
- **Stale / pending sync:** source data is known to be awaiting synchronization; do not label the report current or synced.
- **Error:** query or authorization failed; do not fall back to local fixtures or cached demo values without an explicit, visible stale-data policy.

A blank section is not a numeric zero. A failed request must not be converted to an empty successful report. A partially supported report must label each unavailable metric independently and must not imply that the entire report is complete.

## Role and scope requirements

- Student: only their own permitted report and underlying records.
- Teacher: only reports and underlying records for currently assigned students, subject to the canonical assignment rules.
- Academy admin: academy-wide records for their own academy only.
- Reject direct-object access, forged academy IDs, cross-academy joins, and unassigned-student access at the server/RLS boundary.
- Aggregates must not leak restricted records through counts, totals, CSV, or error differences.
- No guardian/parent role or access path is introduced.

## Reconciliation and acceptance evidence

Before a metric is called accurate, provide:
1. A documented mapping from metric to canonical table, state, timestamp, academy scope, and role scope.
2. Deterministic tests for empty period, non-empty period, boundary timestamps, duplicate joins, cancelled/draft records, invalid states, and mixed currencies where applicable.
3. Reconciliation tests that compare report totals with independently selected source rows for the same period.
4. Tests proving a payment is counted once, partial payments reduce the correct invoice balance once, and invoice drafts/voids do not inflate outstanding amounts.
5. Tests proving sessions and attendance are period-aligned and attendance is counted only for completed sessions.
6. Homework counts that distinguish assigned, submitted, reviewed, needs-revision, and overdue according to the approved lifecycle contract; overdue policy must not be invented here.
7. Student/teacher/admin authorization tests including cross-academy and unassigned-teacher denial.
8. A 390px Arabic/English review with readable labels and explicit unavailable/empty/error states, reusing current Wird components and Nusuk as the UX reference.

Fixture and unit tests validate deterministic logic only. Live correctness requires owner-authorized JWTs, canonical academy membership, and read-only reconciliation against the confirmed hosted project after the demo. Do not treat the existence of a local schema or fixture as proof of live data.

## UX boundaries

- Reuse existing report surfaces; no new analytics dashboard, filters, scheduled reports, or export work is introduced by this task.
- Keep filters paused.
- Preserve the app bar rule: profile photo, notifications, language; hamburger separate.
- If a period selector or configuration form is needed, use a Bottom Sheet closed by default. Avoid crowded multi-step forms.
- Keep Arabic/English, light/dark, responsive 390px behavior and current outline icon family.
- Label demo/device-local calculations explicitly; never present them as live academy results.

## Owner decisions required before implementation

- Confirm the academy timezone and reporting-period defaults/maximum span.
- Approve definitions for active student/teacher membership and whether historical membership counts.
- Approve which recitation/assessment states are authoritative and whether corrected records restate prior periods.
- Approve the canonical homework overdue calculation and whether overdue is persisted or derived.
- Approve multi-currency presentation and payment reversal/refund treatment.
- Confirm which metrics are required for the first customer-facing report; do not expand scope into BI.

## Explicitly out of scope / safety boundary

This proposal changes documentation only. It does not add app code, SQL, migrations, RLS policies, Storage objects, Edge Functions, secrets, accounts, sessions, customer data, prices, demo fixtures, CI workflows, workflow triggers, branch allowlists, or deployments. No merge is authorized before today's customer demo.

## PGOS mapping caveat

“OS-220” is a **proposed sequencing label only**, inferred from WIRD-009 following the WIRD-008 / proposed OS-219 work. The canonical owner-controlled PGOS record was not available in the connected project context, so no PGOS issue ID, owner, or status is asserted or updated. Confirm the mapping with the owner before treating this label as canonical.
