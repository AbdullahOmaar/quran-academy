# Wird internal UI inventory and first-screen scaffold

**Status:** screen/component inventory and structural scaffold recorded. Visual sample implementation and owner approval are pending; no screenshot-derived styling is claimed.
**Visual reference:** owner reports four original Nusuk screenshots (`nusuk-1.png`, `nusuk-2.png`, `nusuk-3.jpg`, `nusuk-app-combined.jpg`) were uploaded in chat, but the actual image assets are not present in the currently accessible conversation or Library file index. Do not infer the screenshot palette, typeface, card geometry, spacing, or dark/light treatment until the image bytes are accessible. Existing app tokens are only the current baseline, not a claim of Nusuk visual fidelity.
**Public surface:** public landing/home, login entry and public site sections are out of this redesign scope and must remain unchanged.

## 1. Current route and screen ownership

The route source is the existing React Router tree in `apps/web/src/App.tsx`. Authenticated routes are nested under role-specific `AppShell` instances and `RoleRoute` / `RoleOutlet`. The same lesson route is nested under each role, but content remains role-gated by `SessionDetailPage`.

| Area | Current route / tab | Screen owner | Access intent |
|---|---|---|---|
| Student | `/student` | StudentPage overview | Student home |
| Student | `/student?tab=calendar` | StudentPage calendar | Own schedule |
| Student | `/student?tab=classes` | StudentPage classes | Own classes |
| Student | `/student?tab=journal` | StudentPage journal | Own Wird records |
| Student | `/student?tab=evaluations` | StudentPage evaluations | Own results |
| Student | `/student?tab=payments` | StudentPage payments | Own payment records |
| Student | `/student?tab=certificates` | StudentPage certificates | Own certificates |
| Student | `/student?tab=chat` | StudentPage chat | Account-scoped teacher conversation |
| Student | `/student/learning` | LearningModulesPage | Student learning |
| Student | `/student/session/:sessionId` | SessionDetailPage | Assigned student only |
| Teacher | `/teacher` | TeacherPage overview | Teacher home |
| Teacher | `/teacher?tab=calendar` | TeacherPage calendar | Assigned schedule |
| Teacher | `/teacher?tab=students` | TeacherPage students | Assigned students |
| Teacher | `/teacher?tab=student-evaluations` | TeacherPage evaluations | Teacher assessment workflow |
| Teacher | `/teacher?tab=postponements` | TeacherPage postponements | Reschedule requests |
| Teacher | `/teacher?tab=reviews` | TeacherPage reviews | Teacher review workflow |
| Teacher | `/teacher?tab=chat` | TeacherPage chat | Account-scoped conversations |
| Teacher | `/teacher/learning` | LearningModulesPage | Teacher learning tools |
| Teacher | `/teacher/session/:sessionId` | SessionDetailPage | Assigned teacher only |
| Admin | `/admin` | AdminPage overview | Admin home |
| Admin | `/admin?tab=plans` | PlansAdmin | Admin-managed dynamic plans/prices |
| Admin | `/admin?tab=placement` | PlacementRequestsAdmin | Placement requests |
| Admin | `/admin?tab=home-metrics` | HomeFunnelAdmin | Public funnel metrics |
| Admin | `/admin?tab=people` | AdminPage people | Member administration |
| Admin | `/admin?tab=groups` | AdminPage groups | Group administration |
| Admin | `/admin?tab=calendar` | AdminPage calendar | Academy schedule |
| Admin | `/admin?tab=sessions` | AdminPage sessions | Session operations, no teacher lifecycle writes |
| Admin | `/admin?tab=postponements` | AdminPage postponements | Reschedule decisions |
| Admin | `/admin?tab=records` | AdminPage records | Records review |
| Admin | `/admin?tab=notifications` | AdminPage notifications | Academy notifications |
| Admin | `/admin?tab=reports` | AdminPage reports | Reports |
| Admin | `/admin?tab=payments` | AdminPage payments | Payment administration |
| Admin | `/admin?tab=certificates` | AdminPage certificates | Certificate administration |
| Admin | `/admin?tab=chats` | AdminPage chats | Chat oversight |
| Admin | `/admin/learning` | LearningModulesPage | Admin learning oversight |
| Admin | `/admin/session/:sessionId` | SessionDetailPage | Read-only session detail |

Drawer and persistent bottom navigation are both derived from `apps/web/src/lib/role-navigation.ts`. A route path must have one canonical descriptor; drawer labels and primary-bar labels may differ without duplicating the destination.

## 2. Shared component inventory

| Layer | Existing source | Reuse rule |
|---|---|---|
| Root application / routing | `App.tsx` | Extend current routes and role shells only |
| Role shell / app bar / drawer / bottom nav | `App.tsx`, `02-role-overviews-and-shell.css` | One shell per authenticated role; drawer remains profile-led |
| Role navigation data | `lib/role-navigation.ts` | Single route descriptor for drawer and bottom bar |
| UI tokens and common fields/cards | `design-system.css` | Add semantic tokens; don't append parallel global styling |
| Role overview / cards | `02-role-overviews-and-shell.css`, `App.tsx` | Keep public home separate; don't clone role pages |
| Bottom Sheet | `bottom-sheet-standard.css`, existing disclosure/portal components | Use the shared sheet pattern, not another modal system |
| Profile editor | `App.tsx`, existing profile sheet | Reuse existing profile flow |
| Academic profile | `components/ProfileAcademicPanel.tsx` | One academic profile surface |
| Session details | `SessionDetailPage` in `App.tsx` | Shared route; content filtered by actor role and assignment |
| Teacher class actions | `TeacherQuickActions` in `App.tsx` | One teacher-only action surface |
| Meeting eligibility | `MeetingJoinControl`, `lib/sync.tsx`, server RPC | Keep join URL server-verified; no URL before eligibility |
| Icons | `lucide-react` | Existing outline icon set |
| Motion | `framer-motion` plus existing CSS transitions | Reuse existing dependency; respect reduced motion |
| Language | `i18n.ts`, `role-navigation.ts` | Central dictionary and RTL/LTR shell |
| Quran mark / reader | `WirdMushafMark.tsx`, `LiveMushafPanel` | Reuse; no parallel Mushaf component |
| Dynamic plans | `PlansAdmin.tsx`, `sync-public.ts`, public plan RPC | Existing admin-managed source only; no hardcoded prices |

## 3. Existing token inventory (baseline only; not screenshot-approved)

The current CSS already owns semantic light/dark palette and type scale. Preserve these existing tokens while waiting for the actual reference images; any values below describe the current app, not the final Nusuk target:

| Token family | Existing values / source |
|---|---|
| Light surfaces | `--wird-page: #f7f5ee`, `--wird-surface: #fffefa`, `--wird-raised: #ffffff`, `--wird-soft: #f1f5ef`, `--wird-field: #fffefa` |
| Light text and controls | `--wird-text: #193d3b`, `--wird-muted: #687a70`, `--wird-border: #e1e7df`, `--wird-focus: #087477` |
| Dark surfaces | `--wird-page: #111a26`, `--wird-surface: #182230`, `--wird-raised: #1d2a3a`, `--wird-soft: #202e3e`, `--wird-field: #202e3e` |
| Dark text and controls | `--wird-text: #edf2f7`, `--wird-muted: #a7b4c3`, `--wird-border: #304052`, `--wird-focus: #83c8ad` |
| UI typography | Alexandria; `--wird-font-xs: 12px`, `--wird-font-sm: 12px`, `--wird-font-md: 12px`, `--wird-font-lg: 14px`, `--wird-font-xl: 21px`, `--wird-font-2xl: 26px` |
| Weights | `--wird-font-weight-regular: 400`, `--wird-font-weight-medium: 600`, `--wird-font-weight-bold: 700` |
| Quranic typography | Amiri for Quranic text; Alexandria remains the interface family |
| Spacing target (documented; not emitted as CSS tokens under current bundle budget) | 4px rhythm: 4, 8, 12, 16, 24, 32px |
| Radius | `--wird-radius-sm..2xl`, `--wird-radius-pill` |
| Elevation | Existing `--ui-shadow` and card-shadow tokens remain the current baseline; no duplicate elevation layer added |
| Motion | Existing component transitions and `prefers-reduced-motion` rules remain the source of truth; no duplicate timing layer added |
| Layers | Existing Bottom Sheet, profile sheet, notification, and mobile-nav z-index values remain unchanged and are protected by contract tests |
| Existing fields | `--field-bg`, `--field-border`, `--field-focus`, `--field-ring`, `--field-disabled` |

Dark values are defined under `:root[data-theme="dark"]`; light values are defined on `:root` in `design-system.css`. The documented spacing/radius primitives are target scales only, not runtime CSS tokens; they do not assert screenshot fidelity. They will be promoted into runtime tokens only if the existing bundle budget can be preserved after visual sample consolidation. Existing elevation, motion, and stacking values are preserved rather than duplicated because CSS budget is constrained. The actual palette/type/card/spacing target must be extracted from the original Nusuk screenshots before visual rollout.

**Bundle gate:** previous work recorded a 333-byte CSS gzip overage from an earlier prototype; budgets remain unchanged. The current structural token addition must pass the existing production build/budget gates. If it fails, reduce or consolidate CSS at source rather than raising the budget or skipping the check.

## 4. Screen anatomy scaffold — not a visual design

This is the first internal screen's limited visual sample. It applies quiet semantic surfaces, rounded cards and a restrained gold separator, while preserving current typography, icon assets, app shell and behavior.

**Chosen sample surface:** the existing `SessionDetailPage` / `.lesson-detail-page`, because it already expresses the same domain screen for student, assigned teacher and read-only admin without introducing a new route. Its current hero, details/meeting region and role-specific body are the structural source; the sample work will refine that one existing surface first after screenshot comparison, not build a parallel screen.

```text
Existing AppShell
├── Existing app bar (identity / notification / language controls)
├── Existing role navigation (drawer + persistent bottom bar)
└── Existing route content
    ├── Screen heading slot
    │   ├── Screen title
    │   └── Optional concise context / date
    ├── Primary context slot
    │   └── The one item that answers “what needs attention now?”
    ├── Primary action slot
    │   └── One next action; no duplicate entry point elsewhere
    ├── Supporting content slot
    │   └── Existing role-owned records / lists / states
    └── Secondary actions slot
        └── Existing actions only; no parallel workflows
```

Scaffold constraints:
- Use the current route's existing screen owner; do not add a duplicate route or new navigation item.
- The same action must have one canonical entry point. If it belongs to a detail screen, other screens link to that detail rather than duplicating the action.
- Show one primary action for the screen. Secondary actions remain contextual and subordinate.
- Use real records and the existing loading/empty/error/«قريبًا» states; do not add invented sample business data.
- At 390px, content is a single readable column and never under the persistent navigation. At 1440px, use existing content bounds and grid primitives only after visual reference is approved.
- Keep Arabic RTL and English LTR, light and dark themes.
- Do not redesign the public landing/home in this phase.

## 5. Bottom Sheet interaction contract

Short forms:
- Closed by default.
- Trigger name clearly describes the form/action.
- Opens from the bottom, full viewport width.
- Backdrop is separate from the sheet and the body is locked while open.
- Sheet ends at least 2px above the persistent bottom navigation; the navigation remains visible and interactive.
- Long form content scrolls inside the sheet with contained overscroll.
- Escape/close path and focus behavior must remain keyboard/screen-reader accessible.
- No route-transition ancestor may redefine the fixed viewport containing block.

Crowded forms:
- Use a dedicated page instead of forcing a long or complex editor into a sheet.
- Page navigation must retain a clear return path and preserve draft state where already supported.

Existing contract sources:
- `apps/web/src/bottom-sheet-standard.css`
- `apps/web/scripts/bottom-sheet-contract.test.mjs`
- `apps/web/scripts/scenario-flow.mjs`
- `apps/web/scripts/role-bottom-sheet-matrix.mjs`

## 6. Navigation and one-entry-point rules

- `role-navigation.ts` remains the single canonical list of destinations for drawer and bottom bar.
- Do not add a second route for an existing action.
- Do not expose the same mutation from both a list card and a profile card. Cards may navigate to the canonical profile/detail; mutation controls stay on their owner screen.
- Teacher class cards are navigation-only and open the canonical `/teacher/session/:sessionId` detail. No raw Start/End mutations remain on list rows. The sole `TeacherQuickActions` placement is on the canonical lesson detail; teacher calendar cards only navigate there. Do not add another independent lifecycle control.
- Student sees own data; teacher sees assigned students/sessions; admin remains read-only in lesson detail for teacher/student lifecycle actions.
- Do not add a parent/guardian role or new global menu item.
- Do not alter the approved public home or public header.

## 7. Visual approval gate

The original Nusuk screenshots were supplied in this conversation. Compare the sample at 390px and 1440px in Arabic/English and light/dark, then request owner approval before extending this design system to any other internal screen. This sample is **not yet approved for rollout**.


## Responsive and form-presentation follow-up — 2026-12-28

- Preserve Nusuk as the ready UI/UX reference; this inventory does not authorize a new visual language or a public landing-page redesign.
- Responsive acceptance includes 375×812, 390×844 and 1440px for the accessibility and role Bottom Sheet matrices. The focused Bottom Sheet visual runs at both 375×812 and 390×844.
- OS-223 classification is content-based: short forms remain Bottom Sheets with contained internal scrolling and persistent, hit-testable navigation; dense group creation, class creation and plan editing use the full-page presentation, which may replace the mobile bottom navigation while open.
- Dynamic plan values continue to come only from admin-managed records. No hardcoded price fallback is introduced.
- This is a source/CI scope update; visual parity is not signed off. `parityStatus=not_signed_off` remains.


## Post-#462 evidence boundary — 2026-12-28

- Exact deployed baseline: `779d7b82dd7584525bcd01d984a7e4edc8df9303`; public post-deploy run [52393076884](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52393076884) passed.
- Public Home/Login evidence is available at 390px and 1440px. The public Home hero and dynamic admin-managed plan values were verified; the three role quick-access buttons were observed only and were not activated.
- The PR #462 CI role/accessibility and Bottom Sheet checks covered 375×812, 390×844 and 1440px. This is CI visual/geometry coverage, not a substitute for a real authenticated internal screen review.
- Internal authenticated Nusuk parity review at 390px remains unperformed because no owner-approved authenticated test session or online capture workstation was available in this batch. Do not mark any internal visual screen as passed or defect-free on the strength of public screenshots or local visual-only fixtures.
- Keep `parityStatus=not_signed_off`. No new measured tokens or original Nusuk in-app screen evidence were obtained. No public landing changes were made.
- The OS-223 form-presentation policy remains: compact forms use internally scrolling Bottom Sheets above the persistent navigation; dense group/class/plan editors use dedicated pages. Public prices remain admin-managed and dynamic.


## #461 → #462 deployment evidence chronology — 28 Dec 2026

- #461 merged to `553cf200b51f833825eb69d3eee6a94fee8b9189` at 21:55 Cairo. The earlier #461 PR proof described `99af6e9`, the pre-merge deployed base, and is not itself post-merge proof for 553cf.
- The exact 553cf production verification was later captured by #462 PR run [52389833939](https://github.com/AbdullahOmaar/quran-academy/actions/runs/52389833939), at 23:33 Cairo (about four minutes after the 23:30 closeout target): version/deployed SHA 553cf, live bundle HTTP 200, Home/Login at 390/1440, approved hero, dynamic 40/55/70 plans, three quick-access buttons visibility-only, zero raw errors/runtime errors/public mascot/production mutations.
- Therefore post-#461 proof was late relative to the target but was subsequently recorded before #462 merged. The later post-#462 proof on 779d7b82 is separately recorded above. Authenticated internal evidence remains out of scope and Nusuk stays not_signed_off.
