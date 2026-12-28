# Plan — WIRD-14/28 natural backend-error provenance

Date: 2026-12-28
Base SHA: `826895b4458b826869197eed20f93364caeaf924`
Branch: `fix/wird-14-28-natural-error-provenance-2026-12-28`

## Inspection findings

- `wird-14-28-natural-live-state-audit.mjs` currently computes `naturalErrorResponse` from either an HTTP response with status >= 400 or any failed request whose path begins with `/rest/v1/`.
- A browser-level request failure (for example DNS, TLS, connection reset, or client network interruption) is not an HTTP response from the backend. Counting it as a backend response can overstate natural backend-error evidence for #14/#28.
- The audit already records HTTP responses and request failures separately, restricts Supabase mutations, and preserves `productionWrites=0` / `productionDeletes=0`.
- Existing evidence still shows #14/#28 PARTIAL: natural backend error was not observed. This change only makes future classification more exact; it cannot promote either map row.
- #17/#18 remain PARTIAL pending real owner-designated sessions/requests. #06/#07/#11 and #438/#439 remain bounded owner inputs. #16/#25 remain BLOCKED. #200 remains deferred and untouched.

## Goal

Separate backend HTTP failure evidence from browser transport failures so only an actual failed HTTP response from a permitted read operation can support the natural-backend-failure flag.

## Files and changes

1. Add `apps/web/src/lib/natural-live-error-evidence.mjs`:
   - Accept captured REST responses, request failures, and the exact read-only RPC allowlist.
   - Count HTTP responses with status >= 400 only for GET reads or POSTs to the exact approved read-only RPC paths.
   - Preserve transport failures as a separate diagnostic list; never count them as backend HTTP failures.
   - Ignore disallowed POST/PUT/PATCH/DELETE evidence for backend-read classification.
2. Add `apps/web/src/lib/natural-live-error-evidence.d.mts` if needed by TypeScript/JS declaration checks.
3. Update `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs` to use the helper and archive both evidence classes separately.
4. Add `apps/web/scripts/natural-live-error-evidence.test.mjs` covering HTTP 4xx/5xx, successful responses, network failures, exact approved RPC POSTs, and disallowed write methods.
5. Explicitly exclude this branch from every production-write opt-in path in `.github/workflows/live-production-role-mushaf.yml`; add a contract assertion for all write-gate entry points.
6. Extend `apps/web/scripts/wird-14-28-natural-live-state-audit-contract.test.mjs` to require the separated fields and forbid the old transport-as-backend shortcut.
7. Keep the canonical 29-item ledger unchanged at 20 PROVEN / 7 PARTIAL / 2 BLOCKED; do not record natural backend error as observed.

## Validation and acceptance

- Run focused Node tests for the helper and natural-live audit contract.
- Run the full `npm run check` and configured build paths through CI.
- Required PR checks must all finish SUCCESS on the same final head: validate, GitGuardian Security Checks, live-production-qa, build #1, build #2. SKIPPED is not PASS.
- Document a PASS verdict against the exact final head before merging.
- After merge, verify the exact merge SHA on main, delete the merged branch only after verifying the merge, allow Cloudflare's automatic deployment, verify `/version.json`, and inspect live 390/1440 evidence.

## Guardrails

- One branch / one PR; #200 untouched; no direct main pushes.
- No LIVE_DEMO variables, production login, session creation, writes/deletes, data cleanup, migrations, schema/RLS/secrets, price changes, or owner-only actions.
- Nusuk remains the ready UI/UX reference; existing Bottom Sheet geometry/scroll behavior, admin-managed dynamic pricing, static public landing, internal-only mascot motion, and designed dormant states remain unchanged.
- Do not claim natural error evidence or promote #14/#28 from this instrumentation-only change.


## Execution note — first CI attempt

- The first CI attempt on the initial PR head failed in the newly added focused test because its import incorrectly pointed to a sibling file in `scripts/`; the helper correctly lives under `src/lib/`.
- The exact failure was `ERR_MODULE_NOT_FOUND` for `apps/web/scripts/natural-live-error-evidence.mjs`; the focused suite had not executed. Existing tests preceding it passed.
- Corrected the test import to `../src/lib/natural-live-error-evidence.mjs`. This is a test-path correction only; no assertion was weakened and no gate was skipped. The corrected final head must rerun all required checks from the beginning.


## Execution note — write-gate contract update

- The next full `npm run check` reached the existing live-role workflow contract and failed because it asserted an exact sequence of the previous read-only branch exclusions.
- The workflow now explicitly adds this branch to the production-write deny list, so the exact-sequence assertion needed to include the new branch. Updated that expected sequence without removing or weakening the existing branch checks.
- The focused evidence helper suite and audit-contract tests were already passed earlier in the same run before this downstream contract failure; the final head must rerun the full check and all five required gates.


## Execution note — bounded candidate QA without demo/session injection

- The live-production-qa run on the earlier head exposed an existing preview-only assumption: the WIRD-14 candidate route and bottom-nav scripts attempted to click `.demo-access button` while the candidate build correctly had `VITE_ACADEMY_DEMO_ACCESS=false`. All six role/viewport attempts timed out at that unavailable control; no authentication or mutation was attempted.
- The project rules prohibit session/demo injection and this branch must not enable demo access or `LIVE_DEMO_*` credentials. Rather than weakening the role assertions or fabricating sessions, classify this instrumentation-only PR in the existing exact `workflow_only_batch` lane. It still runs the candidate preview build, deployed readiness, and public plans read; role screenshots, Bottom Sheet captures, and bottom-nav role proof remain explicitly outside this non-UI diff.
- The branch is explicitly denied both authenticated `LIVE_DEMO_*` credential approval and production-write opt-in, and is not enabled for any `VITE_ACADEMY_DEMO_*` or quick-access flag. The existing independent-outcome evaluator now runs for this workflow-only lane without auth and requires live readiness, candidate preview build, and public-plan read success; it does not treat skipped role visuals as passes. Post-merge public home/login verification at 390/1440 remains required. No role/natural-state evidence is promoted; #14/#28 remain PARTIAL.


## Execution note — workflow-only selector contract assertion

- The next CI run reached the existing `live-role-audit-contract.test.mjs` suite and failed one assertion checking the workflow-only branch selector using an overly rigid substring spanning the evaluator declaration.
- Inspection confirmed the workflow has the branch in the exact shell allowlist and in the evaluator array, and the branch is independently excluded from auth credentials and production-write opt-in. The failure was in the test's combined-line assumption, not in the workflow gate.
- Replaced the brittle substring with separate assertions for the evaluator declaration and the exact array line; no workflow guard, auth gate, write gate, or acceptance condition was weakened. The new commit requires a fresh full CI cycle.


## Execution note — second-stage selector test correction

- The first attempted assertion refactor still searched for the evaluator declaration and the `includes(process.env.PR_HEAD_REF)` expression on one line, while the workflow intentionally splits the boolean declaration and allowlist array across adjacent lines.
- The next CI run reproduced only this assertion failure; all earlier test suites in that run passed. Corrected the contract to assert the declaration line and exact allowlist-array line independently. No CI condition or runtime gate changed.
- This is the second iteration of the same test assertion repair, now grounded in the actual two-line workflow structure. The new head `fcba53d91507f36ded7523ead2334d15ee918594` requires a full fresh five-check cycle.


## Execution note — latest full CI failure and corrective test repair

- On head `8414fe5007b77b5983ac5be28d49ddd020312fe8`, the required `validate` and first `build` both failed in the pre-existing calendar workflow-only contract test. The focused natural-error suite passed all 4 tests, including the explicit negative case where `net::ERR_CONNECTION_RESET` produces no backend HTTP response evidence and remains only in `transportFailures`.
- Root cause: the calendar test still expected the audit and security branch names to be adjacent in the evaluator array. The live workflow correctly includes additional workflow-only branches, so the test's exact-substring assumption was stale.
- Corrected only the test contract to inspect the evaluator declaration and the separate allowlist array line, requiring the audit, security-only, and provenance branch identifiers to be present. No workflow selector, auth condition, write gate, required check, or assertion about protected behavior was weakened.
- The corrective commit is `0c73a8128de4a3ca75254255f83b0e148017f0da`; this creates a new head and invalidates every earlier CI result for merge purposes. All five required checks must run again on the new exact head.
- The explicit negative contract remains: transport interruption alone must yield `hasBackendFailure=false`, an empty `backendErrorResponses`, and a populated `transportFailures`; only an actual HTTP response with failing status on an approved read may count.
