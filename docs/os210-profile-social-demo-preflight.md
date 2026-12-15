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
