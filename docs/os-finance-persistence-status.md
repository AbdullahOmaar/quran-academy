# Group 6 — finance persistence (known UI slice)

Status: implementation in progress; PR is Draft.

## Existing UI behavior observed
- Admin creates a manual invoice for a student with amount and due date.
- Student submits a manual transfer / InstaPay reference against an unpaid invoice.
- Admin confirms receipt or rejects the proof for resubmission.
- No payment gateway or automatic debit is present; reports aggregate local invoice state.

## Implemented on this branch
- Adds durable payment_submissions with invoice/student/academy ownership, reference, amount, status, submitter, reviewer and timestamps.
- RLS allows students to read and submit proofs only for their own student record; admins can read and review proofs in their academy.
- Admin review uses a SECURITY DEFINER transaction: locks the pending proof and invoice, records the payment, updates invoice status to paid or partially_paid, and records reviewer/time; rejection records rejected without creating a payment.
- Adds authenticated invoice load/create, proof submission and review service functions.
- Connects the existing student and admin payment screens to those services when Supabase Auth is configured; demo mode retains the existing local behavior.
- No payment gateway, card capture, wallet integration, or automated money movement is added.

## Evidence and limits
- Database CI contract validates RLS presence, student/admin policies and restricted atomic review function.
- No hosted migration, real-account payment-proof workflow, or cross-device test has been run; no project ref or academy ID was provided.
- Invoice status mapping uses existing schema statuses; pending/rejected proof states remain in payment_submissions, separate from the invoice's financial status.
- The full original task acceptance for group 6 is not available in the current source record. This PR implements only the existing manual invoice/proof/review workflow, not unverified finance features.
- Finance reports still derive from in-memory invoice state and are not yet switched to the normalized server query; that is a distinct remaining slice.

No task is closed. No merge, deployment, hosted migration or live financial operation without owner approval.


Latest live main reconciliation: bb5f113 (PR #12 default-avatar update) is included as a second parent without force-push or dropping the workstream commits. Exact-head CI must be checked again after this reconciliation.
