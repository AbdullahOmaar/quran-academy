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
    expect(find.textContaining('وِرد'), findsWidgets);
    expect(find.textContaining('لوحة الأدمن'), findsWidgets);
    expect(find.text('نظرة عامة'), findsWidgets);
    expect(find.text('الحلقات'), findsWidgets);
    expect(find.text('المزيد'), findsWidgets);
    expect(find.textContaining(appVersion), findsOneWidget);
  });
}
