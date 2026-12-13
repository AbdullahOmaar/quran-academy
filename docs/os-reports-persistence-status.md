# Group 7 — reports and statistics

Status: implementation in progress; Draft PR based on main after finance PR #11 merged.

## Existing report behavior observed
- Admin report cards and CSV export were calculated from local in-memory arrays.
- The UI included students, teachers, completed sessions, attendance, assessments, collected amounts and outstanding invoices.
- The page explicitly described its local/demo data source.

## Implemented
- Adds authenticated loadAcademyReports() aggregation over normalized academy tables: students, teachers, sessions, attendance, recitation_assessments, invoices and payments.
- Completed attendance is counted only for completed sessions.
- Collected amounts are summed from recorded payments, not inferred from paid invoice totals.
- Outstanding amount is calculated per issued/partially-paid invoice less recorded payments.
- Authenticated report UI uses the normalized cloud result and labels its source; it does not silently fall back to local arrays on cloud load failure.
- Demo mode retains the local report calculation and labels it as device-local.
- CSV export is disabled while cloud loading fails or remains pending.

## Evidence limits / dependencies
- No hosted Supabase project or academy ID is configured here; no live data query or cross-device report proof.
- OS-207 typed session/attendance/recitation writes are still in a separate Draft PR and not merged/deployed. Until that write path is available in the target project, those normalized report sections may legitimately be empty.
- Group 6 finance PR #11 is the parent branch and remains Draft; this branch includes its invoice/payment proof code.
- Full original group 7 acceptance criteria are not available. This implements the existing report metrics against normalized sources only; it does not invent new dashboards, filters, scheduled exports or analytics.
- No task is closed; no merge/deploy without owner approval.


Current branch remains stacked on the group 6 finance PR; exact-head CI is required before any readiness claim. No live project access is assumed.
