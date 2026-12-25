# PR #384 — alternate review, landing-page gate, and 29-item map reconciliation

Date: 2026-12-26
Merged PR: [#384](https://github.com/AbdullahOmaar/quran-academy/pull/384)
Reviewed final source head: `cd6dd498f99b0ca8cca38fd21253d6e7d7dc2ac6`
Merge / production SHA: `6b7f7ecb24c18074ff569a1f05c7e3ebb425e5b2`
Production: `https://wirdacademy.pages.dev`
Deployed bundle: `/assets/index-Bmi5xhF6.js`

## 1. Alternate review after Codex usage limit

GitHub PR #384 records the Codex code-review usage-limit notice at `2026-12-25T21:42:52Z`. The final PR head `cd6dd498...` was pushed after that sequence; the available PR review list contains no Codex review on that exact final head. Earlier Codex findings were addressed in the branch, but those earlier review receipts are not represented as a review of the final head.

**Alternate review performed:** a post-merge manual source/diff review of the exact final PR head and deployed artifact was completed for this evidence record. This is a review by the project execution assistant (Gee), not an external human reviewer and not a retroactive pre-merge approval.

Files and behavior reviewed:
- `WirdMascotLayered.tsx`: all eight source-pixel SVG image layers; stationary body; seven independently masked parts; per-instance `useId` mask/clip identifiers; approved source artwork only.
- `WirdMascotLayered.css`: separate keyframes for cover, waving arm, pencil arm, scarf tail/front, eye blink and pages; reduced-motion disables all seven animated layers.
- `WirdMascot.tsx` and `WirdMascot.css`: localized accessible labels, internal role/state wrappers, static error-pose fallback, no independent square/card behind the character.
- `wird-mascot-internal-contract.test.mjs`, WIRD-28 matrix scripts/contracts and workflow routing: internal-only route guard, 8/7 layer assertions, unique IDs, reduced-motion and screenshot evidence checks.
- Live matrix script: credentials are supplied only through owner-managed Actions secrets; it authenticates the selected role, pins the exact production bundle, allows only authentication and designated read-only RPCs, intercepts/blocks other Supabase mutations, and records the blocked mutation ledger.

**Review verdict: no blocking defect found in the reviewed final diff.** The evidence demonstrates independent movement of the cover, arm, pencil, scarf and pages; eye closure is separately measured; the body remains non-animated; reduced-motion reports `animationName=none` for all eight image layers. The approved source is flattened, so the seven parts are derived by transparent source-pixel masks rather than supplied as seven original art files. That distinction is intentional and documented; no substitute art is used.

Limitations:
- Because the alternate review occurred after merge, it does not erase the missing final-head Codex review or establish that an independent human review occurred before merge.
- The post-deploy matrix is classified `live-production-code-with-client-side-read-only-fault-injection`. Loading/empty/error were held or induced through client-side interception of read-only requests. It is not natural backend-state evidence and does not promote WIRD-14 or WIRD-28.
- Nusuk comparison remains directional only; `parityStatus=not_signed_off`.

## 2. Owner landing-page gate — 2025-12-25 22:55 EET

Controlling owner wording: «متغيرش حاجه في اللاندنج بيج سيب التصميم حلو».

Evidence:
- PR #384 changed-file list has no `apps/web/src/App.tsx`, public landing component, public home visual script or landing-specific CSS file.
- `apps/web/src/App.tsx` blob at PR base `9d7fbaba2e0dc4229ccfa2a3aedf0baa2cbc836a` and merged main `6b7f7ecb24c18074ff569a1f05c7e3ebb425e5b2` is identical: `955eae7a58faafbfeab9ce2be9ae8dcecb465fda`.
- `wird-mascot-internal-contract.test.mjs` asserts that the public HomePage does not mount `WirdMascotLayered` or a mascot variant, that the layered component has no public-home variant, and that mascot CSS has no landing selectors.
- Post-deploy public home screenshots at 390px and 1440px are included in the exact-SHA live artifact; the public home remains without the mascot. The mascot appears only after authenticated role login.

**Verdict: PASS — the 22:55 owner gate was honored.** No later owner authorization to modify the landing page was found in the reviewed project record.

## 3. Post-merge live mascot evidence

Post-deploy artifact: [`wird28-live-mascot-postdeploy` — artifact 17876183339](https://github.com/AbdullahOmaar/quran-academy/actions/runs/51858388430/artifacts/17876183339).

- Origin: `https://wirdacademy.pages.dev`
- Source/deployed SHA: `6b7f7ecb24c18074ff569a1f05c7e3ebb425e5b2`
- Version, index and bundle HTTP: 200
- Bundle: `/assets/index-Bmi5xhF6.js`
- Bundle SHA-256: `4d68e95ddb36b47ded0c17ccae9f7e4517b5b58c3b60562a5e127ca425936a9b`
- Authenticated roles: student, teacher, admin; themes: light/dark; viewports: 390×844 and 1440×900.
- 48 PNG + JSON captures: 12 role heroes, 12 loading, 12 empty, 12 error.
- Hero evidence: 8 SVG layers, 7 animated layers; measured moved parts include cover, wave, pencil, scarf tail/front and pages; eye blink scale reaches 0.12; all eight animations are `none` under reduced motion.
- Production writes: 0; production deletes: 0; blocked mutations: 0; page errors: 0.
- Error state remains the approved static pose.

The screenshots are point-in-time frames and cannot themselves display motion. The accompanying per-capture JSON records before/after transforms, moved-part list, eye blink scale and reduced-motion result; this is the motion proof.

## 4. Reconciliation of 20/6/3 vs 19/7/3

The 20/6/3 aggregate was carried forward by the #380/#381 readback. Its item-level notes did not resolve #11. The #373/#374 evidence only showed opening/cancelling the file picker; it did not show file selection, upload, persisted profile path, signed-URL reload and display after reload. Therefore #11 must remain PARTIAL. The row-level 19/7/3 correction was right for the pre-#384 baseline; 20/6/3 was not.

PR #384 now resolves a different item: **#02**. The former blocker said the flattened approved art had no independent arm/scarf/eye layers. The merged implementation derives independent transparent masks from the approved source pixels, and exact live evidence proves seven separate movements plus blink and reduced-motion behavior. No new artwork was substituted. Therefore #02 is now PROVEN.

**Current row-level total after #384: 20 PROVEN / 7 PARTIAL / 2 BLOCKED.**

- PROVEN: #01, #02, #03, #04, #05, #08, #09, #10, #12, #13, #15, #19, #20, #21, #22, #23, #24, #26, #27, #29.
- PARTIAL: #06, #07, #11, #14, #17, #18, #28.
- BLOCKED: #16, #25.

Why no other status changed:
- #11 still lacks safe approved upload/save/reload proof.
- #14 and #28 still lack a natural backend error/empty-state observation; the new matrix is explicitly injected read-only QA.
- #17 still lacks a real assigned waiting session; its local deterministic fixture is not a production session.
- #18 remains owner-blocked by the postponement session/write gate.
- #06/#07 still lack a raw in-app Nusuk reference and owner sign-off.
- #16 still lacks the approved two-account Mushaf session ID; #25 still lacks owner-approved admin-send authorization.

## 5. Release and safety

- PR #384 merged successfully; exact merge/main SHA is above.
- Cloudflare Pages deploy run `51857990599`: SUCCESS.
- Post-merge TypeScript build run `51857990644`: SUCCESS.
- Post-deploy live role/Mushaf verification run `51858388430`: workflow SUCCESS. Its WIRD-28 authenticated live mascot post-deploy step and official Nusuk comparison passed. Owner-controlled class lifecycle, real Mushaf two-account sync, natural WIRD-14/WIRD-28 state audit and quick-access-only substeps were SKIPPED; they remain unproven, not passed.
- The source branch ref returns GitHub 404 after merge, confirming it was deleted.
- PR #200 remains untouched.
- No production writes/deletes, migration, secret change, pricing edit, session creation or cleanup was performed.
