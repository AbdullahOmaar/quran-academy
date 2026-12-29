# Wird lesson experience — Phase 1 interaction contract

Status: pre-demo preparation only. This document does not change production behavior, demo accounts, prices, session records, meeting URLs, or authentication.

## Product rules

- Quran-first workflow: the learner sees their next lesson, assigned preparation, and what to do next; the teacher sees their own upcoming lessons and the actions needed to conduct and close a lesson.
- Parent/guardian role is removed from the product navigation and role matrix for this phase. Do not create a guardian dashboard or guardian-only route.
- Reuse the existing application shell, session records, role routing, and design tokens. Do not rebuild the product or introduce a parallel session model.
- Keep current live demo routes and seeded demo data unchanged until after the customer presentation.

## Lesson card and detail

The lesson card is a compact summary: title, teacher, date/time, duration, mode, circle, and state. The detail page owns the full workflow; do not expand a crowded dashboard card into a dense form.

### Meeting link visibility

- Before the reveal window: show a muted/blurred link placeholder with a clear lock/clock affordance and a countdown to the configured reveal time. The countdown is informational; it must not expose the underlying URL in the DOM, accessibility tree, clipboard, or network response.
- Reveal time: default product proposal is 15 minutes before scheduled start, aligned with the current join-window rule. Confirm this against the actual server-side session policy before wiring it.
- After reveal but before start: show provider and a clear “available soon” state; enable join only when the server-authoritative join window is open.
- During the active session: show the primary join action, plus session state and teacher/learner-specific actions.
- Completed/cancelled: never show an actionable meeting URL. Show the final state and post-session actions instead.
- Invalid/missing/mock URL: never render a live join CTA. Show a non-actionable “meeting link will be activated” explanation. Mock links remain mock.

## During and after lesson

- Teacher during lesson: session overview, attendance, learner list, recitation/assessment entry, notes, and a clear finish-session action. Keep destructive or irreversible actions behind explicit confirmation.
- Learner during lesson: lesson details, join action when valid, and preparation/assigned material. No teacher controls.
- After lesson: teacher reviews attendance and records the official memorization/recitation assessment; learner sees approved feedback and next assignment. Learner-submitted progress remains pending until teacher approval; the teacher's record remains the official record.
- No parent/guardian route, notifications, or read-only portal in this phase.

## Navigation and visual hierarchy

- Keep the existing app shell. The top app bar contains avatar/profile, notifications with unread count, and language switch (Arabic/English). Preserve RTL/LTR behavior and keyboard access.
- Reuse the current visual language and components; use the Nusuk application as the interaction-quality reference, not as a source to copy blindly.
- Bottom sheets are for short, focused actions and compact forms (e.g. quick attendance or a small confirmation). A crowded multi-field workflow, long list, or multi-step task gets a dedicated page.
- Remove filters that are visibly inactive/non-functional. Do not show a filter affordance unless it changes the displayed dataset.
- Keep the main lesson CTA visually dominant; secondary actions should not compete with it.

## First safe implementation slice after demo

1. App shell: consolidate avatar/profile, notifications, and language control into the existing top bar; verify Arabic RTL and English LTR at mobile and desktop breakpoints.
2. Lesson list: simplify each card to the summary fields above; move dense details to the dedicated lesson page.
3. Meeting-link state component: implement the explicit hidden / revealed-soon / joinable / active / completed / invalid states, with no URL leakage before reveal and server-authoritative eligibility.
4. Teacher lesson flow: attendance → recitation assessment → notes → finish; learner view stays read-only except learner-submitted progress.
5. Form surfaces: convert only short actions to bottom sheets; move crowded forms to dedicated pages.
6. Remove inactive filters and guardian navigation/role affordances after confirming no existing customer data or authorization path depends on them.

## Acceptance and regression gates

- Public demo homepage, existing seeded sessions, demo identities, and the 15-minute presentation path remain unchanged by this prep PR.
- Role matrix: student, teacher, admin only; no parent/guardian route.
- Meeting URL is absent from pre-reveal DOM/accessibility/clipboard and not actionable for mock/invalid URLs.
- Join eligibility is server-authoritative; client countdown is presentation only.
- RTL Arabic and LTR English pass at 390px and 1440px.
- Bottom sheet supports focus trap, Escape/backdrop close, focus restoration, and screen-reader labels.
- Dedicated pages preserve navigation/back behavior and do not overflow on mobile.
- Every visible filter demonstrably changes results; otherwise it is removed.
- No changes to prices, demo account credentials, live session rows, or production auth before owner approval.


## Evidence note — WIRD-14 focused learning-route audit (2026-12-29)

- PR #492 adds a read-only evidence follow-through for the existing `/<role>/learning` routes. The candidate-preview audit covers student/teacher/admin at 390×844 and 1440×1000, existing reversible section disclosures, mobile end-scroll clearance above the persistent bottom navigation, and desktop geometry.
- The initial candidate run is archived in [PR #492 live-production-qa artifact 18159497299](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52557069292/artifacts/18159497299). All six captures were explicitly `demo_ui_only_BLOCKED_OWNER` / `candidate-preview-ui-only`; no authenticated role credentials or production mutations were used.
- This is a QA evidence improvement, not a product feature completion or authenticated production proof. WIRD-14 remains PARTIAL until a natural backend error is observed in an owner-approved authenticated environment. Do not use injected failures or local fixtures as natural backend evidence.
- Preserve the Quran-first flow, existing shell and role model, Nusuk as the interaction-quality reference, compact forms as Bottom Sheets beneath the persistent pressable bottom bar, crowded workflows as pages, and owner-managed dynamic prices. No landing, price, account, session, or runtime behavior was changed.
