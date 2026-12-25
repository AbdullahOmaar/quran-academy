# Wird mascot integration

The authenticated application uses the owner-approved character artwork as its single source of truth:
- `wird-mascot-approved.webp` — approved source image, 1408 × 1760 px; Git blob SHA `4a376955177da3f31b26e9e6801a1a56879cd10c`.
- Existing pose sheets remain available for the static error fallback and historical integrations.

## Internal independent motion layers

The supplied artwork is flattened. The internal SVG component derives transparent masks/cut-outs from the approved source pixels for the body, Quran cover, pages, waving arm, pencil arm, scarf tail/front and eyes. It does not introduce substitute artwork or alter the source image. Unique per-instance mask/clipPath IDs prevent collisions.

The body remains stationary while the seven separate parts use independent keyframes. The eye mask isolates only the eyes; the silhouette preserves the complete feet. The component is used only in authenticated student, teacher and admin role heroes and the internal loading/empty/achievement states. The error state keeps its approved static pose.

All movement is disabled under `prefers-reduced-motion: reduce`. The mascot is decorative inside the role hero and its wrapper supplies the localized accessible label.

## Scope guard

The public landing page is intentionally unchanged. No public home/landing component, hero, background, artwork, layout, copy, CTA or public analytics behavior is part of this integration. Do not mount the internal mascot component in public routes.

## Evidence

WIRD-28 candidate and post-deploy matrices cover authenticated internal role heroes plus loading/empty/error states at 390px and 1440px. The matrix verifies eight source layers, seven independently animated layers, visible cover motion and eye blink, localized labels, asset loading, and reduced-motion behavior. Production verification is read-only and records zero production writes/deletes.
