# Wird Academy — Internal UI/UX review batch
Date: 2026-12-22
Repository: `AbdullahOmaar/quran-academy`
Base SHA: `7eaf03ba0c43e6365e9b07f50a4ff91fe3788d1c`
Branch: `review/nusuk-uiux-internal-2026-12-22`
Scope authority: Boss clarification + explicit owner authorization in the 2026-12-22 conversation. The 18:57 hold applies to new feature development, not internal UI/UX review and correction. Final owner approval is required only to sign off Nusuk parity.

## Goal
Review the authenticated student, teacher, and admin shell against the available Nusuk-derived requirements and fix only reproducible UI/UX defects. Keep one branch and one writer. Do not touch PR #200.

## Guardrails
- Preserve the existing public landing/login, role routes, auth/session flows, data, pricing, and package catalogue.
- No database/migration/RLS/secret/deployment-setting changes.
- No live lesson creation, postponement mutation, financial mutation, or production customer data changes.
- Keep the profile-photo avatar as the sole drawer entry; the drawer identity is the profile entry.
- Top bar order: profile photo, outline notification bell with gold unread dot, translate icon; no date/time chrome.
- Bottom Sheets rise from the bottom, scroll internally, remain at least 2px above the persistent bottom navigation, and do not hide it. Crowded forms may use the existing page presentation.
- Chat composer stays fixed above the persistent bottom navigation; only message history scrolls.
- No Nusuk parity claim or final signature without official reference captures at 390px and 1440px, visual side-by-side review, and owner approval.

## Baseline inspection (before application changes)
1. `App.tsx` has one shared `AppShell` for authenticated routes; the app bar contains profile avatar, notification bell, and translate control in that order.
2. The drawer is toggled by the top avatar; drawer profile identity links to the current role's profile. No date/time markup appears in the app-bar chrome.
3. The shared Bottom Sheet implementation is centralized in `bottom-sheet-standard.css` and `main.tsx`; mobile sheets are bounded above the nav, and the page presentation is the only case that hides the nav.
4. Student/teacher chat uses the shared `Chat` component and a fixed composer; the message list scrolls. Existing live role matrix measures composer/nav clearance.
5. The existing #330 evidence contains teacher chat and admin plan editor screenshots at 390px and 1440px. Latest captured examples show the composer above the nav and the plan editor sheet preserving the nav.
6. The official current Nusuk app reference captures are not present in the available evidence. Existing Nusuk matrix has zero actual comparisons; therefore parity remains unsigned.

## Evidence-led implementation
- No runtime UI defect in the requested app-bar/drawer, Bottom Sheet/nav, or chat-composer invariants was reproducible from current source and #330 screenshots.
- Add a focused regression contract that locks those invariants and include it in the existing complete `npm run check`. This is preventive review hardening, not a claim that the UI was visually compared with official Nusuk.
- If the live exact-head matrix exposes a concrete geometry or runtime defect, correct its root cause on this same branch, then rerun all affected checks on the new SHA. Do not weaken assertions.

## Files
- `apps/web/scripts/nusuk-internal-shell-contract.test.mjs` — new source-level regression contract.
- `apps/web/package.json` — add the new contract to `check`.
- `.github/workflows/live-production-role-mushaf.yml` — explicitly classify this branch as UI/UX-only so its production QA runs the read-only role/sheet/theme matrices and does not enter live lesson/session mutation flows.
- This plan and final evidence report under `docs/implementation-plans/` and `docs/evidence/`.
No runtime component or CSS file is changed unless exact-head evidence demonstrates a defect.

## Validation and acceptance
1. Run the new contract, existing UI/UX contracts, full `npm run check`, and `npm run build`.
2. Run PR CI and live-production QA against the exact final PR head. Any skipped/failed check is reported explicitly and is not treated as passed.
3. After green exact-head checks, merge this PR only; never touch #200.
4. Verify the production deployment separately, then capture 390px and 1440px role/chat/sheet evidence where the live environment permits. Record source SHA and bundle.
5. Report CI, build, deployment, and live browser evidence as separate claims.

## Known blockers
- Official current Nusuk 390px and 1440px reference captures, for genuine side-by-side parity comparison.
- Authenticated demo session IDs `LIVE_DEMO_MUSHAF_SESSION_ID` and `LIVE_DEMO_POSTPONEMENT_SESSION_ID` remain owner-controlled blockers for their respective unrelated live flows; they do not block this UI review.

## Acceptance status
- Internal structural invariants: inspected in source.
- Existing screenshot evidence: inspected at 390px.
- New contract and CI: pending.
- Official Nusuk parity: NOT SIGNED / NOT PROVEN.
