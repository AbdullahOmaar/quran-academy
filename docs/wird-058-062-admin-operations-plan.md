# WIRD-058..062 — Admin operations, audit, import/export, finance and certificates

**Status:** implementation plan committed before code changes.  
**Base:** `main` at `01cb435d65547a95afc150c86155058bc12e6e62`.  
**Branch:** `feat/wird-058-062-admin-operations-finance-certificates-2026-12-16`.  
**Owner constraints:** PR #200 is out of scope and must remain untouched. No electronic payment provider, default currency, refund policy, certificate legal wording, signer identity, or signature is invented. No production backup restore or database mutation without an approved isolated test environment.

## Goal
Give academy administrators one auditable operational workspace while keeping money, identity, access and student records scoped to the authenticated academy. Reuse the existing app shell, sync client, finance/reporting services and Nusuk-aligned Wird components rather than creating a parallel application.

## Work packages and intended surfaces

### WIRD-058 — Today / needs-decision center
- Inspect existing session, postponement, assessment, homework, payment and delivery-error sources.
- Compose a role-authorized admin priority feed with stable item keys, explicit destinations and resolved/dismissed state derived from source records (no duplicate synthetic copies).
- Make the existing global search return categorized, permission-filtered results; do not leak cross-academy records.
- Add contract tests for one fixture per supported item type, deduplication, destination mapping and role filtering.

### WIRD-059 — Append-only audit trail
- Add an academy-scoped audit table and narrowly scoped write path for supported sensitive actions.
- Record actor, timestamp, action, reason, entity, and before/after snapshots with secret-field redaction.
- Deny client update/delete; admin-only read under academy membership RLS.
- Cover session, price/package, permission, payment review and assessment approval paths where the existing service layer provides trustworthy before/after values. Mark unsupported mutation paths explicitly rather than fabricating actor attribution.

### WIRD-060 — Import/export and recoverability
- Add CSV preview/validation for students and teachers, duplicate detection and explicit admin confirmation before persistence.
- Do not create auth accounts or send invitations during import.
- Scope exports to authorized reports and redact private fields.
- Provide a backup manifest/verification contract and a restore rehearsal only if an isolated disposable test database is available; otherwise expose the operation as unavailable/coming soon and document the environment gate. Never claim a scheduled production backup or successful restore without evidence.

### WIRD-061 — Manual finance ledger (owner decision gate)
- Use existing invoice/payment-proof foundations; add auditable manual settlement/reversal records and idempotent balance effects.
- No payment gateway, currency conversion, default currency, refund policy, or automatic teacher payout is introduced.
- Keep currency totals separate and only report amounts with a source currency. Session-credit consumption policy remains owner-gated; do not infer absent/present/late billing rules.
- Reversal is a compensating entry, never deletion. Gate any policy-dependent balance transition and mark it clearly.

### WIRD-062 — Editable base certificate
- Provide a branded editable base template and preview using only approved achievement data.
- No unapproved legal wording, signer identity/signature, public QR verification, issuance or revocation claims.
- Mark final text, signer, displayed personal fields and issuance authority as owner decisions. Unsupported PDF/QR/verification paths remain polished “قريبًا”.

## UI contract
- Follow `docs/ui-ux-reference-nusuk.md` and current Wird tokens/components.
- Forms use the existing Bottom Sheet pattern, internal scrolling, and keep the bottom navigation visible/clickable. Crowded workflows become dedicated pages.
- Prices/packages continue to come from admin-managed data; no hardcoded prices.
- Unreleased features show a designed “قريبًا” state, not raw errors.
- Preserve 390px mobile and 1440px desktop layouts.

## Validation and acceptance
1. Add focused contract tests for each WIRD item and database/RLS SQL tests for each new table/RPC.
2. Run `npm run check` and `npm run build` from `apps/web` before pushing where an execution environment is available.
3. CI must be green on the exact final PR head; skipped jobs are not passed.
4. Verify automated deployment separately from CI/build.
5. Verify live 390px and 1440px surfaces, including role restrictions, bottom-sheet behavior and no duplicate priority items.
6. Report evidence as read / tested / live-observed. Explicitly list owner gates and anything not run.

## Out of scope
- PR #200 and customer presentation assets.
- Payment provider selection, currency policy, refunds, automatic payouts.
- Certificate legal text, signer/signature, public verification and issuance policy.
- Production backup scheduling/restoration absent a verified isolated test environment.
