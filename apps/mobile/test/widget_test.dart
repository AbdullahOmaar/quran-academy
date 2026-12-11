import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:quran_academy/admin_teachers.dart';
import 'package:quran_academy/demo.dart';
import 'package:quran_academy/main.dart';
import 'package:quran_academy/shell.dart';
import 'package:quran_academy/tokens.dart';

Future<void> loadFonts() async {
  final loader = FontLoader(Tokens.fontUi)
    ..addFont(rootBundle
        .load('assets/fonts/IBMPlexSansArabic-Regular.ttf'))
    ..addFont(
        rootBundle.load('assets/fonts/IBMPlexSansArabic-Medium.ttf'))
    ..addFont(
        rootBundle.load('assets/fonts/IBMPlexSansArabic-SemiBold.ttf'))
    ..addFont(rootBundle.load('assets/fonts/IBMPlexSansArabic-Bold.ttf'));
  await loader.load();
  final icons = FontLoader('MaterialIcons')
    ..addFont(rootBundle.load('fonts/MaterialIcons-Regular.otf'));
  await icons.load();
}

Widget app(Widget home) => MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(fontFamily: Tokens.fontUi, useMaterial3: true),
      home: home,
    );

void phone(WidgetTester tester) {
  tester.view.physicalSize = const Size(375, 812);
  tester.view.devicePixelRatio = 1;
  addTearDown(tester.view.reset);
}

void main() {
  setUpAll(loadFonts);

  test('tokens match web identity', () {
    expect(Tokens.primary, const Color(0xFF00163D));
    expect(Tokens.interactive, const Color(0xFF0077D8));
    expect(Tokens.gold, const Color(0xFFD1AD69));
    expect(Tokens.canvas, const Color(0xFFF5F5F6));
  });

  testWidgets('shows academy title, version and fixed player',
      (tester) async {
    phone(tester);
    await tester.pumpWidget(const QuranAcademyApp());
    expect(find.textContaining('وِرد'), findsWidgets);
    expect(find.textContaining('لوحة الأدمن'), findsWidgets);
    expect(find.text('نظرة عامة'), findsWidgets);
    expect(find.text('مشغل القرآن'), findsOneWidget);
    expect(find.textContaining(appVersion), findsOneWidget);
    await expectLater(find.byType(QuranAcademyApp),
        matchesGoldenFile('goldens/home_375.png'));
  });

  testWidgets('teacher search and six-chip service filter', (tester) async {
    phone(tester);
    await tester.pumpWidget(app(const DemoScreen()));
    expect(find.text('ابحث عن محفّظك'), findsOneWidget);
    for (final s in ['الكل', ...services]) {
      expect(find.text(s), findsWidgets, reason: s);
    }
    expect(find.text('الشيخ محمود حسن'), findsOneWidget);
    await tester.tap(find.text('نور البيان').first);
    await tester.pump();
    expect(find.text('الأستاذة سارة علي'), findsOneWidget);
    expect(find.text('الشيخ محمود حسن'), findsNothing);
    await tester.tap(find.text('الكل'));
    await tester.pump();
    await tester.enterText(find.byType(TextField), 'كريم');
    await tester.pump();
    expect(find.text('الشيخ كريم سامي'), findsOneWidget);
    expect(find.text('الأستاذة سارة علي'), findsNothing);
    await tester.enterText(find.byType(TextField), '');
    await tester.pump();
    await expectLater(
        find.byType(DemoScreen), matchesGoldenFile('goldens/teachers_375.png'));
  });

  testWidgets('teacher profile: video, ijaza, clip, booking',
      (tester) async {
    phone(tester);
    await tester.pumpWidget(app(const DemoScreen()));
    await tester.tap(find.text('احجز جلسة').first);
    await tester.pumpAndSettle();
    expect(find.text('الشيخ محمود حسن'), findsOneWidget);
    expect(find.text('فيديو تعريفي'), findsOneWidget);
    expect(find.text('الإجازات'), findsOneWidget);
    expect(find.text('إجازة حفص عن عاصم'), findsWidgets);
    expect(find.text('مقطع القراءة والأحكام'), findsOneWidget);
    await expectLater(find.byType(TeacherProfileScreen),
        matchesGoldenFile('goldens/teacher_profile_375.png'));
    await tester.drag(find.byType(ListView).last, const Offset(0, -500));
    await tester.pumpAndSettle();
    await tester.tap(find.text('احجز جلسة'));
    await tester.pump();
    expect(find.textContaining('تم استلام طلب الحجز'), findsOneWidget);
  });

  testWidgets('admin review: approve and reject', (tester) async {
    phone(tester);
    await tester.pumpWidget(app(const AdminTeachersScreen()));
    expect(find.text('إدارة المحفّظين'), findsOneWidget);
    expect(find.text('مراجعة المحتوى والإجازات'), findsOneWidget);
    await expectLater(find.byType(AdminTeachersScreen),
        matchesGoldenFile('goldens/admin_teachers_375.png'));
    await tester.tap(find.text('اعتماد ونشر').first);
    await tester.pump();
    expect(find.text('مقطع · معتمد'), findsWidgets);
    await tester.tap(find.text('رفض').first);
    await tester.pump();
    expect(find.text('مستند · مرفوض'), findsOneWidget);
  });

  testWidgets('shell: flat top nav tabs and fixed player toggle',
      (tester) async {
    phone(tester);
    await tester.pumpWidget(app(const WirdShell(
      child: Center(child: Text('محتوى')),
    )));
    expect(find.text('وِرد أكاديمي'), findsOneWidget);
    for (final t in WirdShell.tabsFor('طالب')) {
      expect(find.text(t), findsOneWidget, reason: t);
    }
    expect(find.text('مشغل القرآن'), findsOneWidget);
    expect(find.text('سورة البقرة · اختر القارئ'), findsOneWidget);
    await tester.tap(find.byIcon(Icons.play_arrow));
    await tester.pump();
    expect(find.byIcon(Icons.pause), findsOneWidget);
    await expectLater(
        find.byType(WirdShell), matchesGoldenFile('goldens/shell_375.png'));
  });
}
