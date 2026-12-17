# WIRD-024 — academic profile privacy and publication boundaries

Date: 2026-12-17
Repository: `AbdullahOmaar/quran-academy`
Base main: `144ca556f6d5aabb0b57bcb2c1243492a4edbbe0`
Branch: `feat/wird-024-profile-social-privacy-390`
Canonical source: `docs/product-review-2026-12-15.md`, WIRD-024.
Related existing work: OS-210 profile/social schema; WIRD-053..057 moderation/privacy migration and contract.
UI reference: `docs/ui-ux-reference-nusuk.md`.

## Audit findings

- WIRD-024 requires profile posts and videos to remain an academy profile feature, not a public social network, with clear privacy boundaries.
- `profile_posts` and `profile_videos` are academy-scoped and RLS-enabled. New content is inserted unpublished; a trigger prevents owners from publishing and leaves publication to academy admins.
- Published posts are intended for active members of the same academy; drafts are visible only to their owner and academy admin.
- The current `profile_videos_member_read` policy in the ordered WIRD-053..057 migration still allows every active academy member to select video rows without checking `is_published`. The client query filters unpublished videos for non-owners, but client filters are not an authorization boundary. A direct authenticated query can bypass that filter. This is a concrete RLS gap.
- `loadAcademyProfileSocial` already filters unpublished records for non-owners, and playlist rows show pending review. The introduction video does not expose its pending state, and the Social surface does not explain the audience/publication rule.
- `profile-social.mjs` already exercises student/teacher/admin fixture flows at 390px, but it does not prove JWT/RLS cross-account isolation. Fixture evidence must remain separate.
- Existing moderation is academy-admin scoped. Preserve it; do not add public access, a new social feed, or new navigation.

## One consolidated implementation batch

1. **RLS correction:** replace `profile_videos_member_read` with the same audience boundary as posts: academy admin OR owner OR published video plus active membership in that exact academy. Preserve academy isolation and current published-member audience.
2. **Database contract:** extend the existing ordered-migration communication contract to assert the video SELECT policy includes owner/admin access and requires `is_published` for other members; assert posts use the equivalent published/member boundary; assert no anon/public table privileges. Do not claim static policy inspection is a live JWT test.
3. **Client truth:** return the introduction video's `isPublished` state from `loadAcademyProfileSocial`; show the existing pending-review status for an owner's unpublished intro video. Never render an unpublished video on another member's profile.
4. **Privacy disclosure:** add concise Arabic/English explanatory copy inside the existing Social profile surface: drafts remain visible to the owner and academy admin; approved content is visible only to active members of the same academy. Do not invent an owner-only or public audience.
5. **Regression coverage:** add source/behavior assertions for intro pending state, non-owner published-only reads, same-academy audience copy, no public feed, and moderation boundaries. Extend the existing 390px profile-social journey only where it can verify the actual UI without claiming authenticated RLS proof.
6. **Release evidence:** run clean schema + ordered migration validation, exact-head build/check/GitGuardian, three-role fixture journey, Arabic/English × light/dark 390px, 1440px spot check, Bottom Sheet/nav geometry and live 390px post-deploy bundle parity.

## UI contract

- Reuse the existing profile page and social cards; no redesign or new top-level navigation.
- Reuse existing Wird/Nusuk-aligned components and typography.
- Compact create/edit actions stay closed by default and use the existing Bottom Sheet behavior above the persistent bottom navigation with internal scrolling. No full-screen modal; crowded editing remains a dedicated page.
- Keep Arabic/English and RTL/LTR behavior. No horizontal overflow at 390px.
- No raw backend errors for unavailable functionality; keep designed unavailable/Coming Soon states.
- Do not change dynamic admin-managed plans/prices or activate anything.

## Explicit boundaries / BLOCKED-OWNER

- The current documented audience is approved content → active members of the same academy; owner/admin can read drafts. Any request to narrow published videos to owner-only, introduce guardian access, or make content public is **BLOCKED-OWNER — Abdullah Omar** pending explicit policy decision. This batch preserves the documented audience.
- Authenticated live JWT/RLS proof with separate owner, member, admin and cross-academy identities is **BLOCKED-OWNER — Abdullah Omar** if owner-managed demo credentials are absent. Never impersonate through local storage or claim fixture roles as authenticated proof.
- No hosted Supabase mutation, secret/account change, service-role access, public feed, guardian role, external media upload, or unrelated schema work.
- No prices, packages, Quran text/corpus, scoring, or new feature activation.
- PR #200 remains untouched. Automatic Cloudflare Pages deployment remains enabled; no manual deployment.
- Do not invent WIRD-118+ labels or mutate external Ous task statuses; the canonical product-review item is WIRD-024.

## Execution and acceptance

- This plan is the first commit on the single execution branch before implementation.
- One branch and one PR only until merge/close; no stacked branches.
- Fix only the proven video RLS visibility gap and related pending-state/disclosure gap.
- SQL contract must fail if video SELECT becomes academy-member-wide for unpublished rows or if anonymous access is granted.
- Full exact-head CI must be green, including Build, Validate, GitGuardian, database schema, and seeded role journey.
- Squash merge only when all non-owner gates are green. Verify automatic Pages deployment on the exact merge SHA, exact live bundle parity, and live 390px page checks.
- Keep fixture proof, static SQL contract proof, and authenticated live proof distinct.
