# Post-#497 live release and notification helper clean-code evidence

Date: 2026-12-29 (EET)
Repository: `AbdullahOmaar/quran-academy`
Base/main SHA: `c2b0210dca11f2db92cd548d108d039306e72df1`
Branch: `chore/notification-badge-formatting-post497-2026-12-29`
Plan: [2026-12-29-post497-live-release-and-notification-helper-clean-code-plan.md](../plans/2026-12-29-post497-live-release-and-notification-helper-clean-code-plan.md)

## Verdict

The post-#497 Cloudflare release was independently verified by the repository's public read-only production workflow on the exact main SHA. The bounded notification helper pass changes formatting only; its whitespace-insensitive source content is identical to the base, and its existing contract test file is unchanged. No PARTIAL item can be honestly advanced without owner-supplied inputs. Evidence map remains **20 PROVEN / 7 PARTIAL / 2 BLOCKED**; Nusuk remains `not_signed_off`.

## 1. Exact main, deployment, and live verification

- GitHub `refs/heads/main`: `c2b0210dca11f2db92cd548d108d039306e72df1`.
- PR #497: squash-merged; merge commit is the exact main SHA above.
- Cloudflare deploy workflow [52584488392](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52584488392): terminal SUCCESS. Its step is a deploy request; it is not by itself the live proof.
- Public read-only live readiness workflow [52584575376](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52584575376): terminal SUCCESS; checked out exact SHA `c2b0210dca11f2db92cd548d108d039306e72df1`.

### Exact live release marker and bundle

- Live `version.json`: version `2.0.0`, SHA `c2b0210dca11f2db92cd548d108d039306e72df1`.
- Expected SHA and deployed SHA are identical.
- Live bundle: `/assets/index-DtQTjSR4.js`, HTTP 200.
- Bundle path parity and content parity: PASS.
- Local built bundle SHA-256: `961445bca755430bdaf82f7227e11516cd1da253abbd86ff535bf2a205918eba`.
- Live bundle SHA-256: `961445bca755430bdaf82f7227e11516cd1da253abbd86ff535bf2a205918eba`.

### Public Home/Login and pricing

The exact-release workflow observed the real production origin `https://wirdacademy.pages.dev`:
- Arabic Home and Login at 390px and 1440px; document/body widths matched the viewport and Arabic direction was RTL.
- English desktop Home at 1440px: HTTP 200, LTR, document/body width 1440.
- Three live admin-managed plans at 390px and 1440px:
  - 8 classes / 40 USD
  - 12 classes / 55 USD
  - 16 classes / 70 USD
- Price freshness audit repeated live plan reads at 375px and 390px, rejected stale local-storage seed values, and verified the live admin-managed price source. No price or admin record was changed.
- Public Home had zero mascot instances. No raw backend error, strict console error, or runtime error was observed.
- Three quick-access role buttons were visible at 390px and 1440px; none was clicked.

### Authenticated and mutation boundaries

- Real production authentication: none.
- Quick-access button clicks: 0.
- Production writes: 0.
- Production deletes: 0.
- Supabase mutations: none.
- Demo sessions created: 0.
- Authenticated role matrix, admin Bottom Sheet, two-account Mushaf sync, and postponement lifecycle remain BLOCKED-OWNER; public Home/Login proof does not imply these flows were tested.

### Read-only artifact provenance

All artifacts below belong to live workflow `52584575376`, exact head `c2b0210dca11f2db92cd548d108d039306e72df1`:
- `live-public-readiness-390-1440`, artifact 18172531436, SHA-256 `e2439ab99671f01e1e50c902104d923e8353d068f365937ef59c3e011279b1cb`.
- `live-bundle-parity`, artifact 18171148960, SHA-256 `d589b77db6f9a7fd7db52fd03c00a8c75d63506d64b5831239bf5d4d5e0c1c8c`.
- `live-public-price-freshness-390-1440`, artifact 18172082172, SHA-256 `355f1188340f184dff8c106046e850fa92bc480950d4e698826fb0125ad7260e`.
- `live-home-390`, artifact 18170349210, SHA-256 `9aeeee106d35620e1055185e6c7717b4b98c8425318ee58df3ffac536ed607c0`.
- `live-home-desktop-english`, artifact 18171183950, SHA-256 `4755a85729b3d9bcb3cb5ed48de82aadcc61d8ee50b66558cd392d927e57d03c`.

## 2. Remaining PARTIAL eligibility — no owner-independent item

The latest controlling audit `docs/evidence/post495-partial-eligibility-audit-2026-12-29.md` exhausted the candidate order. Every remaining PARTIAL requires one or more explicit owner inputs:

| Item | Exact missing owner input / gate |
|---|---|
| WIRD-28 | Authorize existing student/teacher/admin test identities and a natural authenticated read-only audit of genuine backend loading/empty/error states. Controlled fixtures or injected faults are not natural proof. |
| WIRD-14 | Same owner-authorized existing role identities and natural authenticated read-only learning-state audit. No synthetic errors or account creation. |
| WIRD-18 | Identify an existing owner-designated non-zero postponement request/session for read-only inspection. Any production lifecycle write requires a separate explicit owner decision. |
| WIRD-17 | Identify a real upcoming session already assigned to an authorized teacher and approve the exact authenticated read-only audit. No session or meeting-link creation/reuse. |
| #11 | Provide an owner-authorized existing test identity and an approved non-production media/storage target. No production upload or account mutation. |
| #06 | Supply raw official Nusuk in-app capture for the matching role/screen/state at 390px. Store/promotional captures are not equivalent. |
| #07 | Supply an owner-approved internal token export/source or approved token values with provenance. Do not infer tokens from screenshots. |

No item is promoted. The two BLOCKED entries and all existing owner gates remain unchanged. No fixtures, identities, records, sessions, credentials, backend errors, or Nusuk references were fabricated.

## 3. Bounded clean-code pass — notification badge helper

### Files

- Changed: `apps/web/src/lib/notification-badge.ts`.
- Inspected, unchanged: `apps/web/scripts/wird-098-102-notification-account-safety.test.mjs`.

### Exact change and proof

- Base source blob SHA: `7845454a24ad7587c491820c71e6097e57e5f3bf`.
- New source blob SHA: `56948a544a975e96bba6b509ad1e46883dc1a2fc`.
- A whitespace-stripped comparison of the complete base and new source contents is exactly equal (`whitespaceInsensitiveSourceEqual: true`).
- Existing test contract blob SHA is unchanged: `32a0ba3367167edb3746b33167a583b5bd7f8dbb`.
- No identifiers, types, operators, comparisons, branches, fallback values, return expressions, ordering, comments, or exported APIs were changed.
- The first branch `npm run check` exposed a whitespace-sensitive existing source contract in `apps/web/scripts/smoke-check.mjs` (line 503), which asserts the exact recipient-email comparison token sequence. The formatting pass had inserted spaces around that comparison and caused the assertion to fail even though runtime semantics were unchanged.
- Corrective action: preserved the contract's exact comparison token sequence while retaining the rest of the formatting cleanup. The comparison remains whitespace-insensitive-equal to the base source. No test assertion was changed or weakened; the full project check must pass on the final exact PR head.
- No behavior change is claimed from formatting alone. The existing contract and full project checks must still pass on the final exact PR head before this pass is accepted.

## 4. Evidence classifications

- **قريت:** main/PR metadata; the controlling #495 eligibility audit; the exact source helper and its unchanged contract test; the new branch diff and plan.
- **اختبرت:** exact-SHA public live readiness workflow, including exact version marker, public route observations, live pricing freshness, and local/live bundle byte parity. Whitespace-insensitive source comparison also passed. No local project test is claimed here; PR CI is the acceptance gate for the helper change.
- **شفت حي:** GitHub Actions Playwright run opened the actual production origin and observed Home/Login, pricing, version marker, and live bundle at the recorded viewports. The assistant execution environment itself had no outbound DNS resolution; no independent manual browser/curl observation is claimed.

## 5. CI and stop condition

- Main TypeScript build run [52584488267](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52584488267) was still running when this evidence was assembled; its terminal outcome must be checked before final reporting.
- Initial branch build run [52585065885](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52585065885) failed only at `npm run check` because of the whitespace-sensitive source contract described above. The failure was diagnosed from the job log and corrected on the same branch; no blind rerun or assertion weakening.
- This branch must remain a single Draft PR. Require both build jobs, both validate jobs, live-production-qa, preview eligibility, and GitGuardian to finish SUCCESS on one immutable exact head. SKIPPED is not PASS.
- Publish the exact-head checks, artifacts, and Boss verdict request only after terminal results. Stop for Boss's independent verdict. Do not mark Ready or merge.
- #200 remains deferred and untouched. No direct main push.
- No production authentication, writes/deletes, cleanup, Supabase mutations, migrations, schema/RLS/secrets, account changes, session/request creation/reuse, uploads, or meeting-link creation.
- Landing page remains untouched; prices remain admin-managed; Nusuk remains the ready-made UI/UX reference; Bottom Sheet rules remain unchanged.
