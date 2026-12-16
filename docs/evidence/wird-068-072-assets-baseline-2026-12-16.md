# WIRD-069 asset baseline — 2026-12-16

Source: repository tree and current `index.html` at main `6722b1550df62c9cf9f9ddd4ae8d18dc378d8020`.

## Public image inventory

| Asset | Bytes | Decision |
|---|---:|---|
| `og-share-v5.svg` | 4,977 | Approved source artwork; keep |
| `og-image.jpg` | 434,961 | Legacy candidate; do not delete until references and external shares are checked |
| `og-image-v2.jpg` | 93,028 | Legacy candidate; do not delete until references and external shares are checked |
| `og-share.jpg` | 55,840 | Legacy candidate; do not delete until references and external shares are checked |
| `og-share-v2.jpg` | 121,153 | Legacy candidate; do not delete until references and external shares are checked |
| `og-share-v3.jpg` | 121,153 | Legacy candidate; do not delete until references and external shares are checked |
| `avatars/*.jpg` (9 files) | 21,070–24,986 each | In-use profile identity assets; retain until responsive variants are visually compared |

## Current share behavior

- `index.html` references only `/og-share-v5.jpg` for Open Graph and Twitter metadata.
- `scripts/prepare-og-image.mjs` derives the 1200×630 JPEG from the approved `og-share-v5.svg` at build time.
- `scripts/verify-og-image.mjs` enforces the 1200×630 dimensions and a size below 250 KB.
- No old OG asset is deleted without a complete reference and external-cache audit.

## Fonts

- Current critical HTML loads Alexandria, Amiri, and Noto Naskh Arabic from Google Fonts with `display=swap`.
- No licensed self-hosted WOFF/WOFF2/TTF/OTF font files exist in the repository.
- **BLOCKED-OWNER:** approve font license/source and whether visual fallback to system Arabic fonts is acceptable. No unknown font binaries are copied into the repository.
- Google Fonts now requests `display=optional`, preventing invisible text and avoiding late font swaps. Fonts remain third-party rather than self-hosted; **BLOCKED-OWNER** remains for approving a licensed local font source.

## Before/after status

- Before: 9 profile JPEGs, 5 legacy OG JPEGs, approved OG SVG plus generated JPEG, 3 third-party font families requested from Google Fonts.
- After: all 9 profile avatars are generated as 320px-max WebP at quality 82 during build, and the app now requests the WebP variants. Original JPEG URLs remain as compatibility fallbacks; no profile crop or approved share identity changes. The build emits a byte-by-byte optimization report. The manifest/icon/offline shell is added.
- Actual deployed network request counts and Lighthouse scores remain to be measured by the 390px/desktop workflow; do not infer them from the source tree.