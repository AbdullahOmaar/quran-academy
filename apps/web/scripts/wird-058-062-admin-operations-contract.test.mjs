import test from 'node:test';
import { readStyleSource } from './style-source.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const app=readFileSync(new URL('../src/App.tsx',import.meta.url),'utf8');
const center=readFileSync(new URL('../src/AdminOperationsCenter.tsx',import.meta.url),'utf8');
const sync=readFileSync(new URL('../src/lib/sync.tsx',import.meta.url),'utf8');
const postponements=readFileSync(new URL('../src/lib/sync-postponements.ts',import.meta.url),'utf8');
const migration=readFileSync(new URL('../../../supabase/migrations/20261216190000_wird_058_062_admin_operations.sql',import.meta.url),'utf8');
const coreMigration=readFileSync(new URL('../../../supabase/migrations/20261213010000_wird_quran_academy.sql',import.meta.url),'utf8');
const p3a12Migration=readFileSync(new URL('../../../supabase/migrations/20261217190000_p3a12_atomic_postponements.sql',import.meta.url),'utf8');
const sqlTest=readFileSync(new URL('../../../supabase/tests/wird_058_062_admin_operations_contract.sql',import.meta.url),'utf8');
const css=readStyleSource();
const live=readFileSync(new URL('live-filled-demo-390.mjs',import.meta.url),'utf8');

test('WIRD-058 admin operations center groups today and pending decisions with direct destinations',()=>{
 assert.ok(app.includes("const AdminOperationsCenter = lazy(() => import('./AdminOperationsCenter'))"));
 assert.ok(app.includes('<AdminOperationsCenter people={people} sessions={sessions}'));
 for(const key of ['todaySessions','pendingPostponements','pendingReviews','unpaid','Overdue homework','Delivery errors'])assert.ok(center.includes(key));
 for(const tab of ["onTab('sessions')","onTab('postponements')","onTab('people')","onTab('payments')"])assert.ok(center.includes(tab));
 assert.ok(app.includes("kind:uiText('تقييم','Assessment')")&&app.includes("kind:uiText('تقييم معلم','Teacher review')"));
});

test('WIRD-059 audit evidence is database-authored, redacted, admin-readable and immutable',()=>{
 assert.ok(migration.includes('private.redact_audit_payload'));
 assert.ok(migration.includes('private.audit_sensitive_row_change'));
 assert.ok(migration.includes('password|secret|token|authorization'));
 assert.ok(migration.includes('drop policy if exists "members append audit logs"'));
 assert.ok(migration.includes('revoke insert,update,delete on quran_academy.audit_logs'));
 assert.ok(migration.includes('audit_logs_immutable'));
 assert.ok(center.includes('loadAcademyAuditLogs')&&center.includes('Audit log — read only'));
 assert.ok(sqlTest.includes('audit logs must not be client writable'));
});

test('WIRD-060 CSV import previews duplicates/errors before admin confirmation; exports are scoped',()=>{
 assert.ok(center.includes('parseCsv(source:string,people:Person[])'));
 assert.ok(center.includes('setPreview(parseCsv(csvText,people))'));
 assert.ok(center.includes('onClick={()=>void confirmImport()}'));
 assert.ok(center.includes('createAcademyMember({name:row.name'));
 assert.ok(center.includes('downloadCsv(\'wird-invoices.csv\''));
 assert.ok(center.includes('Backup scheduling and a verified restore-test environment are not configured'));
 assert.ok(center.includes('does not create accounts or send invitations'));
});

test('WIRD-061 invoice settlement is manual, idempotent, currency-explicit and reverses without deleting history',()=>{
 assert.ok(migration.includes('alter column currency drop default'));
 assert.ok(migration.includes('record_manual_invoice_payment'));
 assert.ok(migration.includes('pg_advisory_xact_lock'));
 assert.ok(migration.includes('reverse_manual_invoice_payment'));
 assert.ok(migration.includes('reversed_amount=amount'));
 assert.ok(migration.includes('finance_ledger_immutable'));
 assert.ok(sync.includes("select('invoice_id,amount,currency')"));
 assert.ok(!sync.includes("select('invoice_id,amount,reversed_amount,currency')")&&!sync.includes("select('amount,reversed_amount')"),'browser reads must match the currently deployed payments schema until the owner-approved migration is applied');
 assert.ok(sync.includes('record_manual_invoice_payment'));
 assert.ok(sync.includes('reverse_manual_invoice_payment'));
 assert.ok(center.includes('ledgerAvailable')&&center.includes('Coming soon')&&center.includes('owner approves the database update'),'migration-dependent finance actions must stay behind a designed owner-gated state');
 assert.ok(center.includes('auditAvailable')&&center.includes('templateAvailable'),'audit and certificate tools must not expose raw missing-schema failures');
 assert.ok(center.includes('currencyTotals'));
 assert.ok(center.includes('Teacher accrual and session-credit consumption policies'));
 assert.ok(!sync.includes("currency:'EGP'"));
});

test('WIRD-062 provides an editable draft template and keeps issuance/signature/QR owner-gated',()=>{
 assert.ok(migration.includes('create table if not exists quran_academy.certificate_templates'));
 assert.ok(migration.includes('certificate_templates_one_default_idx'));
 assert.ok(center.includes('saveAcademyCertificateTemplate'));
 assert.ok(center.includes('Editable base certificate template'));
 assert.ok(center.includes('Certificate wording, signer and issuing authority are owner decisions'));
 assert.ok(center.includes('Preview — not valid for issuance'));
 assert.ok(center.includes('public verification are not enabled'));
});

test('student postponements persist to the academy and admin decisions update the shared schedule',()=>{
 assert.ok(coreMigration.includes('create table quran_academy.postponement_requests'));
 assert.ok(coreMigration.includes('create policy "members request postponements"'));
 assert.ok(coreMigration.includes('create policy "admins decide postponements"'));
 assert.ok(sync.includes("q('postponement_requests','id,session_id,requested_by,proposed_starts_at,reason,status,decision_note,created_at')"));
 assert.ok(postponements.includes('createAcademyPostponementRequest')&&postponements.includes("rpc('create_postponement_request'"));
 assert.ok(postponements.includes('decideAcademyPostponementRequest')&&postponements.includes("rpc('decide_postponement_request'"),'admin decisions must use the guarded atomic decision RPC');
 assert.ok(p3a12Migration.includes('postponement_request_client_key_unique')&&p3a12Migration.includes('pg_advisory_xact_lock'));
 assert.ok(p3a12Migration.includes('drop policy if exists "members request postponements"')&&p3a12Migration.includes('revoke insert,update'));
 assert.ok(p3a12Migration.includes('for update')&&p3a12Migration.includes('update quran_academy.sessions')&&p3a12Migration.includes('update quran_academy.postponement_requests'),'admin session and request updates must share one locked database transaction');
 assert.doesNotMatch(postponements,/\\.from\\('postponement_requests'\\)\\.(?:insert|update)/,'browser code cannot bypass atomic postponement RPCs');
 assert.ok(app.includes('setPostponements(snapshot.postponements)'));
 assert.ok(app.includes('onSubmit={submitPostponement}')&&app.includes('await createAcademyPostponementRequest'));
 assert.ok(app.includes('await decideAcademyPostponementRequest'));
 assert.ok(postponements.includes('loadAcademyPostponements')&&postponements.includes("from('postponement_requests')"));
 assert.ok(app.includes('const refreshPostponements=useCallback')&&app.includes('window.setInterval(()=>void refresh(),10000)')&&app.includes('postponementLoadError')&&app.includes('تحديث الطلبات')&&!app.includes("tab!=='postponements'"), 'the admin queue refreshes persisted requests every ten seconds and exposes retryable read failures');
 assert.ok(app.includes('The request status was not changed'));
});

test('admin forms use the existing Bottom Sheet presentation and responsive surfaces',()=>{
 assert.ok((center.match(/className="form-disclosure"/g)||[]).length>=4);
 assert.ok(css.includes('.admin-operations-center'));
 assert.ok(css.includes('@media(max-width:430px){.admin-ops-grid{grid-template-columns:1fr}'));
 assert.ok(css.includes('.admin-ops-tabs button'));
 assert.ok(live.includes('captureAdminOperations')&&live.includes('width:1440,height:900')&&live.includes('admin-operations-ar-390.png')&&live.includes('admin-operations-ar-1440.png'));
});
