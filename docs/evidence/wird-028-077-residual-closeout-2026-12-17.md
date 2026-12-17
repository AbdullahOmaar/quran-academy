# WIRD-028..077 — consolidated residual closeout evidence

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
PR: #211
Branch: `feat/wird-028-077-residual-closeout-2026-12-17`
Audit base: `e7dacf9cfe94ffc9730a8053c978ae7095e6a762`

## Release proof for the current main before this closeout PR

### Read
- PR #210 is merged to main as `e7dacf9cfe94ffc9730a8053c978ae7095e6a762`.
- Cloudflare Pages production project `wird-academy-demo` is connected to `AbdullahOmaar/quran-academy`, production branch `main`, with automatic production deployments enabled.
- Deployment `f07c6fe9-7e5f-4ebf-8ffc-dff3b6b75eab` is production and its exact trigger commit is `e7dacf9cfe94ffc9730a8053c978ae7095e6a762`.

### Tested / live-observed by GitHub Actions
- PR #210 exact-head checks on `f498a5d9bb6430a6576235310173cd4bc956b733`: Build SUCCESS, Validate SUCCESS, GitGuardian SUCCESS. Build completed its full student/teacher/admin journey and responsive checks.
- Automatic deploy workflow `49940489392`: SUCCESS.
- Cloudflare deployment `f07c6fe9-7e5f-4ebf-8ffc-dff3b6b75eab`: queued SUCCESS, initialize SUCCESS, clone SUCCESS, build SUCCESS, deploy SUCCESS.
- Post-deploy live verification workflow `49940513701`: SUCCESS.
- Exact live bundle parity: `/assets/index-ovr6iWK4.js`; live and freshly built SHA-256 both equal `f57320d09dd6eaf8aecb78093396535ce5d552674de84124113f50392ba9ee66`.
- Live 390px home: HTTP 200; Arabic `lang=ar/dir=rtl`, English `lang=en/dir=ltr`; viewport and document scroll widths both 390; four service cards; five FAQ items; inquiry form visible; plans section visible with designed fallback and zero active plan cards.
- Live 390px `/login`: Arabic, HTTP 200, document/body widths 390, heading “تسجيل الدخول”.
- Live 390px quick access: all three student/teacher/admin entries visible and navigable. This proves quick-access entry affordances, not authenticated role identity.
- Live demo Bottom Sheet: demo-fixture visual proof passed; bottom navigation receives pointer hit and internal scrolling is evidenced. It is explicitly not authenticated production-role proof.
- Live desktop English homepage: HTTP 200, viewport/document/body widths 1440, `lang=en/dir=ltr`.

## WIRD residual status matrix

Status meanings: READ = source/plan inspected; TESTED = an automated check or test ran; LIVE-OBSERVED = exact public production origin inspected by the post-deploy workflow; BLOCKED-OWNER = cannot proceed without an owner-managed input/decision; NOT-RUN = no current evidence in this closeout yet.

| Range | Current evidence | Residual / honest status |
|---|---|---|
| WIRD-028 | Live 390px public home/login and quick-access workflow passed. | Authenticated student/teacher/admin journey BLOCKED-OWNER: six `LIVE_DEMO_*` secrets absent. |
| WIRD-029..032 | Source and plan inspected; PR #191 implementation merged; current CI role journeys exercise shared workspace. | Re-run exact-head task-specific contracts in this PR; authenticated cross-device notification/read state remains owner-gated. |
| WIRD-033..037 | Security batch PR #196 merged; adversarial RLS, meeting-link, Storage, worker and source-secret contracts exist. | Re-run clean-schema + ordered-migration proof in this PR. Two-account live Storage proof and worker invocation BLOCKED-OWNER; `OS207_WORKER_SECRET` unavailable. |
| WIRD-038..042 | PR #197 merged; live 390px home confirms four services, FAQ, inquiry form, dynamic plans section and designed no-active-plan fallback. | Contact destination, analytics activation/retention, and any response-time/price promise BLOCKED-OWNER. No active plan values were fabricated. |
| WIRD-043..047 | PR #198 merged; scheduling migration and SQL contract are present in main. | Re-run exact scheduling/room SQL and role contracts; no production session writes. |
| WIRD-048..052 | PR #199 merged; learning-loop migration and SQL contract are present; PR #208 prepares Mushaf selection and inactive pricing drafts. | WIRD-048 daily-goal default remains unset until admin config; WIRD-050 Hafs source/license/riwayah/word IDs BLOCKED-OWNER; WIRD-051 external audio provider/cost/consent BLOCKED-OWNER. |
| WIRD-053..057 | PR #201 merged; chat, reminders, social privacy and review foundations are in main. | Re-run relationship/tenant/idempotency contracts; outbound email/push provider and consent/cost BLOCKED-OWNER. |
| WIRD-058..062 | PR #202 merged; admin operations foundation and contract tests are in main. | Re-run admin/RLS/audit/import-export contracts. Finance policies, payment provider, currency/refund rules, certificate legal text/signer/issuance remain BLOCKED-OWNER. |
| WIRD-063..067 | PR #203 merged; overlay focus, navigation, theme and accessibility implementation present. | Re-run full axe + 390px AR/EN × light/dark role matrix; G1 app-wide localization issue remains open pending complete acceptance and canonical Ous evidence. |
| WIRD-068..072 | PR #204 merged; PWA, optimized assets, monitoring contract, release metadata and rollback runbook present. | Re-run offline/online, bundle budget and release checks. Monitoring provider/retention/cost and licensed self-hosted Arabic font BLOCKED-OWNER; Lighthouse gains not claimed without measurement. |
| WIRD-073..077 | PR #205 and PR #210 merged; #210 extracts academy model and learning-service facade with compatibility API. | Re-run module-boundary contracts and source-size checks; further extraction only if a concrete measured seam remains. |

## BLOCKED-OWNER register
- Six `LIVE_DEMO_*` secrets: authenticated student, teacher and admin production demo.
- `OS207_WORKER_SECRET`: live offline worker invocation, retry and lease proof.
- Hafs corpus source/version/riwayah/license/checksum/stable word IDs and redistribution approval.
- WIRD-048 daily memorization default; must be configured by academy admin, not hardcoded.
- WIRD-051 audio provider, budget, consent, retention and explicit authorization.
- Public contact destination; analytics persistence/retention activation; placement response-time/fee/outcome promises.
- Email/push provider, verified sender domain, consent, credentials and recurring cost.
- WIRD-061 currency, settlement/reversal/refund/credit policy and payment provider.
- WIRD-062 certificate legal text, signer/signature, personal fields, issuance/revocation and public verification authority.
- WIRD-071 monitoring provider, endpoint, retention and cost.
- Licensed self-hosted Arabic font.
- Canonical Ous task/record URL and any status mutation not independently verified.
- PR #200 remains completely out of scope.

## Current run still in progress at evidence capture
- Main push TypeScript build workflow `49940489324` is running the full student-teacher-admin journey after the #210 merge. No failure was reported at capture time. This run is separate from the successful exact-head PR checks and post-deploy live workflow above.

## Rules for this closeout
- No owner-only setting, secret, price, provider, legal text or customer data is changed.
- No skipped check is described as passed.
- No localStorage/sessionStorage impersonation or fabricated authenticated role evidence.
- Preserve Nusk/Wird components, Bottom Sheet geometry, persistent bottom navigation, dynamic admin-managed pricing and designed Coming Soon states.
- PR #200 untouched; automatic deployment remains enabled.


## Concrete coverage gap found and corrected in this PR

Source/workflow inspection found that the scheduling SQL contract `wird_043_047_scheduling_room_contract.sql` existed but was not invoked by the database-schema workflow. The ordered migration path already ran WIRD-053..057 and WIRD-058..062 contracts, but the clean-schema path intentionally represents a narrower baseline and does not contain the later finance/certificate or reminder objects.

Correction on this PR:
- Run WIRD-043..047 SQL contract against the clean canonical schema (which includes the availability/series objects) and the ordered migration database.
- Keep WIRD-053..057 and WIRD-058..062 contracts on the ordered-migration path only; do not force later-migration objects into the narrower clean-schema snapshot.
- No schema, migration, hosted database, or production data changed. Only CI coverage wiring changed.

Exact-head database workflow `49941313944` on `2888ddc1771305f26ae1b6615100849e73d404fd` was queued/in progress at evidence update time; outcome will be appended only after GitHub reports completion.
