# WIRD-087 — academy-local workspace dates evidence

Base commit: `8f3d60886ab243193bc7643ad51e041dfb6798c9`
Branch: `fix/wird-087-academy-local-workspace-dates`
PR: [#218](https://github.com/AbdullahOmaar/quran-academy/pull/218)
Merge commit: `33515a6d6a79903ec9fbdf3078d1a46bddde64ad`

## WIRD-087 release outcome

- PR #218 merged to `main` as `33515a6d6a79903ec9fbdf3078d1a46bddde64ad`.
- Exact-head PR checks passed on `1283f0910bfec977d89d41040a253c5f4eadf979`: TypeScript build/check, Validate and GitGuardian; the responsive, accessibility, calendar metadata and 390px/1440px browser checks completed without failures.
- Automatic Cloudflare Pages deployment: `d9840b17-26bb-47be-bdaf-52c61a775a29`, production deploy stage `success`, triggered by the merge SHA above.
- Live URL: https://wirdacademy.pages.dev
- Exact live bundle: `/assets/index-3TchoOX2.js`; post-deploy workflow [49977574446](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49977574446) returned HTTP 200 and matched that bundle.
- Live 390px Arabic/English homepage proof: PASS. Arabic is RTL, English is LTR, and document/body widths remain 390px with no horizontal overflow. The home exposes four service cards, five FAQ items and the inquiry form. The plans section is present and uses the designed no-active-plan fallback (zero fabricated price cards).
- Login at 390px and the three demo role shortcuts are visible/navigable. Desktop English public homepage passed at 1440px.
- Bottom Sheet geometry against the exact deployed bundle passed as a deterministic demo-fixture visual check: sheet stays above the persistent bottom navigation, internal scrolling is exercised, and the navigation receives pointer hits. This is not authenticated production admin proof.
- Authenticated student/teacher/admin production role checks remain **BLOCKED-OWNER** because the six owner-managed `LIVE_DEMO_*` secrets are absent. No fixture evidence is labelled as an authenticated production session.

## WIRD-087 scope

- Persistent role-shell topbar date uses the academy timezone.
- Notification timestamps use the academy timezone.
- Student/teacher/admin profile post dates use the academy timezone.
- Admin attendance timestamps use the academy timezone.
- Teacher "today" sessions are keyed to the academy-local date; invalid/missing timezone is shown as a safe status instead of a raw error or device-local fallback.
- The shared academy-today helper no longer falls back to the browser date. Calendar views can show stored date-only sessions but cannot claim the current day without a valid academy timezone.
- Student Wird journal dates and teacher recitation dates are written as academy-local ISO dates; date-writing controls are disabled when the academy timezone is unavailable.
- Admin class scheduling is disabled with a clear status if the academy-local date cannot be resolved.
- Admin operations "today" panel no longer silently falls back to the browser timezone; it shows an explicit configuration status.
- Date-only schedule labels are formatted as UTC calendar dates so browser timezone cannot shift the calendar day.

## WIRD-087 validation

- Exact-head CI initially exposed stale source contracts for the topbar weekday option and teacher academy-local "today" filtering; both were corrected on the same PR branch before merge.
- The 390px visual regression exposed persisted language leaking between role runs; the test now resets language before each role and checks the 1440px English admin state.
- Local demo fixtures cover student/teacher/admin role shells at 390px and the responsive role matrix at 1440px. They do not prove authenticated production data or account access.
- The post-merge live public-home and deployed Bottom Sheet checks are recorded above; authenticated production role routes remain blocked separately.

## Proof boundaries and BLOCKED-OWNER register

- Six `LIVE_DEMO_*` secrets: authenticated production student, teacher and admin routes.
- `OS207_WORKER_SECRET`: live Worker invocation/retry/lease and device-sync proof.
- G1, #36 and #52: do not close without real Worker evidence, two-device synchronization and retry proof.
- Quran Hafs source/version/riwayah/license and text activation.
- WIRD-048/050/051 owner decisions.
- WIRD-061 payment gateway and financial policy.
- WIRD-062 certificate legal wording, signer and signature.
- WIRD-071 monitoring provider, endpoint, retention and cost.
- Admin-managed dynamic prices/packages: activation remains owner-controlled; no values were changed or hardcoded.
- Canonical OS P-3A-12 record URL remains unconfirmed; do not substitute an unrelated project.
- PR #200 remains untouched.
- No Supabase hosted data/schema changes were made. Automatic Cloudflare Pages deployment remains enabled.
