# Live student / teacher / admin UX audit — 2026-12-18

## Preflight and verified starting point
- Canonical repository only: `AbdullahOmaar/quran-academy`.
- Main before this batch: `c971d0592afb7a831666d1754514b1a11bba6f91` (PR #246 merged).
- Production deployment for that exact SHA completed successfully; automatic Cloudflare Pages deployment remains enabled.
- Live 390px visual demo role tour: PASS for student, teacher, admin (demo-mode visual only; not authenticated data).
- Live 1440px role tour: FAIL; current evidence is insufficient to identify which desktop assertion failed because the workflow only uploaded screenshots/summary without surfacing the failing metrics in the job summary. This is the first concrete defect to address in the audit harness.
- Admin package editing is BLOCKED-OWNER in production demo mode; prices remain sourced dynamically from admin-managed records and must not be edited or hardcoded.
- Live Mushaf same-word synchronization remains BLOCKED-OWNER because `LIVE_DEMO_MUSHAF_SESSION_ID` is absent. No sync claim will be made.
- PR #200 is owner-reserved and strictly excluded.

## Scope and plan
1. Capture exact failure evidence for the existing 1440px student/teacher/admin live role tour: screenshot every route before assertions, persist per-route metrics, and print structured metrics on failure so the first failed condition is actionable.
2. Keep the current Nusuk-aligned role shell and route descriptors. Do not rebuild UI, change route permissions, or invent a new visual system.
3. Re-audit the live role journeys at 390px and 1440px, navigation, avatar drawer, persistent bottom navigation, notifications, and responsive overflow.
4. Re-audit Bottom Sheets against the existing geometry contract: bottom edge sits above the persistent nav, nav remains hit-testable, content scrolls inside the sheet; crowded plan editor stays a full page.
5. Recheck public plan prices against active admin-managed records without changing any price, package, subscription, or payment data.
6. Verify disabled/unreleased features retain the designed “قريبًا / Coming soon” state and never expose raw backend errors.
7. Add/adjust deterministic contracts for the new live evidence output. Fix only reproducible app defects identified by the audit.
8. Run full exact-head CI. Merge only when every required check is green, then wait for the automatic production deploy and re-run live checks. Do not stop auto-deploy.

## Acceptance and evidence boundaries
- 390px and 1440px live URLs, viewport sizes, role, route, screenshot path, width/overflow, runtime errors, and drawer/nav measurements are recorded.
- Demo-mode visual tours are labelled as demo-only, not authenticated role/data proof.
- Owner-only admin plan editing and live Mushaf session proof remain explicit BLOCKED-OWNER if credentials/session ID remain absent.
- PR #200 remains untouched; no hosted data or secrets are modified.
