# Desktop live role-tour drawer-state correction — 2026-12-18

## Verified production evidence
- Main/deployed SHA after PR #247: `56e77bfdb26e6f4fdf6b6207fade546f1a97dd47`.
- Automatic Pages deploy succeeded for this exact SHA.
- Live 390px visual role tour passed for student, teacher, admin in demo-only mode.
- Live 1440px tour now persists screenshots and route metrics before each assertion. Student overview passed all recorded geometry/navigation metrics.
- The actual desktop-tour failure is a test-driver state bug, not yet an app defect: on the next route, the drawer was already open (`aria-expanded=true`), but the script blindly clicked the avatar. The open `.sidebar-scrim` intercepted that click and Playwright timed out. The app's scrim behavior is expected when a drawer is open.

## Plan
1. Make desktop drawer opening idempotent: inspect actual drawer state and click the avatar only when the drawer is closed; otherwise continue with the already-open drawer.
2. Keep the existing real avatar, scrim, close, route, and selected-state checks; do not bypass the scrim or use forced clicks.
3. Add a regression contract for the open/closed branch and preserve the per-route screenshot + structured metrics before assertions.
4. Run full exact-head CI; merge only when build, validate, and GitGuardian all pass.
5. Wait for automatic Cloudflare Pages deploy and re-run 390px/1440px live role checks, preserving screenshots and explicit demo-mode/auth distinctions.
6. Leave admin price editing and live Mushaf sync as BLOCKED-OWNER while the corresponding owner-managed capability/session ID is absent. No price edits, secrets, hosted data writes, or PR #200 changes.

## Non-goals / fixed UX constraints
- Reuse current Nusuk-aligned shell; no redesign or rebuild.
- Dynamic prices remain sourced from active admin-managed plans.
- Bottom Sheets remain above persistent bottom navigation with internal scroll; crowded admin plan editor remains a full page.
- Unreleased features retain designed “قريبًا / Coming soon” states and friendly errors.
- PR #200 remains strictly untouched.
