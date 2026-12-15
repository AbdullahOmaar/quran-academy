# Group 3 — Desktop / English evidence

**Status:** PASS for the captured desktop English matrix, reconfirmed on PR #133. This is browser-preview evidence, not an authenticated production-user audit.

## Source and reproducibility

- Canonical repository: `AbdullahOmaar/quran-academy`
- Latest exact-head CI run: [#49429142708](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49429142708) (PR #133 head `8f4ab48727addc13854f54bbe429be00f8087651`, PASS)\n- Latest artifact: `responsive-profile-visual-proof` (artifact ID `16829376708`)\n- Earlier baseline CI run: [#49416977142](https://github.com/AbdullahOmaar/quran-academy/actions/runs/49416977142)
- Artifact: `pr129-mobile-desktop-matrix-proof` (artifact ID `16822430726`)
- Captured app origin: `http://127.0.0.1:4173`
- Viewport: 1440 × 1000
- Language/direction: `lang=en`, `dir=ltr`, `bodyDir=ltr`

## Coverage and assertions

15 role-route captures were produced:

- Student (4): calendar, learning, overview, profile
- Teacher (5): calendar, learning, overview, profile, students
- Admin (6): calendar, groups, learning, overview, people, reports

All 15 captures passed the recorded assertions. The current G3 browser contract additionally requires the desktop side navigation to be visibly rendered and the in-screen menu control to exist on every captured role route:

- viewport, document, and body width are 1440px
- app bar exposes exactly 3 controls in the required order: profile, notifications, language
- no forms are left open by default (`openForms=0`)
- no runtime errors (`runtimeErrors=[]`)
- English document language and LTR direction are set at both document and body level

The screenshot set is included in the source CI artifact. The artifact also contains the mobile localization matrix: 124 route/theme/language captures (31 routes × 2 languages × 2 themes), with zero missing shell elements, overflowing fields, horizontal overflow, or open forms. Arabic text found on English screens was classified as user identity/data, roster/group content, Quran references, or user-entered notes—not static navigation, controls, or system labels.

## Acceptance boundary

This proves the captured 1440px desktop English routes and the recorded mobile localization matrix in the CI preview. It does **not** prove a fully authenticated production route audit or live-user data isolation. Those remain separate G1 acceptance items and must not be inferred from this artifact.

## Design constraints retained

- Nusuk remains the UI/UX reference; no independently invented visual system.
- App bar is limited to profile photo, notifications, and language.
- Forms closed by default.
- Guardian/parent role remains cancelled.
- Filters remain disabled.
- No live-demo secrets or credentials were added or required for this proof.
