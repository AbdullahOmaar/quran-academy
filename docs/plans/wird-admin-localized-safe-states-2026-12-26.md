# Admin localized states and pricing UI hardening — 2026-12-26

## Preflight
- Base: `e02e0c164a07267ecf8bbaa560c7524be771973c`
- One branch only: `fix/wird-admin-localized-safe-states-2026-12-26`
- PR #200 is the sole pre-existing open PR and is explicitly out of scope.
- Production remains read-only. No Supabase changes, price writes, plan activation/publication, account/session changes, or cleanup.

## Finding
Source inspection at the base commit found that the admin Plans, Placement Requests, and Home Funnel screens contain Arabic-only visible copy while the authenticated app supports English. Their error handlers already use safe fallback copy rather than exposing backend messages, but the disabled/demo states are not consistently presented as a designed “قريبًا / Coming soon” state.

## Scope
1. Localize all user-visible labels, statuses, validation/error/empty/loading/success copy in:
   - `apps/web/src/PlansAdmin.tsx`
   - `apps/web/src/PlacementRequestsAdmin.tsx`
   - `apps/web/src/HomeFunnelAdmin.tsx`
2. Keep plan reads/writes on the existing canonical admin-managed records. Never add literal commercial prices, activate/publish plans, or change currency/pricing policy. Demo mode must not imply that placeholder records are live plans or show invented prices; display the approved designed coming-soon state.
3. Preserve the existing forced Bottom Sheet plan editor and its existing OS-223 presentation contract. At 390px, the navigation bar remains visible and the sheet form scrolls internally. Do not move the crowded plan editor into a modal or redesign it from scratch.
4. Use the current approved Wird components and styles, following `docs/ui-ux-reference-nusuk.md` and the official Nusuk assets already used by the live QA workflow. No landing-page changes. No new mascot artwork; reuse the approved in-app mascot only if an existing empty/error state calls for it.
5. Add a focused Node contract test for bilingual copy, safe non-raw error fallbacks, disabled/demo “Coming soon” states, and the absence of hardcoded commercial prices. Add it to `apps/web/package.json` `check` script.

## Validation
- Run the full `npm run check` and `npm run build` locally/CI.
- Exact-head GitGuardian, validate, both required builds, and live-production-qa must all be SUCCESS; SKIPPED is not PASS.
- Live QA must verify student/teacher/admin role routes at 390px and 1440px, English/Arabic states for the touched admin routes, admin plans route/editor Bottom Sheet geometry and internal scroll, persistent bottom navigation, dynamic canonical plan cards, and no raw runtime/backend error text.
- Do not write production data. Plan editor tests use read-only hydration and unsaved draft previews only.
- Merge only after all required checks are green on the same head; then verify merge SHA, delete the merged branch, automatic Cloudflare deployment, exact `version.json`/bundle SHA, and live HTTP/role checks.

## Explicit exclusions
- PR #200.
- Landing page.
- Commercial price/currency/activation/publication changes.
- Owner-gated authenticated real-class, Mushaf corpus/sync, and postponement-session writes.
- Any hosted Supabase schema, migration, secret, or data change.
