# OS-209..OS-225 live audit — 2026-12-16

## Scope and evidence boundary

This audit records the merged implementation chain (#174, #178, #179, #180, #181), the post-deploy verification run, and the hosted OS-211 migration. Public production UI evidence is not represented as authenticated role evidence.

- Repository: `AbdullahOmaar/quran-academy`
- Deployed commit: `03e82e20e8c77ab7c26e6fb5f73d65e9098a08dc`
- Cloudflare Pages deployment: `ee8d5287-ea37-4ed1-a5f9-d123424bea9e` (production, success)
- Live verification workflow: [run 49707952017](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49707952017)
- Bundle parity artifact: [artifact 16957989314](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49707952017)
- Public 390px artifact: [artifact 16958157297](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49707952017)
- Authenticated-role blocker artifact: [artifact 16957697832](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49707952017)

## Item-by-item status

| Item | Implemented scope | Evidence / live boundary | Status |
|---|---|---|---|
| OS-209 | Meeting-provider integration and server-authoritative join eligibility through active academy membership and assigned-role scope. | PR #174; merged into deployed main. Existing automated membership/eligibility contract. | Implemented; public deployment includes it. Authenticated meeting access not separately claimed by the public homepage run. |
| OS-210 | Profile/social persistence with role-scoped visibility. | PR #179; social post and video playlist 390px journey passed in exact-head CI run for #181. | Implemented; CI visual journey passed. |
| OS-211 | Academy directory RPC restricted to UI-required fields; username preserved. | Hosted migration applied and verified: `TABLE(person_id uuid, user_id uuid, role text, full_name text, is_active boolean, username text)`; security definer true; empty search_path; authenticated execute true; anon execute false. | Implemented and hosted schema verified. |
| OS-212 | Calendar metadata handling and malformed teacher calendar metadata regression. | Exact-head CI step “Verify malformed teacher calendar metadata at 390px” passed. | Implemented; regression check passed. |
| OS-213 | Private live-Mushaf position transport contract. | PR #148 merged; transport is gated to authenticated configured sessions. | Transport implemented; Quran text rendering remains gated. |
| OS-214 | Reader position synchronization / broadcast acknowledgement and cleanup. | PR #148 and #179 UI contract checks. | Transport contract implemented; no claim of licensed text availability. |
| OS-215 | Reader UI state and safe unavailable behavior. | Live Mushaf unavailable-state contract in merged #180 CI. | UI contract implemented; feature remains “Coming soon” until approved licensed riwayah-specific corpus exists. |
| OS-216 | Contest creation and visibility lifecycle foundations. | PR #179 contest draft-by-default and role-safe visibility; #180 lifecycle contract. | Implemented under the contest lifecycle guardrails. |
| OS-217 | Server-derived homework due/overdue state, academy timezone, late submissions. | PR #179; migration `20261216021205_os217_219_homework_lifecycle`; exact-head seeded role visibility journey passed. | Implemented; migration recorded on hosted DB; CI role journey passed. |
| OS-218 | Idempotent submission/review RPCs, append-only versioned teacher review, assigned-teacher-only review; admin read-only. | PR #179; hosted migration above; homework lifecycle contract and role journey. | Implemented; automated lifecycle and role checks passed. |
| OS-219 | In-app, account-addressed, idempotent homework notifications with current assignment-scope checks. | PR #179; hosted migration above; exact-head seeded homework journey passed. | Implemented; in-app scope verified by contracts. No email/push/WhatsApp delivery is claimed. |
| OS-220 | Authenticated report snapshot and provenance foundation. | PR #179; migration `20261216021210_os220_221_report_provenance`; report provenance contract. | Implemented; schema and provenance contracts passed. |
| OS-221 | Report metrics/provenance and CSV export contract. | PR #179 and #180; hosted migration above; report provenance tests. | Implemented; CSV path retained. PDF export is separately gated. |
| OS-222 | PDF export approval and report-acceptance gate. | PR #180 explicitly keeps PDF export “Coming soon” pending WIRD-009/010 acceptance and owner scope approval. | Intentionally gated; not falsely marked shipped. |
| OS-223 | Reuse existing Nusuk/Wird UI; short forms in closed Bottom Sheets; crowded admin plan editor on a full page; active public plans and canonical admin `plans` table. | PR #145/#165/#170/#180; exact-head Bottom Sheet contract passed; #181 removed duplicate “خصم حصة” action. | Implemented; dynamic plan source preserved. No price/billing values changed. |
| OS-224 | Contest draft/publish/close/cancel lifecycle, trusted role-scoped review, student-safe note masking. | PR #179/#180; hosted migration `20261216021216_os224_contest_lifecycle`; disposable-Postgres lifecycle and RLS contracts passed. | Implemented by lifecycle contracts; no claim of a live authenticated role session. |
| OS-225 | Session detail during/after, per-student assessment/homework states, admin read-only session detail, safe Quran reader fallback. | PR #150 design contract, #179 implementation, #180 gating; 390px session detail role journeys in exact-head CI. | Session detail implemented; licensed word-level Mushaf rendering remains gated. |

## Production verification

Post-deploy run 49707952017 completed successfully:
- Production alias returned HTTP 200.
- Exact build SHA: `03e82e20e8c77ab7c26e6fb5f73d65e9098a08dc`.
- Expected and live entry asset: `/assets/index-C5A2IfF7.js`.
- Expected and live SHA-256: `92e5d7d1db7588e8fd1685ba60dc67b1d246652046d8fa0c3bdc40b4f60b1e9e`.
- Asset path parity and byte parity both passed.
- Public homepage at 390px passed Arabic and English, width and scroll width both 390, no runtime errors.
- Public desktop English homepage at 1440px passed, document/body width 1440, no runtime errors.

## Owner-managed authentication blocker

The workflow preflight recorded `authenticatedVerification: not_run`. Both authenticated desktop role verification and authenticated 390px role verification were skipped because these six GitHub Actions secrets are absent:

- `LIVE_DEMO_STUDENT_EMAIL`
- `LIVE_DEMO_STUDENT_PASSWORD`
- `LIVE_DEMO_TEACHER_EMAIL`
- `LIVE_DEMO_TEACHER_PASSWORD`
- `LIVE_DEMO_ADMIN_EMAIL`
- `LIVE_DEMO_ADMIN_PASSWORD`

No credentials were invented, no demo accounts were created, and no authenticated live student/teacher/admin login is claimed. Owner must configure these secrets securely in GitHub Actions; passwords must not be sent in chat.

## Hosted migration ledger alignment

The hosted Supabase project `xcgyepborwglivrmyyto` recorded the OS-211 minimization migration under version `20261216031315`. The repository migration file was named with the future version `20261216040000`. This follow-up renames the repository file to the already-applied hosted version so the CLI migration ledger and repository filename agree and the migration is not replayed as a pending migration.

## Product guardrails retained

- Existing Nusuk/Wird UI is the reference; no redesign from zero.
- Bottom Sheets stay closed by default; crowded/complex forms use full pages.
- Plans/prices remain dynamically managed through the canonical admin plans table; no financial values were altered.
- Unreleased/blocked capabilities use safe “Coming soon”/unavailable states, not raw backend errors.
- Automatic Cloudflare Pages deployment remains enabled.
