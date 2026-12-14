# G7 — i18n, empty states, and cross-language consistency

## Canonical scope

1. Audit all student, teacher, and admin screens for user-facing text that remains hard-coded or falls back to Arabic while English is active.
2. Complete paired Arabic/English translations for labels, actions, status text, validation, helper copy, notifications, and empty states touched by the audit.
3. Keep document language and direction synchronized with the selected language (Arabic RTL, English LTR); preserve intentional LTR treatment for URLs, times, identifiers, and numeric values.
4. Standardize empty-state hierarchy and spacing across role pages and calendar/list surfaces. Empty states must explain what is empty and, where permitted, the next useful action.
5. Verify language switching after navigation and reload, including persisted preference and no mixed-language strings.
6. Add automated regression checks and 390px screenshots for Arabic, English, and dark mode across student, teacher, and admin journeys.

## Acceptance gates

- No missing translation keys or accidental fallback-to-Arabic strings in English mode on audited screens.
- No untranslated user-facing Arabic strings on audited English screens, and no accidental English copy on Arabic screens except approved product terms/identifiers.
- RTL/LTR direction and numeral/date formatting remain correct after switching language, navigation, and reload.
- Empty, loading, error, and populated states remain readable and consistent in light/dark themes.
- 390px layouts have no horizontal overflow or clipped primary actions.
- Exact-head CI green; artifact contains reviewable Arabic/English/dark 390px evidence.
- PR stays separate from G8 architecture/deduplication work.

## Guardrails

- No Supabase migrations or hosted project changes.
- No Cloudflare environment changes, publishing/unpause, new roles, or out-of-scope product features.
- Preserve existing demo accounts and workflows.
- Follow the established app shell and Nusuk visual reference; do not redesign unrelated surfaces.
