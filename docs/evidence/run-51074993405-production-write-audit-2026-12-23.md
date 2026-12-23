# Production write forensics — run 51074993405

**Audit date:** 2026-12-23 (EET)  
**Audited run:** [Live production role and Mushaf verification #51074993405](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51074993405)  
**Workflow head:** `1d06afdd8eb46ee2bc2e7e2d94202dae30c2793b`  
**Job:** `live-production-qa`, job `157704999766`  
**Evidence artifact:** [live-production-role-mushaf-1d06afdd…](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51074993405/artifacts/17553914023)

## Scope and safety

This is a retrospective, read-only audit of the completed run. No production API write, SQL mutation, deletion, retry, cancellation, cleanup, or lifecycle action was performed during this audit. No production record was removed or changed. The only repository change in this PR is this documentation file.

## Written audit plan (before repository change)

1. Freeze the run ID, exact workflow head, job and current main/PR state.
2. Read the workflow job logs, uploaded JSON artifacts and exact script/workflow source at the run's commit.
3. Separate successful server-applied operations from attempted/failed downstream steps; identify whether the class was new or reused.
4. Record only fields proven by the applied receipt and artifact; explicitly mark any DB columns not independently read back.
5. Record the Pin and Evaluate failure causes, correct the prior #354 secret statement, and publish this report.
6. Run documentation/build checks, merge only if all required checks pass, then verify the automatic deployment and public live site read-only. Do not perform cleanup.

## Executive finding

**The run created one new production class session. It did not reuse an existing session.** The admin-side reuse probe returned HTTP 200 with `serverRows: 0` and `matchingDemoRows: 0`; the script therefore submitted one `session.schedule` operation. The trusted worker receipt returned `status: applied`, and an authenticated server readback found the new session.

- New session ID: `79018d53-0b2b-4ca8-8bbb-8560ddc636ea`
- `session.schedule` operation ID: `aad7866c-cf67-4edf-bd51-23caf7996a26`
- Resulting session status: `planned`
- Start: `2026-12-22T14:03:00.000Z` (16:03 EET)
- End: `2026-12-22T14:48:00.000Z` (16:48 EET)
- Duration: 45 minutes
- Mode: `in_person`
- Title stored by the run: `متابعة حفظ سورة الفاتحة — وِرد أكاديمي — bd4b5b71-95c5-4d2f-88db-2ce0b0a180c0`
- The session was assigned to the authenticated demo student and teacher selected by the run. Their person IDs are present in the original artifact; they are intentionally not repeated in this public-facing report.

### What was written

The evidence establishes these production-side writes:

1. One trusted-worker `offline_operations` receipt for operation type `session.schedule`, operation ID `aad7866c-cf67-4edf-bd51-23caf7996a26`, created by the authenticated admin; the receipt was read back as `applied`.
2. One new `sessions` row, ID `79018d53-0b2b-4ca8-8bbb-8560ddc636ea`, with the title, student/teacher assignment, start/end, 45-minute duration, `in_person` mode and `planned` status listed above. The script's server readback selected `id,title,status,client_operation_id`; the artifact additionally records the schedule fields from the authenticated admin workspace's created-session snapshot.

The run did **not** reach attendance or assessment submission. It failed at the teacher lesson title assertion before line 538 and before the attendance-sheet code (lines 556–592) or recitation form/save code (lines 596–616) could execute. Therefore there is no evidence from this run of an `attendance.mark` or `recitation.submit` write, no attendance row, no learning-record/assessment write, and no homework-assignment write. The homework creation path begins later at lines 618–645 and was not reached.

No delete statement or delete request appears in the run's workflow/script path or job log. No cleanup was attempted by this audit. This report does not claim a full unrestricted database audit beyond the run's own instrumented requests, worker receipt and server readbacks.

## Why the teacher lesson assertion failed

The session was successfully scheduled and the teacher route did load the new lesson. The captured failure diagnostic shows:

- URL: `/teacher/session/79018d53-0b2b-4ca8-8bbb-8560ddc636ea`
- Lesson hero displayed the correct title stem, date/time, duration and `مجدولة` status.
- The page body displayed the student, teacher, in-person class details, attendance and recitation controls.

The false-negative is in `apps/web/scripts/live-real-class-390.mjs`: `waitForRoleSession` explicitly documents that customer-facing titles sanitize the internal UUID suffix, but the next assertion at line 533 compares the rendered hero against the complete raw title including that UUID. The UI intentionally omits that suffix, so the 30-second exact-title wait times out even though the new session route rendered. The thrown message says “Teacher cannot open”; the diagnostic body contradicts that wording and proves the page did render.

This is a test assertion defect, not evidence that the schedule write failed or that the teacher lacked access. No UI change is proposed or included in this PR.

## Why Pin failed

Workflow step 22, **“Pin downstream live proofs to the freshly applied class”**, is a local evidence gate, not a database Pin action. It requires both:
- `summary.json.status === "passed"`, and
- `idempotency-proof.json.status === "passed"`.

The first lifecycle summary was `failed` because of the title assertion above. The run correctly refused to perform a second scheduling attempt and therefore never created `idempotency-proof.json`. Step 22 then failed with `ENOENT` reading `artifacts/live-real-class-390/idempotency-proof.json`. It did not write to production.

## Why Evaluate failed

Workflow step 25, **“Evaluate independent live evidence outcomes”**, evaluates the upstream evidence files and step outcomes. It reported:
- `real_class: failure`
- `live_lesson_assessment: failure`
- `mushaf_sync: failed_or_no_evidence`

The downstream lesson/E2E proof was correctly blocked because the successful lifecycle + idempotency gate had not produced a pinned session ID. The Mushaf proof consequently had no usable `LIVE_DEMO_MUSHAF_SESSION_ID` for that proof path. The aggregate evaluator returned `status: failed` and exit code 1. Evaluate did not create or alter production records.

## Retry/reuse outcome

The workflow's own retry guard rejected a second run after the first lifecycle failed. The second attempt did not run. Therefore:
- one new session was created;
- no existing session was reused;
- no second session was created by a retry;
- no attendance, recitation assessment or homework write was reached.

## Credentials and prior #354 correction

The six original credentials were present in run 51074993405: student email/password, teacher email/password, and admin email/password. The workflow log masks their values, as expected.

Correct statement for #354: the missing owner-managed values are **only**:
- `LIVE_DEMO_MUSHAF_SESSION_ID`
- `LIVE_DEMO_POSTPONEMENT_SESSION_ID`
- `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` (explicit opt-in)

The six original `LIVE_DEMO` login credentials are not missing. The Mushaf session ID for the later proof path is meant to be pinned from a successful lifecycle output; in this run that pin gate did not complete because the lifecycle summary failed. The postponement session ID and production-write opt-in remain owner-controlled blockers. This correction supersedes the inaccurate sentence in the earlier #354 narrative that implied missing login credentials.

## Evidence classification

| Claim | Classification | Evidence |
|---|---|---|
| Reuse probe found no startable demo session | Read + tested | `summary.json.adminReuseProbe`: HTTP 200, zero rows, zero matching demo rows |
| New session schedule operation was applied | Tested + server read back | `summary.json.admin.scheduleReceipt` |
| New session fields/status | Tested + server read back (selected fields) | `summary.json.admin` and applied session readback |
| Teacher lesson route rendered | Seen live by Playwright | failure diagnostic URL, hero and body text |
| Exact raw title appeared in hero | Not observed; assertion failed | sanitized hero diagnostic |
| Attendance/recitation/homework writes | Not performed by this run | execution aborted before corresponding code paths |
| Pin database mutation | Not performed | step 22 is a local file/env gate |
| Evaluate production mutation | Not performed | step 25 only evaluates local evidence outcomes |
| Production cleanup/deletion | Not performed | no cleanup step was run |

## Owner decision required

The single new planned class session is production data. Whether to retain it or clean it up is an **owner decision only**. No deletion, cancellation, editing, or other cleanup is included in this PR or performed by this audit. If the owner later chooses cleanup, that must be a separately authorized task with a precise target and explicit approval.

## Project state preserved

- The 29-item map remains **16 proven / 10 partial / 3 blocked**; no item was upgraded by this audit.
- Nusuk parity remains `not_signed_off`; this PR contains no UI changes and does not claim owner approval.
- No Supabase migrations, env values, prices, packages, or customer data were changed.
- PR #200 remains deferred and untouched.
