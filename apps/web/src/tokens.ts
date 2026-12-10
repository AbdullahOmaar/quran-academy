// Design tokens — single source mirrored in Flutter (apps/mobile/lib/tokens.dart).
// QOS-007: no hand-written values inside components.
export const tokens = {
  color: {
    primary: '#102F2A',
    interactive: '#19483E',
    gold: '#D1AD69',
    ivory: '#F4F1E8',
  },
  radius: { card: 16, button: 12 },
  spacing: { xs: 4, sm: 8, md: 16, lg: 24 },
} as const;
