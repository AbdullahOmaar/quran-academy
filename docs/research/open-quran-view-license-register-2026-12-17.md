# Open Quran View — source, licence and attribution register

Audit date: 2026-12-17
Pinned upstream: [adelpro/open-quran-view](https://github.com/adelpro/open-quran-view/tree/f305d096b9d3cfb89529d6a37e93d8e28b2976d6)
Commit: `f305d096b9d3cfb89529d6a37e93d8e28b2976d6`
Package metadata: `open-quran-view@1.0.0-rc.5`

## Executive decision

**Do not vendor the full reader package or its data packs as one MIT-licensed dependency.** The upstream `LICENSE` explicitly limits MIT to software source code and excludes Quran text, page layout, tajweed annotations and fonts. Each data/font layer must retain its own terms.

The existing academy reader is retained. The safe no-text «قريبًا» state remains active until the selected corpus's text, page coordinates and font each pass the rights gate. The current lesson route passes no word data; this audit does not introduce Quran text, a font binary, or page-layout data.

## Itemised register

| Item | Upstream/version | Licence and conditions | Academy decision |
|---|---|---|---|
| open-quran-view source code | `adelpro/open-quran-view`, commit `f305d096b9d3cfb89529d6a37e93d8e28b2976d6`, `1.0.0-rc.5` | MIT; retain copyright and permission notice. The upstream LICENSE expressly excludes bundled text, layout, tajweed and fonts. | Code may be reused with MIT notice. No package-level licence inference. |
| Hafs Uthmani text | Tanzil Uthmani 1.0.2, copied by cpfair; [source file](https://github.com/cpfair/quran-tajweed/files/7281388/quran-uthmani.txt); SHA-256 `abe6447a5d29bb126383ba9120628060cf96dc9ef5b402a506fc251f6ed0b9a2`; 1,376,504 bytes | CC BY 3.0 plus Tanzil terms. Upstream notice says verbatim copying with attribution; text must not be modified. | **Not imported in this batch.** Can be considered for verbatim use only after recording the full Tanzil terms and required attribution in the release artifact. No normalization or spelling/diacritic edits. |
| Tajweed/ahkam ranges | [cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed), commit `6689c33bf3d903d1ef75bef62a83750e0a5a7737`; SHA-256 `151d616ad37a4cc21a80f20d5e1104c5b408375107ddd4d71247dea4c05ebf67`; 5,578,730 bytes | CC BY 4.0, as declared in upstream README; attribution required. Offsets are annotations over text, not permission to modify text. | **Not imported in this batch.** Use only with attribution, pinned commit/hash and verified text alignment. |
| Hafs 604-page page layout | King Fahd Complex `hafs-3.0.zip`; DOCX member SHA-256 `6e54d8811c82d586fadc1558fede6170954508ec2456db52fe545646d6515676`; archive SHA-256 `db6329e457b912e012160ec1eaa5cf15bd2116f47ea0f466a6c8951ea5f95c29` | Upstream project's third-party notice describes KFGQPC EULA as use and unmodified distribution; the pack's provenance narrows its use to layout coordinates only. Full EULA text was not present in the inspected repository files. | **BLOCKED-SOURCE-LICENSE.** Do not import the 604-page layout, printed text, headers or page-index mapping until the exact EULA is attached and its redistribution/hosting conditions are confirmed. |
| KFGQPC Hafs V30 font | King Fahd Complex; 301,356 bytes; SHA-256 `c9dd7e71a454565b13d89e5e6f2663a918acb0a20a23eea31eccb32a3aeec47a` | Restricted KFGQPC EULA: unmodified distribution only; no modification, subsetting, format conversion, WOFF2 generation or sale, as described by upstream notice. Full EULA not attached. | **BLOCKED-SOURCE-LICENSE.** Do not bundle or transform until full terms are supplied and reviewed. |
| Amiri font | Google Fonts OFL Amiri; SHA-256 `ab391c4147d054c48976e98322ad0eefe1427aa0e0502a12a4c75d80a70cfcd7`; 431,116 bytes | SIL Open Font License 1.1; OFL file shipped in upstream font pack. | Permissible fallback candidate with full OFL notice and reserved-name compliance. Not bundled in this batch. |
| Scheherazade New font | Google Fonts OFL Scheherazade New; SHA-256 `794bac8dc9e83d1d620bc471ea694f5f31d0965ce8006490a79dfc51a2d283b3`; 331,504 bytes | SIL OFL 1.1; OFL file shipped in upstream font pack. | Permissible fallback candidate with full OFL notice and reserved-name compliance. Not bundled in this batch. |
| Noto Naskh Arabic font | Google Fonts OFL Noto Naskh Arabic; SHA-256 `67b5a525a661b607971fbd3f96a81b89d3a768e74534fca84f18ac97e6fab72f`; 307,592 bytes | SIL OFL 1.1; OFL file shipped in upstream font pack. | Permissible fallback candidate with full OFL notice and reserved-name compliance. Not bundled in this batch. |
| Ayah marker font `AyatQuran2` | Origin listed as quranb1og.blogspot.com | Upstream font name table says all rights reserved; no licence file. | **Excluded — unverified/all rights reserved.** |
| Surah-name font v4 | Origin/licence not recorded | Unverified. | **Excluded.** |
| Surah-name font v2 | fonts.quran.ws | KFGQPC-restricted according to upstream notice. | **Excluded pending full terms.** |
| QUL surah header font | QUL, Naveed Ahmad and Muath Ahmed Ibn-Hassan | CC BY 4.0 according to upstream notice; attribution required. | Not required for first slice; if used, include attribution and validate glyph coverage. |
| Mushaf ornament SVGs | [quran-ws/quran-assets](https://github.com/quran-ws/quran-assets), commit `078b087f927d210bf3ad6e588e73d2e388358123` | Upstream notice says reuse/republication permitted except printing; scan-derived KFGQPC tracings. | Not required for first slice; excluded from printing/export until permitted scope is confirmed. |

## Exact source-level statements retained

1. Upstream `LICENSE`: MIT covers the source code and explicitly says it does not cover Quran text, page-layout data, tajweed annotations or bundled fonts.
2. Upstream `THIRD-PARTY-NOTICES.md`: status labels are declared/restricted/unverified; KFGQPC faces and layouts have their own restricted EULA; OFL fonts have their own OFL 1.1 notices.
3. Upstream `docs/data-sources.md` and `src/data/packs/text/hafs-tanzil-604/provenance.json`: identify the Hafs layout source, Tanzil text source and tajweed source with version/hash/license fields.
4. Upstream `src/data/packs/fonts/hafs-text/manifest.json`: lists the KFGQPC font and three OFL alternatives with file sizes, hashes and licence references.
5. Quran.ws licensing page [content/en/licensing.md](https://github.com/quran-ws/docs/blob/main/content/en/licensing.md) states third-party material retains its original terms; it does not relicense KFGQPC, Tanzil, cpfair or font assets.

## Required owner/legal input

- `BLOCKED-SOURCE-LICENSE`: attach the full applicable King Fahd Complex EULA for `hafs-3.0.zip`, the printed layout/DOCX and KFGQPC Hafs V30 TTF; confirm that use in a hosted commercial learning application and the intended unmodified distribution are permitted.
- `BLOCKED-SOURCE-LICENSE`: confirm the exact Tanzil terms/required attribution for redistribution of the copied text, beyond the CC BY 3.0 licence reference.
- `BLOCKED-OWNER`: confirm the academy's preferred display font. The KFGQPC default is restricted; Amiri, Scheherazade New and Noto Naskh Arabic are OFL alternatives.
- `BLOCKED-SOURCE-INGESTION`: no approved 604-page pack has been copied into this repository. Do not mark the corpus integrated or live.

## Current implementation boundary

The current app's `LiveMushafPanel` and private same-session teacher/student transport remain in place. The panel continues to reject absent/unverified corpus data and displays a designed «قريبًا» state. No Quran text, page map, tajweed annotations, restricted font, or unverified decorative font is introduced by this PR.
