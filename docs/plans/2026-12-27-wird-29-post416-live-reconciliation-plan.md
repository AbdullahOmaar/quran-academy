# Plan — post-#416 live reconciliation of the 29-item UI/UX map

Date: 2026-12-27
Base/main: `19976a2dfd1f34b7aed9b90301cab386626305bf`
Branch: `docs/wird-29-post416-live-reconciliation-2026-12-27`

## Inspection and evidence boundary

- #416 is merged at `19976a2dfd1f34b7aed9b90301cab386626305bf`; its exact PR head was `27b70613224073a851dc82808f03b538d8a3a336`. The five required checks on that exact PR head are SUCCESS: validate, GitGuardian, both independent builds, and live-production-qa.
- Automatic Cloudflare deployment run `52055105681` succeeded. Post-deploy live role/Mushaf run `52055474907` and live filled-demo run `52055127894` succeeded on the merge SHA.
- Live readiness artifact `17953973255` records `expectedSha=deployedSha=19976a2dfd1f34b7aed9b90301cab386626305bf`, `/version.json` HTTP 200, bundle `/assets/index-D4p3kvzX.js` HTTP 200, and Home/Login at 390 and 1440. Visual captures were inspected; no horizontal overflow or runtime errors.
- The same live artifact records Bottom Sheets success and role matrix success. Public plans were read from the live admin-managed source: 8/$40, 12/$55, 16/$70 USD, with no write/save.
- Live authenticated learning route artifact records six role/viewport captures (student/teacher/admin × 390/1440), HTTP 200 for home/version/bundle, no runtime errors, no mutating requests, and 39px bottom-navigation clearance on mobile. Natural backend error was not observed; local build fixture error states are not natural production errors.
- Official Nusuk comparison artifact `17954074664` uses only official Apple App Store / Google Play promotional/listing assets. It explicitly says `parityStatus=not_signed_off`; those assets are not raw in-app 390px screens.
- The canonical map currently stands at 20 PROVEN / 7 PARTIAL / 2 BLOCKED. Partial: #06/#07/#11/#14/#17/#18/#28. Blocked: #16/#25. Owner gates #06/#07/#11 remain unresolved. #14/#28 remain partial absent a naturally observed backend error; no error will be fabricated or injected into production.
- #200 remains deferred and untouched. The public landing page is not to be changed. Do not alter prices, schemas, RLS, secrets, sessions, user data, or production records.

## Goal

Reconcile the existing canonical 29-item ledger and post-#412 readback with the newly verified #416 merge/deploy evidence. This is a documentation/readback batch only: no new product behavior is justified by the current evidence, and no repeated evidence archive or duplicate screenshot layer will be added.

## Planned changes

1. Add this plan as the first branch commit.
2. Add one concise post-#416 readback containing exact PR/merge SHA, five PR checks, deploy/live run IDs, artifact IDs, exact live SHA/bundle, 390/1440 Home/Login evidence, Bottom Sheet behavior, dynamic admin plan values, authenticated learning-route read-only results, and explicit owner-gated outcomes.
3. Append a dated reconciliation to the existing canonical 29-item ledger. Keep 20/7/2 unchanged and retain #14/#28 PARTIAL because natural backend error remains not observed.
4. Route this exact documentation branch through the existing read-only live-production QA workflow: PR trigger, production-write opt-out guard, UI/UX-only classifier, merged-PR resolver, and post-deploy UI/UX-only classification.
5. Extend the existing workflow contract test to assert the exact branch is triggered, read-only, and resolvable after merge.
6. Explicitly keep Nusuk `not_signed_off`: current official store assets are directional references only; #06 raw in-app reference and #07 owner-approved tokens remain owner blockers.
7. Record that short forms remain Bottom Sheets above the persistent bottom navigation with internal scrolling, while crowded forms remain pages; preserve the live pass evidence without changing implementation.
8. Record public plans as admin-managed and read-only: 8/$40, 12/$55, 16/$70 USD. No edit/save was performed.
9. Record the mascot/landing boundary conservatively: the inspected public Home captures show no animated mascot; no landing code changed. Do not claim a new live animation proof beyond existing app-internal implementation evidence.

## Acceptance and safety

- Documentation, read-only workflow routing, and its workflow contract test only; no product app source, landing page, assets, database, schema/RLS, secrets, or pricing changes.
- No production writes/deletes, account/session changes, new sessions, cleanup, or mutation.
- No invented natural backend errors; no local fixture result is relabeled as production evidence.
- Preserve `parityStatus=not_signed_off` and 20/7/2 exactly.
- Validate, GitGuardian, both builds, and live-production-qa must be SUCCESS on the exact same final PR head. SKIPPED is not PASS.
- Merge only after all five checks are green on the exact final head; then verify merge, branch deletion, deployment SHA and live QA before proceeding.
