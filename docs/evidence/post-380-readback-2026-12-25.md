# Post-merge evidence ledger — PR #380 (2026-12-25)

## Exact merge and release verdict

- PR #380 merged at `2026-12-25T18:19:06Z`.
- PR head: `6c9021253e1e0cc18e0dbd35a57563d0eb8a4e44`.
- Merge commit and `main`: `8c081c6a5f5fef0231ea14f59a982351cfea5107`.
- Exact post-deploy role/Mushaf run `51828579440`: completed SUCCESS on the merge SHA.
- Deploy run `51828129695`: SUCCESS.
- Live filled demo run `51828152465`: SUCCESS.
- TypeScript build run `51828129581`: SUCCESS.
- The only other open PR is deferred #200; it was not touched.

## Live release evidence

Artifact `17865516462` (`live-production-role-mushaf-8c081c6a5f5fef0231ea14f59a982351cfea5107`):
- Origin `https://wirdacademy.pages.dev`; `expectedSha=deployedSha=8c081c6a5f5fef0231ea14f59a982351cfea5107`.
- Bundle `/assets/index-OdVIUiqZ.js`, HTTP 200.
- Home and `/login` screenshots at 390×844 and 1440×1000; all returned HTTP 200.
- Public plans came from live admin-managed data at both widths: 8 sessions / 40 USD, 12 / 55 USD, 16 / 70 USD.
- Quick Access presented all three roles at 390 and 1440; each Quick Access screenshot is explicitly an isolated local fixture, not an authenticated production session.
- Authenticated student/teacher/admin route evidence, Bottom Sheet matrix, and end-scroll clearance passed. No runtime errors were recorded.

## WIRD item evidence and map delta

### WIRD-22 — PROVEN (PARTIAL → PROVEN)

Artifact `17865645564` (`wird22-teacher-availability-postdeploy-8c081c6a5f5fef0231ea14f59a982351cfea5107`):
- Authenticated identity matched the configured teacher account; teacher route authorized.
- `profiles`, active `academy_memberships`, and `teachers` each returned one linked row.
- The natural authenticated GET to `/rest/v1/teacher_availability` returned HTTP 200 four times across 390×844 and 1440×1000.
- The live editor was opened through teacher login → home → full schedule → manage weekly availability. The local-only draft changed; route remount restored the exact original empty baseline fingerprint at both widths.
- `writeRequests=[]`, `writeCount=0`, `pageErrors=[]`.
- This is the exact post-deploy proof that was missing from #379; it meets the previously recorded #22 acceptance conditions. The item is promoted to PROVEN. It does not prove persisted non-empty availability rows; the authenticated account's natural baseline had zero rows.

### WIRD-14 — PARTIAL (unchanged)

Artifact `17865516462`, directory `wird-14-live-learning-route-audit/`:
- Six authenticated captures: student/teacher/admin × 390/1440.
- All three learning routes rendered four sections; natural empty messages were visible in existing sections; mobile end-scroll clearance was about 39–40 px above the fixed bottom navigation.
- Zero mutating data requests and zero runtime errors.
- Natural loading was not visible after route settlement; no natural error alert was present. This does not establish the complete natural loading/empty/error matrix for every role. Keep PARTIAL.

### WIRD-28 — PARTIAL (unchanged)

Artifact `17864888302` (`wird28-live-mascot-postdeploy-8c081c6a5f5fef0231ea14f59a982351cfea5107`):
- 36 captures: 3 roles × 2 themes × loading/empty/error × 390/1440.
- Exact production SHA and bundle matched; bundle HTTP 200; `productionWrites=0`, `productionDeletes=0`, `pageErrors=[]`.
- Its own `classification` is `live-production-code-with-client-side-read-only-fault-injection; not natural backend data and not owner approval`. Empty/error responses are injected into read-only RPCs. Do not use these states as natural backend evidence. Keep PARTIAL.

### Other relevant classifications

- WIRD-17: PARTIAL / BLOCKED-OWNER. No owner-assigned real class/session exists for the actual student/teacher journey; Quick Access screenshots are fixtures and do not substitute for it.
- WIRD-18 / P-3A-12: PARTIAL / BLOCKED-OWNER. The designated postponement session and explicit production-write approval are absent. No write or session creation was attempted.
- Nusuk: `parityStatus=not_signed_off`. Artifact `17865900255` contains four directional comparisons using official App Store/Google Play promotional assets, not raw in-app captures; no owner parity sign-off.
- Bottom Sheets passed for all three roles at 390/1440, including internal scrolling and visible bottom navigation. No price edits or Save actions occurred.

## 29-item map — exact delta

Baseline before #380: 19 proven / 7 partial / 3 blocked.

- #22: **PROVEN** — exact post-deploy authenticated GET 200 + linked teacher + local draft/remount baseline + zero writes.
- #14: **PARTIAL** — authenticated route/empty-state coverage improved; natural loading/error coverage incomplete.
- #28: **PARTIAL** — 36 visual captures pass, but empty/error remain client-side injected.
- #17: **PARTIAL / BLOCKED-OWNER** — no owner-assigned real class/session.
- #18: **PARTIAL / BLOCKED-OWNER** — P-3A-12 designated session and write authorization absent.
- #02, #16, #25: **BLOCKED** — unchanged.

Current map: **20 PROVEN / 6 PARTIAL / 3 BLOCKED**. No other item was reclassified. Nusuk remains `not_signed_off`.

## Artifact integrity

Downloaded artifact archive SHA-256 values:
- WIRD-22 `17865645564`: `485c30a645c6bd32937bdcb2b1cb960d8e3c874e80dcb00efcc85f1ef4b04b84`
- WIRD-28 `17864888302`: `31531f11e07d245fe9f9540d9d9837937b10afe3074f0d456e1f8daf8463d18d`
- Role/Mushaf `17865516462`: `309f1578935087db31739b2e0563a8fa4323c66f4624c2bd9eea4d6ca066f257`
- Nusuk comparison `17865900255`: `18d4065115db81916261a68d55b84d6677ea544453244f7e3ce35da2d6286ae6`

## Safety

No production writes/deletes, schema changes, migrations, secrets, price edits, account/session creation, or data cleanup. #200 and landing-page files were not touched.
