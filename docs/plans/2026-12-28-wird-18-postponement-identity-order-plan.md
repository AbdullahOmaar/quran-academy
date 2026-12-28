# Plan — WIRD-18 postponement identity and timestamp resilience

Date: 2026-12-28
Repository: AbdullahOmaar/quran-academy
Base/main/live SHA: `c7d800fd15987d9a8eb78781b66b52e09bcc4ce5`
Branch: `fix/wird-18-postponement-identity-order-2026-12-28`
Status: inspection and plan committed before implementation.

## Inspection findings

- #451 is merged; `main` and the successful Cloudflare Pages production deployment both point to `c7d800fd15987d9a8eb78781b66b52e09bcc4ce5`. Its post-deploy read-only proof confirms `/version.json`, Home and Login at 390/1440.
- The 29-item map remains 20 PROVEN / 7 PARTIAL / 2 BLOCKED. #18 is PARTIAL; no owner-designated non-zero postponement request or authorization for production writes is available. This batch must not claim natural-state proof or promote #18.
- `dedupePostponementRequests` currently sorts with `b.createdAt.localeCompare(a.createdAt)`, assuming runtime metadata is always a string. Pending deduplication falls back to `sessionId + ':'` when both studentId and student name are blank, which can collapse unrelated rows sharing a session but lacking identity.
- `filterAndPrioritizePostponements` parses timestamps but sends invalid reviewed timestamps ahead of valid reviewed rows; invalid metadata needs deterministic stable placement.
- Existing tests cover ordinary ordering/search and assert that deduplication is wired into the app, but do not exercise malformed timestamps, absent identity, duplicate IDs, or immutability behavior.

## Scope

1. Move the pure postponement dedupe implementation into a dedicated compact `postponement-dedupe.mjs` helper, add its TypeScript declaration, and keep the existing `session-utils.ts` export as a typed forwarding API so callers remain unchanged; keep the inbox sorting/search helper lazy-loaded.
2. Make deduplication defensive and deterministic:
   - valid timestamps sort newest-first; malformed/missing timestamps remain stable after valid timestamps;
   - duplicate non-empty request IDs are removed;
   - pending requests deduplicate only when both session identity and a student identity (studentId or non-empty normalized student name) are available;
   - incomplete identity never collapses independent requests;
   - input arrays/records are not mutated.
3. Make teacher inbox ordering stable for malformed timestamps: valid pending requests oldest-first, valid reviewed requests newest-first, malformed timestamps last within each status group, stable input order for ties/invalid values.
4. Add focused executable tests for malformed timestamp types/values, missing identities, duplicate IDs, distinct students/sessions, stable ordering, and immutability.
5. Append an evidence note to the 29-item ledger: code/tests only; #18 remains PARTIAL pending a genuine owner-designated request and natural evidence.

## Safety and non-goals

- No `LIVE_DEMO_*`, authentication/session creation or reuse, production writes/deletes, postponement decisions, Supabase mutations, schema/RLS/secrets, or cleanup.
- Do not alter admin-managed prices/packages, public landing, mascot behavior, deployment settings, or #200.
- Preserve the existing display-only teacher triage; no new decision/write controls.
- Nusuk remains the ready-made UI/UX reference. Do not redesign from scratch; forms remain Bottom Sheets and dormant features remain polite.
- Keep roadmap at 20 PROVEN / 7 PARTIAL / 2 BLOCKED and `parityStatus=not_signed_off`.

## Validation and acceptance

- Focused WIRD-18 utility tests and existing postponement contract/smoke tests pass.
- Full `npm run check`, TypeScript build and bundle budget pass without weakening assertions or raising limits.
- Required PR checks must all be terminal SUCCESS on one exact final head: validate, GitGuardian Security Checks, live-production-qa, PR build and push build. SKIPPED/cancelled/pending/absent is not pass.
- Post exact-head evidence. Keep the PR Draft until Boss independently posts PASS on that exact SHA.
- No Ready/merge before Boss PASS. After any authorized merge, verify merge SHA, delete branch, verify automatic deployment and exact live read-only proof.


## Implementation adjustment after first CI diagnosis

- The first push-build failed at the unchanged WIRD-068 initial JavaScript gzip budget: 210,405 bytes against the existing 210,000-byte cap. The regression came from importing the combined triage module into the initial application bundle, which also pulled its lazy inbox-search implementation forward.
- Do not raise the budget or weaken its check. Split deduplication into a small dedicated pure module so the teacher inbox ordering/search helper stays lazy-loaded; keep the typed forwarding export and focused tests. Re-run the normal checks on the amended head and inspect the exact logs again if any check remains red.

- The first isolated-helper attempt still measured 210,160 gzip bytes, 160 above the unchanged cap. The helper was further reduced to a stable copy-sort/filter implementation with guarded `Date.parse`; invalid values remain last and stable, and incomplete identity remains non-deduplicating. The bundle budget remains exactly 210,000 bytes.


## Implementation adjustment after exact-head bundle diagnosis

- The PR-preview and push builds measured initial JavaScript gzip at 210,043 bytes against the unchanged 210,000-byte cap; the previous 210,036-byte reading was from the preceding head. No budget or assertion was changed.
- The authenticated workspace snapshot's postponement query did not request a database order, while the dedicated postponement loader already orders by `created_at DESC`. Move the ordering guarantee to the workspace read boundary with `.order('created_at',{ascending:false})`; new requests are prepended and the demo seed contains one row.
- Keep the runtime dedupe pass focused on duplicate request IDs and complete pending session/student identity pairs, preserving the already newest-first input order. The standalone pure helper continues to sort valid timestamps newest-first and malformed timestamps last, with the negative tests covering malformed ordering, incomplete identity, duplicate IDs and immutability.
- This is a data-boundary correction, not a skipped test or weakened check. Re-run all five required gates on the new exact head; the fixed 210,000-byte budget remains authoritative.


## Candidate-preview QA fixture correction

- The first read-only candidate-preview run failed because this branch was not in the local `VITE_ACADEMY_DEMO_MODE` / `VITE_ACADEMY_QUICK_ACCESS` allowlists. The 390/1440 route probes could not find local `.demo-access button` controls; this was a preview-fixture setup failure, not evidence of a production route failure.
- Add only this PR branch to those two local preview allowlists. The preview step is PR-local; assert that it receives no `LIVE_DEMO_STUDENT/TEACHER/ADMIN_EMAIL/PASSWORD` credentials. Keep `live_auth_approved=false`, `ui_ux_only=true`, and all production-write gates closed.
- The earlier read-only live run confirmed `live_auth_approved=false`; the authenticated class lifecycle step was skipped. No production class/session was created or reused and no production write occurred.
- Re-run the exact-head candidate 390/1440 checks after the fixture correction; do not treat the earlier failed preview as passing evidence.


## Single-source implementation adjustment

- The canonical `dedupePostponementRequests` implementation lives in `postponement-dedupe.mjs`; `session-utils.ts` re-exports that exact function as the shipped API used by App. Focused tests import and execute the same helper directly, while contract tests verify the re-export path. The duplicate inline implementation is removed.
- The helper uses disjoint `i`/`p` object-key namespaces for request IDs and complete pending session/student pairs, avoiding prototype-key collisions. It preserves the upstream query order and never mutates the input; the workspace query is explicitly newest-first before display dedupe. Incomplete identities remain visible. Direct tests execute this exact helper, and the shipped `session-utils.ts` API re-exports it. The allowlist contract tests now assert exact-match fail-closed authorization rather than the retired branch denylist.
- No production write, demo credential, schema change, roadmap promotion, or #200 action is in scope.
\n\n## Final security-gate audit\n\n- A final workflow audit found one legacy negative branch exception after the new positive allowlist decision, which could still override an allowlisted branch's mode. Removed that exception; the exact-match allowlist helper, documented owner approval reference, and dedicated opt-in secret are now the only production-write authorization inputs. Added a contract assertion that rejects any branch-denylist override after the allowlist decision.\n