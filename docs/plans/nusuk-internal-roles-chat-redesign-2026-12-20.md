# Wird Academy — Nusuk internal workspace + Muse chat redesign

Date: 2026-12-20
Base: main @ 119b4e3b14e5698e7560665ef4478a74eb35f9f5
Branch: `redesign/nusuk-internal-roles-chat-2026-12-20`
Status: inspection and implementation plan; no application code changed in this commit.

## Goal

Reshape the authenticated student, teacher, and admin screens as one coherent Wird workspace using Nusuk's current navigation, hierarchy, surface, spacing, and light/dark interaction patterns. Reuse the existing React routes, AppShell, role navigation, cards, profile flows, shared Bottom Sheets, dynamic package catalogue, and data services. This is a focused redesign of the current application, not a rewrite.

Redesign scope is internal routes only. The approved public landing/home and public header are frozen and must remain byte-for-byte unchanged in their owning files.

## Reference review (2026-12-20)

### Nusuk

- Official current Google Play listing: https://play.google.com/store/apps/details?id=com.moh.nusukapp
- Publisher: Ministry of Hajj and Umrah; listing reports update 14 Dec 2026 and exposes eight current screenshots.
- Screenshot 1 was opened during inspection; the listing also exposes screenshots 2–8. Public imagery shows the current service-led visual system, with dark and light surfaces, restrained gold/green accents, and journey/service groupings.
- Canonical project adaptation contract: `docs/ui-ux-reference-nusuk.md`. Preserve Wird identity; borrow layout/interaction logic only, never Nusuk logos or brand assets.
- The four previously owner-supplied original Nusuk files (`nusuk-1.png`, `nusuk-2.png`, `nusuk-3.jpg`, `nusuk-app-combined.jpg`) are not present in the mounted workspace or repository tree. Do not claim pixel-level matching to those private images. The public official listing and existing canonical reference doc are the available evidence for this batch.

### Muse chat

- Official Meta Muse product page: https://ai.meta.com/muse
- Official Meta Help: https://www.meta.com/help/superintelligence/1331373868832401/
- Official App Store listing: https://apps.apple.com/us/app/muse-from-meta/id6760173601
- Apply only the conversation pattern: clear identity/header, chronological message stream, expressive but restrained message surfaces, readable inline content, and a persistent composer fixed at the bottom. Muse describes chat as a natural ongoing conversation. Do not copy Muse branding, avatar, color palette, or unrelated AI-agent features into Wird.

## Inspection findings

1. `apps/web/src/App.tsx` owns the existing student, teacher, admin and shared chat surfaces. Student and teacher chat use the existing `Chat` component and account-scoped Supabase message services; do not replace message persistence, read state, realtime subscription, or actor authorization.
2. `apps/web/src/lib/role-navigation.ts` is the canonical source for drawer and bottom-bar destinations. Keep one destination/action owner; no duplicate routes or parallel mutation entry points.
3. `apps/web/src/design-system.css` already owns semantic light/dark tokens, Alexandria interface typography, Amiri Quran typography, and existing surface colors. Keep these tokens as the single source; do not introduce a parallel palette or font family.
4. `apps/web/src/styles/02-role-overviews-and-shell.css` owns compact role cards, shell and drawer refinements. `styles/01-calendar-and-operations.css` owns the chat workspace layout and responsive containment.
5. The chat composer currently sits in a sticky flex child inside a bounded chat panel. It must become a persistent bottom composer while only the conversation region scrolls, with clearance for the persistent bottom navigation and device safe area.
6. `bottom-sheet-standard.css`, `main.tsx` form presentation policy, and `bottom-sheet-contract.test.mjs` already implement and protect the required Bottom Sheet contract. Reuse them; no replacement modal system.
7. `PlansAdmin.tsx` and `lib/sync-public.ts` read/write the admin-managed plan catalogue. Keep all displayed package prices, class counts, plan status and order sourced from this catalogue; do not hardcode or mutate owner-controlled values.
8. Existing visual/contract scripts include role navigation, role acceptance, responsive geometry, UI sweep, mobile hierarchy, Bottom Sheet matrix, pricing/Mushaf, localization/empty-state, and chat communication contracts.

## Design plan

### Compact token system

Reuse the existing semantic token values rather than minting new colors:

| Role | Light | Dark | Use |
|---|---|---|---|
| Page | `--page-bg` (existing light canvas token) | `--page-bg` (existing dark canvas token) | quiet workspace canvas |
| Surface | `--card-bg` (existing light surface token) | `--card-bg` (existing dark surface token) | main panels and cards |
| Raised | `--card-bg-raised` (existing light raised token) | `--card-bg-raised` (existing dark raised token) | active sheet, focused card |
| Text | `--card-text` (existing light text token) | `--card-text` (existing dark text token) | headings and primary copy |
| Muted | `--card-muted` (existing light muted token) | `--card-muted` (existing dark muted token) | secondary copy |
| Accent | existing Wird teal/green and gold tokens | semantic dark equivalents | primary action / small purposeful highlight |

Typography: Alexandria for all interface text; Amiri only for Quranic text and the existing Quran-specific treatment. Do not add another font download or change the approved type identity.

Spacing: preserve the existing 4px rhythm (4, 8, 12, 16, 24, 32px). Use 16–24px page breathing room on desktop and 12–16px on 390px mobile. Existing radii, elevation, focus, motion and stacking tokens remain authoritative.

### Internal role layout

Student / teacher / admin share the same visual grammar but keep role-specific content and authorization:

```text
AppShell (existing app bar + avatar-led drawer + persistent role nav)
└── Role workspace
    ├── concise page heading + context
    ├── one primary "next action" / next class
    ├── supporting role-owned records grouped by purpose
    └── contextual secondary actions (one canonical entry point)
```

At 390px: one readable column, no horizontal overflow, key action visible before secondary lists, no content hidden behind bottom navigation.
At 1440px: use the existing content bounds and deliberate 2-column groupings only where the information hierarchy supports them; avoid repeating equal-weight dashboard cards.

Cards: preserve the current Wird content and action semantics; reduce visual noise with clear title/value hierarchy, fine separators, consistent padding and semantic surface colors. A public/profile card opens the canonical profile; actions remain on their owning detail screen.

Dark mode: tune page, raised surfaces, borders, text, selected state and input contrast independently. Do not mechanically invert the light surface or hardcode unrelated colors.

### Chat (Muse conversation pattern, Wird identity)

- Keep the current student↔assigned-teacher thread and Supabase/realtime behavior.
- Compact contact header with the actual contact identity; no invented cartoon identity where a real profile image is available.
- Chronological message stream with distinct sender alignment and calm tonal bubbles; preserve sender, timestamp/read status and text direction.
- The conversation body is the only vertically scrolling region.
- Composer is fixed to the viewport bottom, above the persistent navigation and safe-area inset; it remains visible while the message history scrolls. On desktop it remains aligned to the chat content width without covering messages.
- Keep text send behavior and current maximum length. Do not add microphone/attachments unless a real working capability already exists.
- Empty, syncing, disconnected, and unavailable relationship states remain designed and localized; no raw technical error or fake "online" status.

### Forms and dormant features

- Keep the shared Bottom Sheet implementation. Short forms rise from the bottom, full width, internal content scroll, and finish at least 2px above the persistent bottom bar; the bar remains visible and interactive.
- Complex/crowded forms remain dedicated pages with a clear return path.
- All sheets stay closed by default; no duplicate action trigger.
- Any dormant or unimplemented feature must render the existing designed `قريبًا` state, never a raw exception or unsupported action.

### Dynamic packages

- Keep the admin-managed package catalogue as the only source of truth.
- Preserve the owner-provided active package values (8 classes / 40, 12 / 55, 16 / 70) exactly as stored; this batch must not change price, currency, class count, duration, service list, activation, or ordering.
- Student package display and consumption must continue reading the same records.

## Files in scope

- `apps/web/src/App.tsx` — chat presentation only (retain message data flow and existing role routes).
- `apps/web/src/design-system.css` — scoped semantic internal-workspace visual refinements; no public selectors.
- `apps/web/src/styles/02-role-overviews-and-shell.css` — role overview/card hierarchy and internal shell surfaces.
- `apps/web/src/styles/01-calendar-and-operations.css` — chat workspace geometry, scroll region and fixed composer.
- `apps/web/scripts/` — add/update focused contract tests and visual checks only where needed.
- `.github/workflows/live-production-role-mushaf.yml` — allow this branch through the existing PR-preview QA gate; no production deployment behavior is changed.
- This plan/evidence document.

Explicitly out of scope: public landing/home JSX and CSS, login/public funnel, Supabase schema/migrations/RLS, authentication/session identity, package data/values, Quran content, automatic deployment configuration, PR #200, and any publishing action by Boss.

## Validation and evidence

The first CI run caught the existing initial-CSS gzip budget (40,600 bytes): the initial redesign additions raised it above the hard cap. CSS was reduced on this same branch without changing the budget or skipping checks; the exact final head must still prove it is back under the cap.

1. Before first application-code edit, preserve this plan on the single branch.
2. Run targeted contracts: `role-navigation-contract`, `ui-sweep-contract`, `os-ux-mobile-hierarchy`, `responsive-geometry`, `bottom-sheet-contract`, `admin-pricing-mushaf-contract`, `wird-053-057-communication-contract`, and localization/empty-state contracts.
3. Run full `npm run check` and `npm run build`; never weaken or skip a check. Respect existing bundle budgets.
4. Run live/local Playwright evidence at 390px and 1440px for student, teacher and admin, with Arabic/English and light/dark coverage. Capture role overview, representative internal routes, chat with fixed composer, and Bottom Sheet geometry.
5. Verify the public homepage source files are unchanged in the PR diff.
6. Push once after local green. Re-run CI on the exact final PR head. Merge only when every required check is green.
7. Allow the automatic Cloudflare deployment to proceed. Verify the deployed commit/bundle separately, then inspect the live application at 390px and 1440px. Build, CI, deploy, and live checks are separate evidence gates; skipped is not passed.

## Acceptance criteria

- One branch from start through PR merge and closure.
- Approved public landing/home unchanged.
- Student, teacher and admin internal screens share one coherent Nusuk-derived Wird system in Arabic/English and light/dark.
- One canonical entry point per action; no redundant navigation steps.
- Muse-inspired conversation layout with a composer fixed at the bottom above persistent navigation.
- Shared Bottom Sheets preserve internal scroll and 2px navigation clearance; crowded forms use pages.
- Package values and source remain unchanged and admin-controlled.
- Dormant features show designed `قريبًا` states.
- No regression in authorization, chat persistence/realtime, role navigation, accessibility, responsive geometry or bundle budgets.
- Green exact-head checks, successful automatic deployment, and live proof at 390px and 1440px.

## Risks / constraints

- Original owner-supplied Nusuk screenshots are not mounted in the current workspace. The official public listing was inspected; screenshot-perfect comparison to the private set cannot be claimed until those exact assets are available.
- This batch does not need Supabase writes or migrations. Do not invoke Supabase or consume any "Allow once" approval; if a future task needs access, ask only for the narrow card(s) on project `xcgyepborwglivrmyyto`.
- No change to owner-controlled financial data or deployment controls.


## 2026-12-20 03:38 EET — root-cause correction plan (before edit)

The exact-head CI evidence on `7c55d4002e0e7b53875de9a36f6a394f0e5f04e3` showed student chat composer clearance +30.23px but teacher clearance -25.77px at 390px. The teacher route alone renders a 56px contact selector before the same chat panel. The fixed composer itself is correctly positioned at y=711..776 above the bottom navigation (top=776); the panel extends to y=736.77 because the teacher selector consumes 56px of the fixed-height message region.

**Single targeted fix:** at mobile widths only, reduce the teacher chat message region by 56px from the responsive mobile baseline when the contact selector exists. This keeps the teacher panel aligned with the student panel while preserving the fixed composer, scrollable messages, desktop geometry, message persistence, realtime, auth, routes, bottom navigation, and public pages.

**Acceptance:** rerun the authenticated student/teacher live role matrix. At 390px, require panelComposerClearance between -1px and 48px so neither overlap nor an excessive gap passes; at both 390px and 1440px require a fixed composer, message overflow auto, and bottom clearance 0..2px. Run the complete build/check and bottom-sheet matrix; preserve CSS budget 40,600 (must remain below the cap). No skipped check counts as passed. Merge only on exact-head green checks. The first 204px value left a 159.34px teacher gap versus 30.23px for the student, so the responsive-baseline-minus-56px rule avoids over-compression.
