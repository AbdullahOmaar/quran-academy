# Wird mascot integration

The approved artwork remains the single source of truth:
- `wird-mascot-approved.webp` — source image, 1408 × 1760 px; Git blob SHA `4a376955177da3f31b26e9e6801a1a56879cd10c`.
- `wird-mascot-poses-1.webp` — sleeping empty state and thinking/loading pose.
- `wird-mascot-poses-2.webp` — teacher guidance, error and achievement poses.

## Independent motion layers

The original artwork is a flattened raster image; no independent source exports for arm, scarf, eyes, pencil or pages were supplied. The home-hero component therefore derives each transparent part from the exact approved image pixels at runtime using SVG `clipPath` and `mask` definitions. It does not redraw, recolor, regenerate, or substitute any character geometry.

- The base image mask hides the regions that are independently animated.
- Separate masked copies expose the Quran cover, waving arm, pencil arm, scarf tail, scarf front, eyes and page edge.
- CSS transform origins are set per SVG layer so each part moves around its natural join; the body stays still.
- The cut-outs overlap the hidden base by a few pixels to prevent seams at the joints.
- The source's warm background is clipped to the character silhouette; the copies use multiply blending so no opaque rectangle or card is introduced over the existing hero.
- `prefers-reduced-motion: reduce` disables all decorative movement; the static assembled source remains visible.

The internal role hero, loading, empty, error and achievement variants continue to use the existing pose sheets. The public home addition is a transparent overlay inside the existing hero art column; it does not replace the art frame, copy, background, CTA, services, plans or login composition.
