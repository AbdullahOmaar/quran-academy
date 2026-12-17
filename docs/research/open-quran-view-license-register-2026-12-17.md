# Open Quran View — source, licence and attribution register

Audit date: 2026-12-17
Pinned upstream: [adelpro/open-quran-view](https://github.com/adelpro/open-quran-view/tree/f305d096b9d3cfb89529d6a37e93d8e28b2976d6)
Commit: `f305d096b9d3cfb89529d6a37e93d8e28b2976d6`
Package metadata: `open-quran-view@1.0.0-rc.5`

## Executive decision

**The previous `open-quran-view` package and its data packs remain excluded. A separate Quran.ws engine/data release is now approved after auditing its exact npm artifact and the full Hafs data archive.** The engine source is MIT; Quran.ws original data is CC BY 4.0 with an attribution waiver inside a product; the KFGQPC page material retains the Complex's own published permission, reproduced in the pinned archive notice. These are distinct rights layers, not a package-wide MIT inference.

The academy reader now uses the audited Quran.ws engine and same-origin Hafs page assets. The old `open-quran-view` data/font sources remain excluded. The new integration includes no TTF/WOFF font, optional ornament archive or letter-layer pack.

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

- `BLOCKED-SOURCE-LICENSE` remains applicable only to the separate `open-quran-view` `hafs-3.0.zip` and KFGQPC Hafs V30 TTF; neither is imported. The Quran.ws data release used here carries its own full KFGQPC website/software permission notice.
- `BLOCKED-SOURCE-LICENSE`: confirm the exact Tanzil terms/required attribution for redistribution of the copied text, beyond the CC BY 3.0 licence reference.
- `BLOCKED-OWNER`: confirm the academy's preferred display font. The KFGQPC default is restricted; Amiri, Scheherazade New and Noto Naskh Arabic are OFL alternatives.
- Quran.ws data is fetched at build time from the immutable, pinned release, SHA-256 verified before extraction, and served from the academy origin. No runtime request to a Quran.ws website/CDN is used.

## Current implementation boundary

The app's `LiveMushafPanel` now renders the pinned 604-page Hafs QVP corpus through the Quran.ws WASM/Canvas engine. Page vectors and word sidecars are hosted under `/quran/hafs/` on the academy origin. The reader synchronizes stable `hafs:surah:ayah:word` IDs over private, session-scoped Realtime and persists page/word checkpoints. It does not import the old open-quran-view text, Tanzil text pack, tajweed annotations, TTF/WOFF fonts, or optional ornaments.


## Owner-approved Quran.ws engine and Hafs data (2026-12-17)

Owner approval: use Quran.ws for the embedded internal Mushaf. The exact package and data artifacts were inspected before integration.

| Layer | Exact source/version | Hash / source pin | Rights and use decision |
|---|---|---|---|
| Browser engine | npm `@quran.ws/engine@0.11.0`; package `license: MIT`; source `quran-ws/quran-engine` | npm `gitHead` `3b65c408c4e97c8ad852379669a29c41fb121503`; npm `dist.integrity` `sha512-qwMN/7TnX4ZVFY1UB/sNpn1eWrhZqR7sGPTyQxm4my7g7xdbLavLr7p9kDn4bT4ozfkEu6sN1HYCgMRN2eJnKw==` | The exact published `package.json` and `LICENSE` at the npm gitHead were inspected. `web/` code is MIT. The package license also states Quran.ws original data/content is CC BY 4.0 with a permanent worldwide waiver of attribution for use inside a product. |
| Hafs page corpus | GitHub release `quran-engine-pages-hafs-kfgqpc@0.8.0`, tag `data-v0.8.0` | Release commit `073da15151f77569716bd47792f21fb442fe1502`; archive SHA-256 `025b4b5dd008b35e23e1f409482283068783eb4e40909ea748770b3c28a79b3e` | Downloaded bytes matched the GitHub release digest. `VERSION.json` identifies 604 Hafs pages, source `quran-ws/quran-svg-elements@v2.0.1`, generated 2026-12-16 20:59:55Z. |
| Source edition | King Fahd Complex Madani Mushaf v4 / 1441 AH, Hafs | Recorded in the release `VERSION.json` and `NOTICE.txt` | The archive's full KFGQPC notice grants free use of its digital Mushaf material in websites and software worldwide. The separate commercial printing/import restriction remains in force; this app does not print Mushafs. |
| Included assets | `.qvp` page vectors, `.words.json` sidecars, `atlas.qva` | Every included file is SHA-256 checked against the release `VERSION.json` manifest at build time | Only these files are extracted. `.qvl` letter layers, `ornaments.qvo`, surah-name fonts, and all TTF/WOFF assets are excluded. The QVP page vectors render the actual printed page without a web font. |

### Runtime and integrity controls

- `apps/web/package.json` pins `@quran.ws/engine` to exact version `0.11.0`; `pnpm-lock.yaml` records the exact npm SHA-512 integrity above.
- The installed package's `LICENSE` SHA-256 is `85b0528e245cdb0ccd9480a4d4c33a7865694cd99cca85a247bc90e96df623cc`; the installed `web/qvp_ffi.wasm` SHA-256 is `e9c088ff68de26bbcd8e13984aa0d1e5f0abeae3b10392655b124cb093bbfeac`; the installed full CC BY 4.0 text SHA-256 is `d557539df68e771cc1eedcc91d13f70fca930e508d11eedcafa4b15db49e3744`.
- The extracted KFGQPC `NOTICE.txt` SHA-256 is `316b698f77e8eff7b6611ee9b500d6cfcb4c55a7dfcf2fb899e96b93f032728d`.
- The generated `VERSION.json` manifest SHA-256 is `a754467ef942219a222df5c3a6e59e15351b2f639e6f65942b2b20aa27cff785`; the build rechecks it before trusting an already extracted corpus.
- `apps/web/scripts/sync-quran-ws-data.mjs` downloads the immutable `data-v0.8.0` archive during build, checks the archive SHA-256 before extraction, validates `VERSION.json` and the KFGQPC website/software grant, checks all 604 page/word pairs and every included file hash, then copies only approved assets into `public/quran/hafs/`. It also copies the engine and CC BY notices into `public/licenses/`.
- The browser fetches only `/quran/hafs/NNN.qvp` and `/quran/hafs/NNN.words.json` from the academy origin. No Quran.ws website or CDN is called at runtime.
- The engine smoke test loads the real pages 001, 002 and 604, verifies engine version `0.11.0`, and checks every page-local word key against the actual Arabic text sidecar.
- Quran.ws states that its content is supplied AS IS and can be corrected over time; the academy remains responsible for verifying published Quran text against an authorized printed Mushaf and tracking upstream corrections.

### Superseded source decision boundary

This approval applies only to the exact Quran.ws engine npm artifact and `quran-engine-pages-hafs-kfgqpc@0.8.0` release listed above. It does not approve the distinct `open-quran-view` data pack, Tanzil/cpfair text or tajweed packs, KFGQPC V30 TTF, unknown surah-name fonts, or ornament/letter-layer assets. Those remain excluded unless separately audited.
