# Proposed OS-222 — WIRD-011 report PDF / print export contract

**Status:** documentation-only proposal; implementation is gated.  
**Source task:** WIRD-011 — P2 — تصدير التقرير, from `docs/product-review-2026-12-15.md`.  
**Sequence label:** proposed OS-222 only. The canonical OS-209..OS-225 PGOS mapping is not confirmed; do not create or update a tracker record.  
**Research baseline:** `AdminReports` in `apps/web/src/App.tsx`, `loadAcademyReports()`, `docs/proposed-os220-report-accuracy.md`, and `docs/proposed-wird010-report-review.md`.  
**Dependency state at proposal time:** #159 / proposed OS-220 exact-head CI is green, but remains Draft/unmerged; #160 / proposed OS-221 is still awaiting exact-head CI completion. This document does not waive either dependency or owner approval.

## 1. Outcome

Allow an authorized academy user to produce a readable, printable PDF representation of the exact report snapshot currently shown in the app, with its reporting period, source mode, generated/retrieved time, and metric availability states intact.

The exported document must not look more complete, current, or authoritative than the source snapshot. A PDF is a presentation of report data, not a new calculation or a way around authorization.

## 2. Hard dependency gates

Do not implement or enable PDF export until all of the following are true:

1. WIRD-009 report calculations are reviewed and accepted, including metric definitions, period boundaries, timezone, canonical source records, and role/academy scope.
2. WIRD-010 provenance is reviewed and accepted, including period, source, generated/retrieved time, freshness, and value/empty/unavailable/error semantics.
3. The corresponding exact-head CI checks are green. A Draft PR's green checks are necessary validation, not owner acceptance or permission to merge.
4. The authenticated report response is available for the current role and academy. Fixture-only or device-local demo calculations cannot be exported as a cloud report.
5. Owner approves the export audience and whether any financial metrics belong in the exported report. Preserve existing permissions; do not broaden access by adding an export endpoint or route.

If any gate is unresolved, keep the export action disabled or absent and show a concise explanation. Do not substitute a sample PDF, local fixture, cached demo values, or zero-filled report.

## 3. Preferred first implementation — reuse the existing web report

Prefer a dedicated print presentation of the already-loaded report snapshot, using existing React components, design tokens, and the app's Arabic/English fonts. Do not introduce a new PDF service, package, Edge Function, storage bucket, background job, or database table for the first version.

- Add a report print view/component that consumes the same validated report response and provenance envelope as the on-screen report.
- Keep the export action attached to the current report context; do not add a second report query or independently recompute totals during export.
- Use the browser's print-to-PDF capability from the dedicated print presentation, with print CSS for page size, margins, colors, typography, and page breaks.
- Wait for the exact report snapshot and required fonts to be ready before opening the print dialog. Never print a loading skeleton or an error screen as a successful report.
- If later product requirements demand deterministic server-generated PDFs, evaluate that as a separate architecture decision with Arabic shaping/font embedding, data authorization, retention, and operational cost explicitly reviewed. It is not part of this proposal.

## 4. Document structure

1. **Header:** academy name/branding only when already available and authorized; report title; Arabic/English locale; no invented logo or placeholder identity.
2. **Report context:** exact period (or explicit “All time”), academy timezone when known, source mode (authenticated cloud vs device-local demo), and generated/retrieved timestamp with its honest label.
3. **Summary:** only metrics present in the validated report snapshot, with the same labels, values, units, and availability states as the UI.
4. **Metric details:** preserve numerator/denominator and explanatory definitions when the accepted report contract provides them. Never invent a breakdown that is not in the source response.
5. **Data limitations:** clearly list unavailable or stale metrics and any partial-coverage warning. An empty result remains distinguishable from a true numeric zero.
6. **Footer:** page number and a restrained generated-document note; do not expose internal IDs, tokens, SQL, table names, or security implementation details.

Do not add student-level personal details, free-text notes, or financial identifiers unless the owner explicitly approves the audience and data classification. The first version should export the aggregate report view only.

## 5. Fidelity and correctness rules

- Export the same immutable in-memory report snapshot that the user reviewed; do not silently refresh or recalculate between review and print.
- Preserve the exact period boundaries and timezone semantics from the report response.
- Preserve source and freshness labels in the document. Missing metadata must remain “not available”; never invent a timestamp or stale threshold.
- Render a genuine zero as zero, a successful no-record result as empty, and missing/unsupported source data as unavailable.
- If any required report metric is in error, or the overall report request failed, block export rather than generating a misleading partial success. A future partial-export policy requires explicit owner approval.
- Never merge currencies or infer collected payments from invoice status flags. Reuse the accepted WIRD-009 calculation result.
- Keep role and academy scoping at the authenticated service/RLS boundary. Hiding a button is not authorization.
- Do not export data from another role, assigned-student scope, or academy by manipulating client parameters.

## 6. Arabic/English and print UX — Nusuk reference

- Reuse the existing report visual hierarchy and typography; no new visual language or duplicate dashboard.
- Arabic output is RTL with correct shaping, punctuation, numerals, and mixed Arabic/Latin identifiers. English output is LTR.
- Test both locales in light and dark app themes; the printed document itself should use a high-contrast print-safe palette and remain readable without background-color printing.
- At narrow screens, the report page remains responsive; print layout is independent of viewport width and must not clip wide metric cards.
- Use semantic headings and tables with repeated headers where appropriate. Avoid splitting a metric label from its value or breaking a row across pages.
- Remove navigation, app bar controls, buttons, dialogs, tooltips, and interactive-only elements from print output.
- No new filters, date picker, wizard, or form. Any future form-like configuration must follow the owner rule: closed Bottom Sheet by default.
- Keep the app bar contract unchanged: profile photo, notifications, language; hamburger remains separate.

## 7. Deterministic acceptance scenarios

1. Valid authenticated cloud snapshot prints the same metric values and period as the visible report.
2. Device-local demo snapshot is visibly labeled demo/local in the document and cannot be mistaken for cloud data.
3. A true zero remains zero; a successful empty period remains explicitly empty.
4. Unavailable, stale, and error states remain distinct and are never serialized as zero.
5. Export is unavailable while loading, after a failed query, or when a required dependency/provenance field is missing.
6. The period, timezone, source, and generated/retrieved timestamp match the visible snapshot exactly.
7. Arabic RTL and English LTR render correctly with no missing glyphs, clipped text, or reversed punctuation.
8. Multi-page reports repeat table headers, preserve row integrity, and include correct page numbering.
9. Student, teacher, and academy-admin scopes cannot export records outside their existing permissions; cross-academy and unassigned-student negative cases are rejected server-side.
10. Export contains no internal identifiers, secrets, hidden fields, or UI-only controls.
11. Automated browser print/PDF evidence is attached to the exact implementation PR; fixture tests are labeled separately from authenticated live JWT/RLS proof.

## 8. Explicit non-goals and safety

- No implementation, schema changes, migrations, RLS changes, storage, Edge Functions, PDF worker/service, new dependencies, or hosted database operations in this proposal.
- No changes to existing CSV behavior in this task.
- No changes to report calculations or report query semantics; those belong to WIRD-009 and must be accepted first.
- No filters, scheduled reports, email delivery, WhatsApp delivery, bulk export, student-level dossier, or guardian/parent role.
- No demo account, customer data, secret, price, billing, workflow, workflow-trigger, deployment, or automatic-deploy changes.
- No merge or deployment before today's customer demo.
- No claim of live JWT/RLS proof from documentation or browser fixtures.

## 9. Completion definition for this design task

This PR is complete only as an inspectable design/acceptance contract. It does not mark WIRD-011 implemented or accepted. Implementation remains blocked until WIRD-009 and WIRD-010 are reviewed, exact-head CI is green, the owner approves export audience/content, and the customer demo safety window has passed.
