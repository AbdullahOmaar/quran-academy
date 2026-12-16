# Live demo — authenticated role proof and owner blocker

Historical evidence record, refreshed for the current release process. This document intentionally contains no demo passwords, user email addresses, or account identifiers.

## Safety boundary

- Canonical repository: `AbdullahOmaar/quran-academy`.
- Live Pages origin: `https://wirdacademy.pages.dev`.
- Authenticated production verification must use the existing owner-managed GitHub Actions secrets. Never paste credentials into chat, source control, fixtures, screenshots, or logs.
- Do not create users, reset/change passwords, change memberships/roles, seed production data, or impersonate a role to obtain evidence.
- Local demo/fixture journeys are not authenticated production evidence.

## Authenticated live blocker

The existing live workflow expects these six secret names:

- `LIVE_DEMO_STUDENT_EMAIL`
- `LIVE_DEMO_STUDENT_PASSWORD`
- `LIVE_DEMO_TEACHER_EMAIL`
- `LIVE_DEMO_TEACHER_PASSWORD`
- `LIVE_DEMO_ADMIN_EMAIL`
- `LIVE_DEMO_ADMIN_PASSWORD`

<badge>BLOCKED-OWNER</badge> Configure the six existing secrets in GitHub repository Settings → Secrets and variables → Actions. Do not create alternate credentials or place values in this repository.

Until configured and verified, report:
- Public home/login and anonymous 390px checks separately.
- CI fixture role journeys separately.
- Authenticated production roles as BLOCKED, not PASS.

## Authenticated 390px acceptance

For each of student, teacher and admin, require all of the following:

1. Use the owner-approved account through the secure Actions secrets.
2. Confirm a successful Supabase Auth token response and matching returned user identity.
3. Confirm the authorized role route: `/student`, `/teacher`, or `/admin`.
4. Confirm scoped live API data and a visibly rendered record.
5. Confirm profile/social and learning routes where relevant.
6. Verify Arabic RTL and English LTR, 390px width with no horizontal overflow, no page/console errors, and no raw provider messages or untranslated keys.
7. Save screenshots and JSON assertions per role/language.
8. Label fixture screenshots as fixtures; they cannot satisfy authenticated acceptance.

## Read-only demo data notes

Historical read-only inspection found active memberships for all three roles and populated assignment/session/profile-social tables. It did not prove that the client-side RLS view or authenticated UI rendered those rows. Historical demo sessions were explicitly labelled as demonstration data and had completed status; do not describe them as upcoming real lessons. No production data should be altered to improve a presentation.

## Public and fixture evidence

Public homepage checks, deployed-bundle checks, and CI fixture journeys are separate evidence classes. A successful deploy trigger is not proof of live parity. Record the exact deployed SHA and observed JS bundle, viewport, locale, overflow, and runtime-error result.

## Owner blockers and safe fallback

- `BLOCKED-OWNER: LIVE_DEMO_*` — six Actions secrets required for authenticated role proof. Safe fallback: public home and clearly labelled CI fixtures.
- `BLOCKED-OWNER: OS207_WORKER_SECRET` — do not invent or write a secret.
- `BLOCKED-OWNER: WIRD-061 payment gateway` — do not select or fabricate a provider.
- `BLOCKED-OWNER: WIRD-062 certificate wording/signature` — do not invent text or signature.
- `BLOCKED-OWNER: WIRD-071 monitoring provider` — keep the allowlisted local monitoring foundation; do not select a paid vendor.
- `BLOCKED-OWNER: canonical OS P-3A-12 URL` — attach only after exact record URL is confirmed.

## Presentation contingency

If authenticated access is blocked, use the public homepage and explain that role authentication is awaiting owner-managed credentials. If a live route or API fails, return to the last verified public screen. Do not seed records, impersonate roles, or describe fixture evidence as live.
