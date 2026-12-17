# Owner-approved consolidated release — internal Mushaf, lesson journey, role UX

Date: 2026-12-17
Base: main 2df0938f4329098f7b4983af26ebf4ab1a4483a0
Owner approval: supplied in the project conversation on 2026-12-17.
Execution model: one branch, one PR, one release; PR #200 is explicitly excluded.

## Audit findings before implementation

- The current internal reader is source-gated: it renders no Quran text unless the supplied corpus is explicitly approved, carries a source/version, 64-character SHA-256, license, Hafs riwayah, stable word IDs and valid coordinates. Current app call sites pass no approved words. Its realtime teacher-to-student position transport already exists and is private/authenticated.
- No independently verifiable free Hafs corpus, redistribution license, canonical version and file SHA-256 can be established from the repository. This execution is constrained to repository evidence and does not use external search. **Named blocker: BLOCKED-SOURCE-PROVENANCE — approved free Hafs corpus source, redistribution license, version, checksum and stable word-index manifest not supplied/verified.** Therefore do not publish Quran text, create token IDs, or open quran.com. Keep Hafs as the default riwayah metadata and the reader's safe unavailable state. Multi-riwayah must remain an extensible data contract, not imply any other corpus is licensed.
- Student postponement already has authenticated persistence helpers and an existing real role-to-role live proof script; its authenticated proof requires the owner-designated disposable session and student/admin secrets. No customer session will be mutated.
- Admin plans already read/write canonical academy plan records and the public list is server-managed. The editor is intentionally a dedicated page and draft activation is owner-gated. Fix only reproduced authorization/read errors; no price literals or activation.
- The ready-made Nusuk reference, existing role shell, Bottom Sheet primitives, report services, chat realtime helpers, meeting eligibility verifier and notification service are present. Reuse them; do not add a second queue, route or shell.
- PR #200 is open on docs/wird-client-presentation-2026-12-16; it is not part of this branch and must remain untouched.
- Automatic Cloudflare Pages deployment remains enabled. No hosted Supabase, migration, RLS, secret, or account change is authorized.

## One-batch scope

1. Internal Mushaf safety/contract: extensible riwayah-aware corpus metadata with Hafs default; retain strict source/license/SHA-256/stable-ID validation; keep no-text safe state when provenance is absent; preserve private teacher/student same-session position synchronization; add reader location/selection affordances only for verified corpus. No external Quran link.
2. Student postponement: trace the student submit UI through the persisted request and admin inbox; make the success state explicit only after server persistence; retain duplicate protection and role/academy boundaries. Authenticated live proof only against the configured disposable session.
3. Admin plans/pricing: fix only source-reproducible 401 or data-read defects; preserve canonical dynamic data, inactive drafts, and owner-only activation. Do not hardcode any commercial value.
4. Reports and number formatting: make admin report surfaces consume real persisted report services; normalize count/score/date formatting consistently across roles and languages without changing metric definitions.
5. Meeting readiness: expose the existing server-verified join URL only when the existing eligibility rule says it is joinable; ensure the pre-session reminder/link affordance is scheduled at the existing 15-minute window only if source already defines it. Do not invent meeting URLs or bypass server verification.
6. Chat and notifications: reuse existing Supabase realtime subscriptions and durable notification rows; ensure message content/preview and notification title/body are rendered from persisted records, with account filtering and read state. No local-only fake "sent" state.
7. Navigation and role UX: prevent duplicate navigation actions, compact title scale, student next lesson as the primary first content followed by progress/achievements, fixed app bar and bottom navigation, small bell popover, full Arabic/English and light/dark. Reuse existing components and copy; no redesign from zero.
8. Forms: all compact forms remain bounded Bottom Sheets above (not covering) the persistent bottom bar, with internal scrolling. Crowded workflows stay dedicated pages.
9. Evidence: extend the existing repeatable Playwright 390px role matrix to capture real screenshots for public home, login, student, teacher and admin; assert no horizontal overflow, no runtime errors, shell persistence, sheet bounds and AR/EN + light/dark. Preserve fixture-vs-authenticated distinctions.

## Files to inspect/change only as evidence requires

- apps/web/src/LiveMushafPanel.tsx and existing Mushaf call sites/reader tests.
- apps/web/src/App.tsx, apps/web/src/PlansAdmin.tsx, existing role pages and existing shell/Bottom Sheet CSS.
- apps/web/src/lib/sync.tsx, apps/web/src/lib/sync-postponements.ts, existing report/chat/notification/meeting helpers.
- Existing focused contract and Playwright scripts; workflow only if a missing required screenshot assertion is proven.
- This plan plus a closeout/evidence document.

## Validation and release gate

- Exact PR head: TypeScript build, full npm run check, schema validation, all configured Playwright role/locale/theme and Bottom Sheet checks, and GitGuardian if configured.
- Inspect every failing/skipped job and uploaded screenshots; skipped is not passed.
- One PR only; merge only the exact green head.
- Verify automatic Pages deployment completed for the merge SHA; then verify live bundle parity and open the deployed site at 390px. Capture real screenshots for home, login, student, teacher and admin; report each surface separately.
- Authenticated live role proof and postponement proof are not replaced by demo fixtures. Missing owner secrets/session remain explicitly blocked.
- If the corpus source/license/checksum is not verified, the Mushaf remains no-text/Coming Soon and that exact blocker is reported. Continue all independent items.

## Explicit exclusions / owner gates

- No quran.com or other external reader links.
- No unverified Quran text, fabricated checksum, generated word IDs, or inferred riwayah content.
- No invented prices, plan activation, currency, or publication policy.
- No Supabase hosted mutation, SQL migration, RLS/policy/grant/RPC changes, secrets, or service-role access. Any narrowly authorized Supabase action must remain Allow once on project xcgyepborwglivrmyyto.
- No customer-session mutation; no guessed credentials.
- No changes to PR #200 or its branch.
- No disabling/replacing automatic Pages deployment and no manual deployment.
