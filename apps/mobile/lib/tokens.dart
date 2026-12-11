import 'package:flutter/material.dart';

// Design tokens — Gee Calm Premium Islamic SaaS, owner-approved 2026-12-10.
// Mirror of apps/web/src/tokens.ts (Quran.com palette merged 2026-12-10:
// interactive blue for interaction/navigation, navy for text, gold/green
// as Wird identity accents in badges only).
abstract final class Tokens {
  static const primary = Color(0xFF00163D);
  static const interactive = Color(0xFF0077D8);
  static const gold = Color(0xFFD1AD69);
  static const ivory = Color(0xFFF4F1E8);
  static const canvas = Color(0xFFF5F5F6);
  static const surface = Color(0xFFFFFFFF);
  static const border = Color(0xFFE4EAE5);
  static const text = Color(0xFF00163D);
  static const muted = Color(0xFF666666);
  static const success = Color(0xFF287A54);
  static const warning = Color(0xFFA96D20);
  static const danger = Color(0xFFC34C4C);
  static const radiusCard = 16.0;
  static const radiusButton = 10.0;
  static const spacingXs = 4.0;
  static const spacingSm = 8.0;
  static const spacingMd = 16.0;
  static const spacingLg = 24.0;
  // Web tokens.font.ui / tokens.font.quran, copied literally.
  static const fontUi = 'IBM Plex Sans Arabic';
  static const fontQuran = 'Amiri';
}
