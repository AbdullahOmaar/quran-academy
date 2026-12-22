# Wird mascot integration

The runtime uses the owner-approved character image and two pose sheets copied byte-for-byte from `assets/wird-mascot-2026-12-22`.

- `wird-mascot-approved.webp`: student welcome hero.
- `wird-mascot-poses-1.webp`: sleeping empty state and thinking/loading pose.
- `wird-mascot-poses-2.webp`: teacher guidance, error and achievement poses.

The artwork files are flattened raster images. No separate arm, scarf, eye or pencil layers were supplied. Loading therefore uses a restrained whole-image float/tilt with a pose-sheet frame, not independent limb animation. `prefers-reduced-motion: reduce` disables the movement. The full reference sheet remains in the source asset branch and is intentionally excluded from the production bundle.
