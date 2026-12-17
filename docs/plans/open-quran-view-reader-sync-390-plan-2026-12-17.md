# Open Quran View — licensed internal reader and live synchronization plan

Date: 2026-12-17
Owner approval: open-quran-view batch approved in the project conversation.
Base: main `9e258511aaa3e28b6060975da15da2b6c69e1ee4`
Branch: `feat/open-quran-view-reader-sync-390`
Release model: one branch, one PR, one merge; PR #200 is explicitly excluded.
Automatic Cloudflare Pages deployment remains enabled.

## 1. Preflight findings

- PR #231 is merged. Current main is `9e258511aaa3e28b6060975da15da2b6c69e1ee4`.
- No active code PR blocks this batch. The one unrelated open documentation PR is not part of this work and will not be modified.
- Existing `LiveMushafPanel` already has a private teacher/student same-session Realtime position transport, monotonic sequence protection, acknowledgement-before-confirmation, a corpus approval/checksum/license gate, and a designed «قريبًا» state. Lesson routes currently pass an empty word list, so no Quran text is exposed.
- Existing Nusuk-based shell, styles, and lesson route are the ready-made UI base. No new shell or reader framework will be created from scratch.
- Pricing/packages are out of scope and remain dynamically admin-managed.

## 2. Source and licence audit (pinned upstream)

Upstream: `adelpro/open-quran-view`, commit `f305d096b9d3cfb89529d6a37e93d8e28b2976d6`, package `open-quran-view@1.0.0-rc.5`.

| Layer | Source | Declared terms | Release decision |
|---|---|---|---|
| Component/library source code | open-quran-view `LICENSE` | MIT; explicit notice says it covers source code only | Reusable with MIT notice |
| Hafs Uthmani text | Tanzil Uthmani 1.0.2, copied by cpfair; SHA-256 `abe6447a5d29bb126383ba9120628060cf96dc9ef5b402a506fc251f6ed0b9a2` | CC BY 3.0 plus Tanzil terms; verbatim copying with attribution, no text modification | Potentially usable verbatim only; attribution and exact Tanzil terms must accompany any redistributed text |
| Tajweed/ahkam annotations | cpfair/quran-tajweed commit `6689c33bf3d903d1ef75bef62a83750e0a5a7737`; SHA-256 `151d616ad37a4cc21a80f20d5e1104c5b408375107ddd4d71247dea4c05ebf67` | CC BY 4.0 as stated by upstream README; attribution required | Usable only with attribution and unchanged provenance |
| Hafs 604-page layout coordinates | King Fahd Complex `hafs-3.0.zip`; DOCX SHA-256 `6e54d8811c82d586fadc1558fede6170954508ec2456db52fe545646d6515676` | KFGQPC EULA described upstream as use and unmodified distribution; layout coordinates only for this pack | Restricted; no alteration or redistribution beyond stated EULA. Exact EULA text/terms must be included before copying this layer into our repo |
| Default KFGQPC Hafs font | King Fahd Complex `KFGQPC Hafs V30.ttf`; SHA-256 `c9dd7e71a454565b13d89e5e6f2663a918acb0a20a23eea31eccb32a3aeec47a` | Restricted EULA: use/unmodified distribution; no modification, subsetting, conversion, WOFF2 generation or sale | Do not bundle/transform until the full EULA is attached and reviewed |
| Alternative Arabic fonts | Amiri, Scheherazade New, Noto Naskh Arabic | SIL OFL 1.1, licence files shipped with each font | Permissible with OFL notices and reserved-name requirements |
| Mushaf ornaments | quran-ws/quran-assets commit `078b087f927d210bf3ad6e588e73d2e388358123` | KFGQPC-derived tracings; upstream says reuse/republication allowed except printing | Not required for first reader slice; do not copy into print/export use |
| Ayah-marker font `AyatQuran2` | quranb1og.blogspot.com origin | Unverified / all rights reserved per font name table | Excluded |
| Surah-name v4 font | Origin/licence not recorded | Unverified | Excluded |
| Surah-name v2 font | fonts.quran.ws | KFGQPC restricted | Excluded pending full terms |

The upstream project's own `THIRD-PARTY-NOTICES.md` expressly says MIT does not cover Quran text, page-layout data, tajweed annotations or bundled fonts. No package-wide licence inference is allowed.

## 3. Implementation plan

1. Keep the existing reader and Nusuk-based lesson layout; do not replace them with a new app or shell.
2. Add a pinned, machine-readable provenance record and a human-readable attribution/licence register. Record every source URL, version/commit, SHA-256, licence, constraints, and the decision for use.
3. Keep the reader fail-closed until the exact text + page-layout + font combination is independently approved for redistribution. Never display sample or placeholder Quran text.
4. Prepare an adapter contract for the upstream 604-page word format: stable ID `hafs:SSS:AAA:WWW`, page 1–604, surah/ayah/word coordinates, text unchanged, tajweed offsets preserved. Validate page/ayah/word totals and hashes before passing data to `LiveMushafPanel`.
5. Preserve private teacher-to-student same-session Realtime synchronization; teacher is the only publisher, student read-only; ignore stale sequence numbers; only show synced after acknowledgement. Add explicit tests for cross-session and unauthenticated isolation using existing contracts.
6. Keep the reader's 390px experience aligned to the current Nusuk hierarchy, existing app bar and bottom navigation. Any compact settings/action form uses the existing internally scrollable Bottom Sheet above the bottom bar; no full-screen modal.
7. Add 390px screenshots for student and teacher lesson views, safe no-source state, and the synchronized state only if a licensed corpus is actually approved and available.
8. Run local contract/security checks, build, then one PR. CI must be green on the final PR head before merge. After merge, wait for automatic Cloudflare deployment and verify the exact live bundle and 390px routes.

## 4. Acceptance gates

- No Quran text or font is added without its own clear licence, attribution, checksum, and permitted redistribution terms.
- No KFGQPC-derived layout/font asset is copied unless the exact EULA is present and its conditions are met.
- No unverified Ayah/surah font is used.
- Student cannot publish a position; teacher cannot publish to another session; unauthenticated users cannot join; stale events cannot move the student backwards.
- Reader shows a designed «قريبًا» state if the approved corpus is unavailable.
- 390px has no horizontal overflow, and persistent bottom navigation remains visible.
- PR #200 is not read-modified, updated, merged, or otherwise touched.
- Automatic deployment stays enabled.

## 5. Explicit blockers

- `BLOCKED-SOURCE-LICENSE`: the pinned upstream records a KFGQPC EULA for page-layout coordinates and KFGQPC Hafs font but does not include the full EULA text in the files inspected. Do not copy those restricted layers until the full terms are attached and approved.
- `BLOCKED-SOURCE-INGESTION`: no licensed, pinned word/page pack has yet been imported into the academy repository; the current app passes an empty word list. The adapter and safe UI can be completed without publishing text.
- `BLOCKED-OWNER`: if the owner intends to use the KFGQPC layout/font despite restrictions, written authorization/confirmation of the applicable redistribution and hosting terms is required.

## 6. Files to inspect/change

- `apps/web/src/LiveMushafPanel.tsx`
- `apps/web/src/lib/sync.tsx` (read first; change only if an evidenced defect exists)
- `apps/web/scripts/os213-215-reader-ui.test.mjs`
- `apps/web/scripts/` new provenance/adapter contract tests
- `docs/research/` licence register and source pin
- `docs/plans/` this execution plan

No hosted Supabase schema, RLS, secrets, auth, storage, or customer session changes are authorized by this batch.
