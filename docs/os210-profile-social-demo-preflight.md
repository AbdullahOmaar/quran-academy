# OS-210 — profile posts and video demo preflight

**Purpose:** keep the profile/social portion of the 2026-12-15 customer demo coherent, private by default, and honest about fixture versus live evidence.

**Scope:** acceptance and demo runbook only. No application code, migration execution, hosted data, account setup, media upload, or privacy-policy mutation is authorized by this document.

## Repository evidence reviewed on main

Base: `e763105f868d3dc6325c2a8b70b835100ee45b7a`.

- `supabase/migrations/20261214100000_os210_profile_social.sql` defines academy-scoped `profile_posts` and `profile_videos`, enables RLS, and provides authenticated policies for member reads and owner/admin writes.
- Published posts are readable by active academy members; owners can read their own posts, including unpublished ones; academy admins can read all.
- Video rows are academy/owner scoped and currently readable to active academy members, owners, and admins. This is academy-member visibility, not a public social network.
- `apps/web/scripts/profile-social.mjs` exercises student, teacher, and admin fixture routes at 390px; forms closed by default; post creation; invalid video URL rejection; intro video and playlist creation; privacy-enhanced YouTube embed normalization; and horizontal-overflow/player-ratio checks.
- The browser script uses the fixture role switch and seeded/local state. It does **not** prove real JWT/RLS behavior, cross-account privacy, durable database writes, or media ownership in the hosted academy project.

## Demo path (390px)

1. Open a student profile, then the Social section. Show the posts, introduction video, and playlist in the existing profile surface; do not add a new navigation item.
2. Keep all disclosure forms closed initially. Open only the relevant form when demonstrating a create action; on mobile these compact forms must remain Bottom Sheets, not permanently expanded panels.
3. Create one short, non-sensitive post using owner-approved demo text. Confirm it appears in the profile feed.
4. Show the invalid video URL error using a deliberately invalid example URL, then show the valid YouTube URL flow only if the owner has supplied an approved demo video.
5. Show the introduction player and playlist. Confirm the embed uses the privacy-enhanced YouTube host and remains 16:9 without horizontal overflow.
6. Repeat read-only views as teacher and admin. Do not imply fixture role switching is authenticated access control.

## Privacy and authorization acceptance

| Scenario | Expected behavior | Evidence required |
|---|---|---|
| Active member reads a published post | Visible within the same academy | Real authenticated account screenshot; no personal content |
| Owner reads own unpublished post | Visible to its owner only, plus academy admin | JWT/RLS test with two distinct owners |
| Non-member reads academy content | Denied | Negative RLS test |
| Member attempts to edit another owner's post/video | Denied | Negative update/delete RLS test |
| Admin moderates academy content | Allowed only within the admin's academy | Cross-academy negative test |
| Invalid/non-YouTube URL | Rejected; no iframe rendered | Existing fixture test plus malformed URL cases |
| Valid video embed | Privacy-enhanced host; no autoplay | Redacted 390px screenshot and DOM assertion |

**Important policy observation:** the current video read policy is intentionally academy-member-wide. If the owner expects videos to be owner-only or role-limited, that is a product/privacy decision and requires a separate reviewed policy change; do not silently narrow or broaden it before the demo.

## UI/UX guardrails

- Follow Nusuk's restrained hierarchy and spacing while retaining Wird's visual identity.
- Preserve the app bar: account photo, notifications, and language control.
- No guardian role, no filters, and no public social feed.
- Keep profile social content inside the existing profile page; do not create a duplicate navigation surface.
- Keep forms closed by default; compact create/edit forms use Bottom Sheets. If a workflow becomes crowded, move that workflow to a dedicated page rather than expanding the profile.
- Arabic and English labels, RTL/LTR, light/dark, and 390px are part of the review matrix.

## Owner-controlled prerequisites

- Owner approves the exact demo post text and a video URL suitable for public demonstration.
- Owner confirms the demo accounts and academy membership.
- Never commit credentials, private video URLs, student names, phone numbers, or real student content.
- Do not upload media or change visibility policies during this preflight.

## Safety boundary and current claim

This PR is documentation-only. Do not apply migrations, mutate hosted data/RLS/storage/auth, add secrets, merge, or deploy before the customer demo. Do not change workflow triggers.

The repository contains a profile/social schema contract and a fixture-driven 390px flow. Live cross-account RLS, durable writes, and owner-approved content remain unverified until tested with real authenticated accounts in the correct academy project.


## Role-scoped content contract — what each demo actor should see

This matrix describes the current documented policy, not a proposed policy change. If actual policy behavior differs, stop and record the mismatch; do not “fix” it during the demo.

| Actor / record | Published post | Unpublished post | Academy video row |
|---|---|---|---|
| Active member in same academy | Read | Own only | Read under current member-wide policy |
| Post/video owner | Read own | Read own | Read own |
| Academy admin | Read within own academy | Read within own academy | Read within own academy |
| Member of another academy | Denied | Denied | Denied |
| Anonymous visitor | No public access claimed | Denied | No public access claimed |

- Do not describe this surface as a public social network or assume that “profile” means publicly indexable.
- Do not infer media-file storage authorization from a readable video metadata row. Metadata visibility, embed URL validity, and access to the underlying media are separate checks.
- If the source is YouTube, use only the normalized privacy-enhanced embed host already supported by the app. Do not accept arbitrary iframe HTML, script URLs, or user-supplied embed markup.
- Do not add autoplay. Playback begins only from an explicit user action; provide a clear unavailable/error state if the external player cannot load.
- Keep video thumbnails and titles free of student-sensitive information. Redact identifiers in screenshots and logs.

## 390px profile presentation and form behavior

- Reuse the existing profile route and Social section. Posts, intro video, and playlist are sections within the existing page, not new top-level navigation.
- Use compact post cards with readable text hierarchy and restrained metadata. Do not introduce dense tables, carousels that hide privacy context, or an endless feed for the demo.
- A create/edit post or video action is a short focused task: open one named Bottom Sheet only after the user taps the action; keep it closed by default and provide one primary submit plus explicit cancel/close.
- If the form needs a long playlist editor, multiple media items, detailed moderation history, or multi-step visibility decisions, move that workflow to a dedicated page. Never stack Bottom Sheets or keep multiple forms expanded in the profile.
- Keep the selected content owner/profile context visible while editing. Closing and reopening a sheet must not silently switch the target profile.
- During save, disable duplicate submission and show pending state. Show “saved” only after the existing persistence path acknowledges success; a local optimistic card is not durable-write evidence.
- On 390px, check RTL and LTR, light and dark, keyboard-open and keyboard-closed states. No horizontal overflow; embed remains 16:9; controls respect safe areas and touch targets.

## Demo execution and evidence labels

1. Start with a read-only student profile and identify the academy context without displaying personal identifiers.
2. Show the published post list and the approved intro video/playlist. Do not create content unless the owner-approved demo text and URL are ready.
3. If demonstrating creation, open only the relevant closed-by-default Bottom Sheet, submit the approved non-sensitive content, and verify the result through a fresh authorized read. Mark the result as fixture or authenticated live evidence.
4. Show the invalid URL rejection with a synthetic invalid example that cannot resolve to a real student's content. Confirm no iframe/player is mounted.
5. Open the same profile as teacher and admin only to the extent those real accounts are authorized. Never use fixture role-switch evidence to claim cross-account RLS.
6. For cross-account checks, use two distinct authorized test identities in the same academy plus one identity outside the academy. Capture only pass/fail, role, academy scope, route, timestamp, and redacted record reference.

Each evidence record must carry exactly one provenance label: `FIXTURE_ONLY`, `AUTHENTICATED_LIVE_READ`, `AUTHENTICATED_LIVE_WRITE_READBACK`, or `RLS_NEGATIVE_TEST`. Include role, academy scope (redacted alias), route, viewport, locale/theme, timestamp, operation/record reference (redacted), expected outcome, observed outcome, and artifact path. Never merge fixture and live claims into one pass.

## Stop conditions and owner decisions

- Stop content creation if approved demo copy/video is unavailable; use the existing empty state rather than inventing real-looking student content.
- Stop cross-account claims if the session is fixture-switched, JWT identity is not independently established, or the academy scope is uncertain.
- Stop if a video policy appears broader/narrower than the documented current academy-member policy. Record the exact observation for owner review; do not mutate RLS or visibility.
- Stop if a save toast appears without a server-confirmed write/readback. Report it as UI feedback only.
- Owner alone decides whether academy videos remain member-visible or become owner/role-restricted. Any such change requires a separate policy review, negative tests, and explicit approval after the demo.
