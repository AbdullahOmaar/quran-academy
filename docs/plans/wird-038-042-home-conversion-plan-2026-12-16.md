# WIRD-038..042 — Home conversion and trust batch 3 plan

Date: 2026-12-16
Repository: `AbdullahOmaar/quran-academy`
Branch: `feat/wird-038-042-home-conversion-2026-12-16`
Base: `1ad68151205903c32b4702b47ef1902c7432e332`

## Scope and acceptance

Implement one grouped homepage/product-conversion pass using the existing Wird/Nusuk design system. Keep one branch and one PR through merge and deployment. Preserve existing responsive shell, navigation, Bottom Sheet and notification patterns. No public web, Browser Use, TinyFish, secrets, or production data edits.

## Findings before implementation

- The current public homepage already has the approved 390px hero and a four-card feature grid, but those four cards are generic learning/schedule/journey/communication rather than the four actual academy services: Quran memorization, Tajweed and articulation, Noor Al-Bayan, and Arabic for non-native speakers.
- Public plan cards already call `loadAcademyPlans(true)`; the admin `PlansAdmin` already reads/writes `plans` with price, currency, billing mode, sessions, duration, services, features, active/featured and sort order. Existing public plans RPC and migrations exist. Do not hardcode prices or alter current amounts. Verify the source and provide a designed fallback when plans are not available rather than silently hiding the entire section.
- The current `LevelAssessment` is a client-only selector that displays a suggested starting point; it does not submit an assessment request or create an admin-reviewable record.
- The homepage currently has a trust line but no FAQ section or configured contact destination. Do not invent a phone number, WhatsApp URL, support email, testimonials, accreditation, or guarantees.
- Existing CI already captures the live homepage and login at 390px and the student/teacher/admin quick-access routes; reuse those checks and extend them for the new home sections and form states.

## Implementation plan

1. **WIRD-038 — four academy services**
   - Replace the generic four feature cards with explicit service cards: حفظ القرآن الكريم، أحكام التجويد ومخارج الحروف، نور البيان، العربية لغير الناطقين.
   - Provide Arabic and English labels/descriptions, using existing brand tokens, icon style and responsive grid. No new visual system.

2. **WIRD-039 — dynamic packages and prices**
   - Keep the current admin-managed `plans` source as the only source of truth.
   - Verify the public query returns active plans in configured order and renders current currency/billing/session/duration details.
   - Add an explicit, non-error designed state when no active plans are available. Never add fallback prices or mutate amounts.
   - Add contract coverage that public cards are driven by loaded plan rows, not constants.

3. **WIRD-040 — admin-reviewable placement request**
   - Convert the current client-only level selector into a short public request form (name, contact, selected starting level, optional note).
   - Persist requests through a dedicated least-privilege database path; admin can list and review/update status with reviewer and timestamp audit fields.
   - Enforce validation, length limits, rate limiting where feasible, RLS/role separation, and safe UI error messages. Do not expose raw database errors.
   - Do not collect sensitive data or claim a formal placement result; the user receives only a request acknowledgement pending academy review.

4. **WIRD-041 — trust, contact and FAQ**
   - Add concise FAQ answers based only on confirmed product behavior (how to start, services, assessment review, packages, parent/teacher follow-up, contact).
   - Add a contact call-to-action without fabricated contact details. If no owner-approved contact channel is configured, route to a clearly labeled in-app/contact-request path and record the missing destination as an owner decision.
   - Keep trust statements factual; no fabricated testimonials, accreditation, guarantees, or payment/security claims.

5. **WIRD-042 — privacy-preserving homepage funnel**
   - Add first-party, coarse aggregate events only: homepage view, login CTA, placement start/submit, FAQ open, and plan-card interaction.
   - Do not store names, emails, phone numbers, message text, raw URLs/query strings, IP-derived identifiers, persistent visitor IDs, cross-site IDs, cookies, fingerprinting, or ad pixels.
   - Keep analytics collection disabled unless the owner approves retention and privacy notice. Ship the event contract and tests with storage disabled by default; document the owner decision for retention/activation. No external analytics SDK.

## Validation

- `npm run build`
- `npm run check` including new service/plan/placement/FAQ/analytics contracts.
- Database schema validation: clean schema and ordered migration path, RLS tests for anon submit vs admin review/update, and least-privilege grants.
- CI 390px Arabic/English home and login screenshots; ensure no horizontal overflow, all four services, package state, placement request form, FAQ, and CTA visibility.
- Verify the production deployment is tied to the merged main SHA and capture the live 390px home/login/role screenshot evidence. A deploy-hook success alone is not live visual proof.

## Owner decisions recorded without blocking implementable work

- **Owner decision — contact destination:** approve the exact public support channel and its destination (WhatsApp URL, phone, or support email). Until then, do not invent or publish one.
- **Owner decision — analytics activation/retention:** approve whether aggregate funnel storage should be enabled and the retention window. Until approval, keep persistence disabled; only deterministic event contracts are shipped.
- **Owner decision — public placement wording:** approve any formal promise about response time, fee, or guaranteed level outcome. Until then, wording states that the request awaits academy review and makes no timing/price guarantee.
- **Owner decision — prices:** none required for this batch; current active admin-managed values remain authoritative and untouched.

## Explicit constraints

- One branch until merge/close; one PR for WIRD-038..042.
- No new prices or package defaults. No production data mutation.
- Keep feature failures user-friendly; unavailable future features must use designed “قريبًا” states, never raw errors.
- Existing Bottom Sheets remain viewport-bounded and internally scrollable above the persistent bottom navigation; long/complex flows remain full pages.
