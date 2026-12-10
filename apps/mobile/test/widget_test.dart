import 'package:flutter_test/flutter_test.dart';
import 'package:quran_academy/main.dart';
import 'package:quran_academy/tokens.dart';
import 'package:flutter/material.dart';

void main() {
  test('tokens match web identity', () {
    expect(Tokens.primary, const Color(0xFF102F2A));
    expect(Tokens.gold, const Color(0xFFD1AD69));
  });

  testWidgets('shows academy title and version', (tester) async {
    await tester.pumpWidget(const QuranAcademyApp());
    expect(find.text('أكاديمية تحفيظ قرآن'), findsOneWidget);
    expect(find.textContaining(appVersion), findsOneWidget);
  });
}
