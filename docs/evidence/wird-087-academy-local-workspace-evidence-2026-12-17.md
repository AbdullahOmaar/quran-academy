# WIRD-087 — academy-local workspace dates evidence

Base commit: `8f3d60886ab243193bc7643ad51e041dfb6798c9`
Branch: `fix/wird-087-academy-local-workspace-dates`
PR: [#218](https://github.com/AbdullahOmaar/quran-academy/pull/218)

## Baseline: #217 WIRD-086 production verification

- Merge commit: `8f3d60886ab243193bc7643ad51e041dfb6798c9`.
- Cloudflare Pages deployment: `4324061f-c40d-4fc6-86ac-02b9a17b1a1e`, production `deploy=success`.
- Live URL: https://wirdacademy.pages.dev
- Live bundle parity: PASS; exact deployed bundle `/assets/index-DdmAgx3w.js`, HTTP 200, matched the build from the merge SHA.
- Live 390px public-home proof: PASS; Arabic page at 390 CSS px, document and body scroll width 390, RTL. English/desktop public homepage: PASS at 1440px, HTTP 200, LTR and no horizontal overflow.
- Admin Bottom Sheet 390px geometry proof: PASS as a demo-fixture visual check only; overlay, form, bottom-nav and internal-scroll geometry were captured against the exact deployed bundle. It is explicitly not authenticated production admin proof.
- Automated run: [live verification run 49972901414](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49972901414).
- Artifacts: [live-home-390](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49972901414/artifacts/17078894524), [live-filled-demo-390](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49972901414/artifacts/17078448846), [live-bundle-parity](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49972901414/artifacts/17079187945), [desktop English homepage](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49972901414/artifacts/17078708302).
- Authenticated 390px role matrix for student, teacher, and admin: **NOT RUN / BLOCKED-OWNER**. The workflow explicitly skipped it because all six owner-managed `LIVE_DEMO_*` secrets were absent. The desktop authenticated role matrix was also skipped. No role-specific production pass is claimed.

## WIRD-087 scope

- Persistent role shell topbar date uses the academy timezone.
- Notification timestamps use the academy timezone.
- Student/teacher/admin profile post dates use the academy timezone.
- Admin attendance timestamps use the academy timezone.
- Teacher "today" sessions are keyed to the academy-local date; invalid/missing timezone is caught and shown as a status instead of a raw error or device-local fallback.
- The shared academy-today helper no longer falls back to the browser date. Calendar views can show stored date-only sessions but cannot claim the current day without a valid academy timezone.
- Student Wird journal dates and teacher recitation dates are written as academy-local ISO dates; date-writing controls are disabled when the academy timezone is unavailable.
- Admin class scheduling is disabled with a clear status if the academy-local date cannot be resolved.
- Admin operations "today" panel no longer silently falls back to the browser timezone; it shows an explicit configuration status.
- Date-only schedule labels are formatted as UTC calendar dates so browser timezone cannot shift the calendar day.

## WIRD-087 validation status

- Exact-head CI exposed and corrected stale source contracts for the topbar weekday option and teacher academy-local "today" filtering.
- The 390px visual regression initially exposed persisted language leaking between role runs; the test now resets language before each role and checks the 1440px English admin state.
- Re-run on the latest PR head is pending; no green status, merge, or deployment is claimed until that exact head completes all required checks.
- WIRD-087's own 390px all-role checks use local demo fixtures only. They do not replace authenticated production role checks.

## Proof boundaries and owner blocks

Authenticated production role routes remain BLOCKED-OWNER until the six LIVE_DEMO_* credentials are supplied. `OS207_WORKER_SECRET`, Worker proof (G1/#36/#52), Quran Hafs source/license, dynamic pricing/package activation, WIRD-048/050/051, WIRD-061, WIRD-062, and WIRD-071 remain untouched and blocked pending owner evidence. PR #200 remains untouched. No Supabase hosted data/schema changes were made. Automatic Cloudflare Pages deployment remains enabled.
