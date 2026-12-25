# WIRD-14 / WIRD-28 Learning Route State Closeout Plan — 2026-12-25

## Goal
Close the evidenced learning-route presentation gap without manufacturing production states: the authenticated natural audit found loading and empty content on all roles, but `LearningModulesPage` renders loading, empty and error feedback as plain text. Reuse the approved Wird mascot/empty components so those real states have consistent, accessible presentation, then capture the route itself under natural network delay.

## Evidence and diagnosis
- PR #381 natural audit artifact `17868145249`: authenticated student/teacher/admin × 390/1440; natural loading and empty observed; no natural backend error; zero writes/deletes, blocked mutations, request failures, runtime errors or raw backend leaks.
- Source read: `apps/web/src/LearningModulesPage.tsx` renders loading as a plain `role=status` paragraph, error as a plain `.form-error`, and five empty branches as plain paragraphs. Shared `WirdEmpty` renders the approved empty mascot; `WirdMascot` already supplies loading/error variants.
- Keep WIRD-14 and WIRD-28 PARTIAL until the natural production audit proves the route-specific loading and empty presentations and a genuine backend error occurs naturally. No injected failures or fake response bodies.

## Scope / files
1. `apps/web/src/LearningModulesPage.tsx`: reuse `WirdEmpty` for five natural empty branches; add `WirdMascot` loading/error presentations while retaining safe copy, retry, forms and save handlers.
2. `apps/web/src/WirdMascot.css`: compact responsive loading/error layout using existing tokens and approved poses.
3. `apps/web/scripts/wird-14-28-natural-live-state-audit.mjs`: observe `/[role]/learning` route's own loading transition under real browser network throttling, capture settled state, record route-specific mascots/messages, preserve exact SHA/bundle pinning and mutation blocking.
4. Add contract tests for the new state presentation and route audit; register them in `npm run check`.
5. Update evidence ledger and 29-item map only from the new exact deployment proof.

## Constraints
- One branch / one PR; base exact merged main `0f2a4d9ebcffd1872ad575f6f7381ffe99f933c5`.
- Nusuk remains the reference; reuse existing approved mascot and `WirdEmpty`, no new visual language or landing-page edits.
- Bottom Sheet forms remain below persistent bottom bar with internal scrolling; crowded flows remain dedicated pages.
- No production writes/deletes, migrations, sessions, price changes, user changes or cleanup. Read-only authenticated natural observations only.
- No response interception, route fulfillment, fixture injection or synthetic error states in production audit.
- No changes to PR #200. WIRD-17 / WIRD-18 / P-3A-12 remain owner-blocked.

## Validation / acceptance
- Focused component/audit contract tests; full Node contract suite; Node syntax; workflow YAML and embedded shell syntax; `git diff --check`; full validate/build ×2/GitGuardian/live-production-qa on exact PR head.
- Live audit pins exact production SHA and bundle; covers student/teacher/admin at 390×844 and 1440×1000; captures dashboard and learning route states separately; archives PNG/JSON/SHA-256; fails on runtime errors, raw backend leaks or any attempted production mutation.
- Natural error absent => record `not_observed`; do not promote #14/#28 on that basis.
- Merge only after every required check is SUCCESS on one exact head; verify Cloudflare production SHA, home/login, dynamic 40/55/70 USD plans, quick access, Bottom Sheets and post-deploy read-only screenshots.
