# WIRD-17 — Teacher waiting state in dark theme

Date: 2026-12-23
Repository: `AbdullahOmaar/quran-academy`
Base: `0b8b7a437778956f7d9d25c2063249673d3a7760`
Branch: `evidence/wird-17-teacher-waiting-dark-2026-12-23`
Scope: item #17 only — evidence and, only if the measured contrast fails, a narrowly scoped theme-token correction for the existing teacher lesson waiting state.

## 1. Baseline inspection

- The existing surface is `/teacher/session/:sessionId`, rendered by the existing `SessionDetailPage` and `MeetingJoinControl`; no parallel route or replacement component.
- The current no-link state is produced when the existing meeting verification is unconfigured and the session has no meeting URL. The expected localized labels are `بانتظار رابط المعلم` / `Waiting for the teacher link`.
- Existing styling is `.lesson-detail-card.meeting-state-card` + `.meeting-hidden-state`; reuse existing semantic light/dark tokens and Nusuk-derived app shell.
- No owner-supplied production waiting-state session ID or teacher credentials are available in this task. The only safe path is a deterministic, non-persistent local demo fixture; it must be explicitly labeled fixture evidence and must not be represented as a production session.
- No live meeting URL is introduced and no meeting verification is faked. The fixture must leave `meetingUrl` empty and assert that no join anchor appears.

## 2. Goal

Prove the existing teacher “waiting for teacher link” state is readable and correctly laid out in dark theme at 390×844 and 1440×900, in Arabic and English, using the actual teacher session-detail page and its existing layout.

## 3. Planned changes

1. `apps/web/scripts/wird-17-teacher-waiting-dark.mjs`
   - Sign in only through the existing local teacher quick-access fixture.
   - Wait for the renewable local demo seed to finish, then insert one deterministic session into localStorage only.
   - Session: planned, online, empty meeting URL, existing teacher role; no Supabase request or persistent mutation.
   - Open the existing teacher session detail route, use the existing drawer theme control to select dark mode, and capture four screenshots: AR/EN × 390/1440.
   - Record exact viewport, route, role, locale, theme, expected/actual localized waiting text, computed foreground/background colors, WCAG contrast ratio, document width, nav geometry, runtime errors, and observed network mutation count in `summary.json`.
   - Assert no join URL/anchor, no raw error, no horizontal overflow, and the mobile bottom navigation remains visible at 390px.
2. `apps/web/scripts/wird-17-teacher-waiting-dark-contract.test.mjs`
   - Assert the fixture is non-persistent and local-only.
   - Assert the real `MeetingJoinControl` no-link state and role-specific teacher route are reused.
   - Assert evidence requires both viewports and both locales, dark theme, exact waiting copy, no join link, and contrast ≥ 4.5:1 for normal text.
   - Assert no production origin, Supabase mutation, meeting URL, or fake server verification is introduced.
3. `apps/web/package.json`
   - Add the contract test to the existing `npm run check`.
4. `.github/workflows/typescript-build.yml`
   - Run the fixture after local preview and upload the resulting evidence.
5. `.github/workflows/typescript-build.yml`
   - Extend the existing main-defined PR build workflow with one WIRD-17 capture step and one narrowly gated archive step for this exact PR branch.
   - Grant only job-level `contents: write`; no Supabase or Cloudflare secrets.
   - Capture runs against the local demo preview; on success the workflow checks out the exact PR branch, writes `provenance.json` and `SHA256SUMS`, and commits PNG/JSON evidence under `docs/evidence/wird-17-teacher-waiting-dark-2026-12-23/`.
   - Archive is gated by the exact branch and same-repository PR, and skips if the evidence directory already exists. It does not trigger a new run with `GITHUB_TOKEN`; a follow-up connector commit will cause exact-head PR CI to validate the final evidence-containing head.
6. `docs/evidence/wird-17-teacher-waiting-dark-2026-12-23.md`
   - Record the exact SHA, fixture classification, contrast results, screenshots, CI, deployment and limitations.
7. Update the controlling 29-item map only after the evidence exists. Keep #17 PARTIAL unless its acceptance requirement is actually met; do not promote based on local fixture alone.

## 4. Runtime styling decision

- First run the measurement against the existing styles. Do not change CSS pre-emptively.
- If all dark-state text meets ≥4.5:1, make no product runtime change.
- If a text surface fails, make one minimal correction using the existing semantic dark-theme tokens; do not restyle the page or create a new visual system.
- No changes to other roles, the Mushaf, meeting-link verification, navigation, forms, packages/prices, Supabase, RLS, migrations, environment variables, secrets, production data, or PR #200.

## 5. Validation and acceptance

- `npm run check` and `npm run build` pass.
- Four exact screenshots and matching JSON exist for AR/EN × 390/1440, all explicitly `local-preview-fixture`.
- The teacher waiting label is visible in both languages and dark theme; text contrast ≥4.5:1; no join URL; no raw error; no runtime error; no horizontal overflow.
- At 390px the persistent bottom navigation remains visible and does not overlap the waiting-state content.
- SHA-256 manifest matches every committed PNG/JSON; provenance records source SHA, route, role, theme, locale and fixture classification.
- Exact final PR head has all applicable CI checks green. `SKIPPED` is never counted as PASS.
- After merge, verify Cloudflare deployment SHA and public live homepage/login. This documentation/fixture-only work does not prove a production waiting-state record exists; keep #17 partial if that remains unverified.
- Nusuk remains `not_signed_off` until owner approval of a like-for-like 390px comparison.
- Keep the controlling map at **18 proven / 8 partial / 3 blocked** unless item-specific committed evidence justifies a change.


## 6. Safe read-only live QA gate for this PR (added before workflow change)

Inspection found that `.github/workflows/live-production-role-mushaf.yml` deliberately excludes this branch from its PR allowlist, so GitHub reports `live-production-qa: SKIPPED`. The full workflow mode is not acceptable for this item because it schedules/reuses a real production class/session and performs attendance/assessment/homework lifecycle checks.

To remove the skipped gate without violating the owner guardrails:

1. Add this exact branch to the workflow's PR allowlist and its existing explicit UI/UX-only batch allowlist.
2. That classifier must force `ui_ux_only=true` for this exact branch even if `LIVE_DEMO_ALLOW_PRODUCTION_WRITES` is enabled.
3. Run only the existing UI/UX-only path: authenticated role screenshots, read-only learning-route audit, Bottom Sheet and bottom-navigation geometry, public package visibility, and official Nusuk visual comparison.
4. Do not execute the full-mode live class/session lifecycle, lesson assessment writes, Mushaf live-session sync, admin financial edits, or cache-retry scope outside the owner's existing allowlist.
5. The workflow's explicit UI/UX-only acceptance predicate permits the documented out-of-scope items as owner-blocked/N/A; those are not relabeled as passes.
6. If any step or script in UI/UX-only mode attempts a mutating production request, stop and fail the run; do not weaken assertions or bypass the guard.

Acceptance remains: exact final PR head must have a successful TypeScript build, validation, GitGuardian, and successful read-only live-production QA. `SKIPPED` and `action_required` are not passes. The local WIRD-17 fixture remains preview-only and is not promoted to production acceptance. `productionWrites: 0` and `productionDeletes: 0` remain hard constraints.


## 7. Post-merge read-only mode guard (added before merge)

The workflow also has a `workflow_run` path that classifies merged PRs by querying their source branch names. Add this exact branch to that `merged_review_pr` allowlist as well as the PR-time allowlists. Otherwise a post-merge run could fall back to full production mode when `LIVE_DEMO_ALLOW_PRODUCTION_WRITES=true`, which would violate this PR's zero-write constraint. The merged-PR classifier must therefore keep `ui_ux_only=true` after merge, so post-deploy verification can check deployed SHA/bundle, public plans, authenticated read-only role/learning routes, Bottom Sheets, bottom-nav clearance and visual comparison only. Production class/session lifecycle, assessment, Mushaf sync, postponement and financial edits remain out of scope and must not run. If the post-merge run cannot be classified read-only, do not merge this PR.
