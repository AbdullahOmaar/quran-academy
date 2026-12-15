# Proposed WIRD-010 — report review and provenance contract

Date: 2026-12-15  
Repository baseline: `main` at `e763105f868d3dc6325c2a8b70b835100ee45b7a`  
Sequence label: **proposed OS-221 only**. No canonical PGOS mapping has been confirmed; do not create or update a PGOS tracker record.

## Research basis

This proposal follows WIRD-010 in `docs/product-review-2026-12-15.md` and the existing report persistence notes in `docs/os-reports-persistence-status.md`. The current `AdminReports` implementation in `apps/web/src/App.tsx` loads the normalized cloud aggregate through `loadAcademyReports()`, retains a device-local demo calculation only in demo mode, blocks CSV export during cloud loading/error, and displays a broad source hint. It does not currently expose an explicit report period or a generated-at timestamp. The current cloud aggregate shape contains counts and financial totals but no provenance envelope or per-metric freshness metadata.

This is a documentation-only acceptance contract, not a claim that the current UI already satisfies it.

## Outcome

An academy administrator reviewing a report must be able to answer, without guessing:

1. What reporting period does this snapshot cover?
2. When was this snapshot generated or retrieved?
3. Which source mode produced it (authenticated academy records vs device-local demo data)?
4. Is the data complete, empty, stale, loading, or unavailable?
5. Which figures are unavailable rather than genuinely zero?

## Required report context

- **Period:** render a concise, explicit period label. If the query is intentionally all-time, say “All time”; never imply a date range that was not queried. If a future period selector is approved, show the exact inclusive/exclusive boundary semantics and academy timezone alongside the selected period. Do not add date filters in this task.
- **Generated/retrieved time:** show a timestamp from the actual successful report response lifecycle, localized for Arabic/English and rendered consistently with the academy timezone. Do not use the browser render time as a substitute for a server-generated timestamp. If the backend cannot provide a server timestamp, label it honestly as “retrieved at” and use the client capture time only for that retrieval event.
- **Source:** distinguish authenticated cloud records from device-local demo fixtures in both the report context and any exported representation. Never label local demo data as cloud or academy-wide data.
- **Freshness:** stale must be a deliberate state based on an agreed threshold or server signal; until that threshold is owner-approved, do not invent a stale duration. Missing freshness metadata is “not available”, not “fresh”.
- **Scope:** keep academy and role scoping enforced by the existing authenticated query. Do not expose IDs, tokens, SQL, or internal table names in user-facing copy.

## Metric-level state semantics

Every metric must distinguish:
- **Value:** a validated numeric result, including a true zero.
- **Empty:** the source query succeeded and there are no matching records for the stated period.
- **Unavailable:** the source does not provide this metric or its required write path is not available.
- **Loading:** the current request has not completed.
- **Stale:** the source explicitly indicates the snapshot is outside an approved freshness window.
- **Error:** the request failed; do not silently substitute local arrays or stale values.

A zero must never be used to conceal missing source data, a failed query, an unconfigured academy, or an unmerged dependency. If the current aggregate cannot represent these states, retain the explicit page-level error and avoid presenting fabricated metric values until the contract is implemented.

## UX acceptance — Nusuk reference

- Preserve the compact, calm hierarchy of the existing academy dashboard and the documented Nusuk-first reference; reuse existing page-title, card, and typography patterns rather than inventing a new visual language.
- Put period, source, and generated/retrieved time in one compact report-context region near the title or summary; do not add a dense metadata table.
- Keep metric cards readable at 390px in Arabic RTL and English LTR, light and dark themes. No horizontal overflow, clipped metadata, or ambiguous date formatting.
- Do not add filters, a date-picker, a new report wizard, or a form. Any future form-like period configuration must follow the owner rule: closed Bottom Sheet by default.
- Keep the app bar contract unchanged: profile photo, notifications, language; hamburger remains separate.
- Preserve the current error behavior: cloud failure is visible and local demo values are not accepted as a fallback.

## Export consistency boundary

The existing CSV action must not be represented as more authoritative than the visible report snapshot. When export is later addressed, it must carry the same period and source label and must not export while the report is loading, failed, or otherwise unavailable. This proposal does not implement or expand export behavior.

## Deterministic acceptance scenarios

1. Authenticated cloud response with valid values and explicit period/time metadata shows the exact period, source, and timestamp.
2. A legitimate zero remains displayed as zero and is not converted into an empty state.
3. Successful query with no matching rows shows an explicit empty state, not an error or invented zero.
4. A metric missing because a dependency/write path is unavailable is marked unavailable and is not silently counted as zero.
5. Cloud request failure shows an error and does not reveal local fixture metrics as a substitute.
6. Demo mode is clearly labeled device-local and cannot be confused with a cloud snapshot.
7. Missing timestamp/freshness metadata is labeled unavailable; the UI does not invent a timestamp or stale threshold.
8. Arabic RTL and English LTR at 390px, plus desktop width, remain readable in light and dark themes.
9. Role/academy scope remains unchanged; this contract adds no role, permission, query, or database behavior.

## Explicit non-goals and safety

- No code, SQL, migrations, RLS, Storage, Edge Functions, secrets, workflows, workflow triggers, deployment settings, database data, sessions, customer records, demo accounts, prices, or billing changes.
- No guardian/parent role, no filters, no new analytics, no scheduled reports, and no export expansion.
- No live JWT/RLS or hosted-data proof is claimed by documentation or fixture tests.
- No PGOS tracker update. **OS-221 is a proposed sequence label only**, pending owner confirmation.
- No merge or deployment before the client demo.

## Completion gate

This task is documentation-only. A future implementation must be a separate scoped change, include exact-head green CI, and provide responsive evidence for the report page. Live data correctness still requires authorized authenticated evidence; fixture/browser checks alone are insufficient.
