# Owner batch: internal Wird mascot independent motion

Date: 2026-12-26 update to owner decision effective 2026-12-25 22:55 EET
Base: `9d7fbaba2e0dc4229ccfa2a3aedf0baa2cbc836a` (PR #383 merge)
Branch: `feat/wird-mascot-home-layered-motion-2026-12-25`
PR: #384 — internal authenticated application only.

## Controlling owner decision

At 2026-12-25 22:55 EET, the owner stated: «متغيرش حاجه في اللاندنج بيج سيب التصميم حلو».
This supersedes the earlier instruction in this work batch that had included a public home-hero mascot overlay. No later owner authorization to touch the public landing page is present in the available record.

Therefore PR #384 must not change the public home/landing page in any way. `apps/web/src/App.tsx` has been restored byte-for-byte from `main` at the time of the correction. The public home visual test/workflow step has been removed. The internal mascot component no longer exposes a public-home variant or public positioning styles.

## Inspection and implementation

- Existing authenticated student, teacher and admin role heroes use `WirdRoleHero` and `WirdMascot`; loading and empty states already use the same wrapper.
- Approved artwork: `apps/web/src/assets/mascot/wird-mascot-approved.webp`, 1408 × 1760 px, Git blob `4a376955177da3f31b26e9e6801a1a56879cd10c`.
- The approved source is flattened. The internal SVG derives transparent source-pixel masks/cut-outs for body, Quran cover, pages, waving arm, pencil arm, scarf tail/front and eyes; no substitute artwork is introduced.
- Body stays still while seven distinct parts animate independently. Unique SVG IDs prevent collisions; the eye mask isolates the eyes and the silhouette preserves the full feet.
- Internal student/teacher/admin role heroes and loading/empty/achievement states use the layered component. The approved static error pose remains unchanged.
- No square/card/backing box is introduced. The SVG stays transparent and is positioned by the existing internal mascot wrapper.
- `prefers-reduced-motion: reduce` disables every animated layer.
- Accessible labels follow Arabic/English locale.

## Scope and files

- Public landing page: no changes; no mascot, layout, background, artwork, copy, CTA, or public analytics changes. `apps/web/src/App.tsx` is restored from `main`.
- Internal implementation: `WirdMascot.tsx`, `WirdMascotLayered.tsx`, `WirdMascotLayered.css`, `WirdMascot.css`.
- Internal state evidence: `wird-28-live-mascot-state-matrix.mjs`, `wird-28-mascot-state-matrix-390.mjs`, `wird-14-28-natural-live-state-audit.mjs`.
- Contracts: internal-only scope, exact eight-layer/seven-motion proof, reduced-motion and 390/1440 capture coverage.
- Workflow: candidate preview and post-deploy live verification capture authenticated internal role heroes and loading/empty/error states only. No public landing capture is scheduled.

## Acceptance gates

1. The public landing page source remains byte-for-byte equal to the base `main` version for `apps/web/src/App.tsx`; no landing-only component, CSS, test or workflow remains.
2. Student, teacher and admin authenticated role heroes use the layered mascot; internal loading and empty states use the same source; error stays static.
3. Exactly eight source layers are present, seven independently animated; cover motion and visible eye blink are proven; body remains still.
4. `prefers-reduced-motion` disables every animated part.
5. Candidate and exact deployed-release evidence cover 12 internal role heroes plus 36 loading/empty/error combinations across 390px and 1440px (48 captures total), with no overlap/clipping/layout shift.
6. Production verification is strictly read-only: zero writes and zero deletes.
7. All required checks must be SUCCESS on one exact final head: validate, build ×2, GitGuardian and live-production QA. SKIPPED is not PASS.
8. Only after exact-head green checks and review may PR #384 merge. Then verify Cloudflare Pages deployed the merge SHA, live readiness/bundle, home/login HTTP 200 (without changing the landing page), and internal 390/1440 evidence. Delete the branch only after merge and deployment verification.
9. PR #200 remains untouched. No production data cleanup, migrations, secrets, manual deployment or unrelated work.
