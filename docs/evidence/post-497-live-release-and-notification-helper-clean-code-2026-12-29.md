# Post-#497 release and student lesson-preparation resilience — evidence

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `c2b0210dca11f2db92cd548d108d039306e72df1`
Branch: `chore/notification-badge-formatting-post497-2026-12-29`
PR: #498 (Draft; do not merge before Boss verdict)
Plan: [post-#497 live release and student lesson-prep resilient loading](../plans/2026-12-29-post497-live-release-and-notification-helper-clean-code-plan.md)

## 1. Post-#497 live release — verified

GitHub `refs/heads/main` was `c2b0210dca11f2db92cd548d108d039306e72df1`, the exact squash-merge commit for #497.

- Cloudflare deploy-request workflow [52584488392](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52584488392): SUCCESS.
- Exact-SHA public read-only live readiness [52584575376](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52584575376): SUCCESS.
- `version.json`: version `2.0.0`, SHA exactly `c2b0210dca11f2db92cd548d108d039306e72df1`.
- Live bundle `/assets/index-DtQTjSR4.js`: HTTP 200. Path and byte parity PASS.
- Local and live bundle SHA-256: `961445bca755430bdaf82f7227e11516cd1da253abbd86ff535bf2a205918eba`.
- Public Arabic Home/Login observed at 390px and 1440px; English desktop Home at 1440px.
- Admin-managed packages observed at both 390px and 1440px: 8 classes / 40 USD, 12 / 55 USD, 16 / 70 USD. Price freshness repeated at 375px and 390px; live source confirmed, stale local-storage seeds rejected.
- No raw backend, strict console, or runtime errors. No public mascot.
- Quick-access role buttons were observed but not clicked.

### Read-only boundary

Production authentication: none. Quick-access clicks: 0. Production writes/deletes: 0. Supabase mutations: none. Demo sessions created: 0. No cleanup, upload, account, session, request, or meeting-link operation.

The exact-SHA live workflow is the evidence source for live route observations; this environment did not have independent outbound DNS/browser access. Deploy request, build, live route proof, and bundle parity are separate claims.

Artifacts from live workflow `52584575376`:
- `live-public-readiness-390-1440`: 18172531436, SHA-256 `e2439ab99671f01e1e50c902104d923e8353d068f365937ef59c3e011279b1cb`.
- `live-bundle-parity`: 18171148960, SHA-256 `d589b77db6f9a7fd7db52fd03c00a8c75d63506d64b5831239bf5d4d5e0c1c8c`.
- `live-public-price-freshness-390-1440`: 18172082172, SHA-256 `355f1188340f184dff8c106046e850fa92bc480950d4e698826fb0125ad7260e`.
- `live-home-390`: 18170349210, SHA-256 `9aeeee106d35620e1055185e6c7717b4b98c8425318ee58df3ffac536ed607c0`.
- `live-home-desktop-english`: 18171183950, SHA-256 `4755a85729b3d9bcb3cb5ed48de82aadcc61d8ee50b66558cd392d927e57d03c`.

## 2. Product fix — independent student lesson-preparation loading

### Inspected issue

`apps/web/src/StudentLessonPrepCard.tsx` previously awaited one `Promise.allSettled` containing three requests (homework, assessments, assessment errors) before updating either section. A slow homework request could therefore hold back review-focus data, and a slow assessment/error request could hold back homework, despite the sections having independent readiness states.

The existing readiness contract described independent loading but did not enforce it; it only asserted the shared allSettled pattern.

### Change

- Homework now has its own async load/try/catch and updates its own ready/unavailable state as soon as its request settles.
- Review focus has a separate async load/try/catch; only its two dependent sources (assessments + assessment errors) are paired with Promise.all.
- Both flows are launched independently without awaiting one another.
- Both preserve the existing `active` cleanup guard, studentId scoping, existing data derivation, unavailable copy, and independent retry buttons.
- No auth, data loader, query, database, UI layout, landing, pricing, Bottom Sheet, or Nusuk-reference change.

### Regression contract

`apps/web/scripts/student-lesson-readiness-contract.test.mjs` now checks:
- Homework loader contains only the homework request.
- Focus loader contains only the paired assessment/error requests.
- Both are invoked independently.
- Each loader independently sets ready/unavailable and ignores results after cleanup.
- The previous coupled `Promise.allSettled` is absent.
- Student scoping, retries, and existing display contracts remain covered.

This is a source-contract regression test, not a live authenticated student-account test. No production student identity was used or needed.

## 3. Secondary clean-code change

`apps/web/src/lib/notification-badge.ts` was formatted only. Its complete contents compare equal after whitespace removal to the base source. The existing `wird-098-102-notification-account-safety.test.mjs` remains unchanged. This secondary change has no behavior claim.

## 4. Evidence map and product boundaries

Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**. No PARTIAL item was promoted and no eligibility audit was repeated. Nusuk remains `not_signed_off`; no sign-off is implied. Deferred #200 is untouched.

Landing page is untouched. Admin-managed package prices are untouched. Nusuk remains the ready-made UI/UX reference, not a from-scratch redesign. Existing forms remain Bottom Sheets that sit above the bottom navigation with internal scrolling; crowded flows remain dedicated pages.

## 5. Exact-head CI and Boss verdict — pending

- The main build workflow `52584488267` and live readiness workflow `52584575376` are not substitutes for PR-head CI.
- The first PR #498 check attempt failed at the whitespace-sensitive `npm run check` source contract for the formatting-only helper. The mismatch was corrected on the same branch without changing tests or weakening assertions.
- After the student readiness change, all required PR checks must be polled to terminal results on one immutable exact head: both build jobs, both validate jobs, live-production-qa, preview eligibility, and GitGuardian. SKIPPED is not PASS.
- Append exact PR head SHA, run/check conclusions, relevant logs/artifacts, and any Boss verdict record here after they are available.
- Keep PR #498 Draft. Do not self-merge, mark Ready, or merge. Publish the exact-head evidence bundle and explicitly request Boss's verdict, then stop at that verdict.
