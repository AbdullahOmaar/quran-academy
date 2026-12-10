import 'package:flutter/material.dart';
import 'tokens.dart';

const appVersion = '0.1.0';

void main() => runApp(const QuranAcademyApp());

// Flutter parity with web: dashboard, today halaqat, students (OS-173).
class QuranAcademyApp extends StatefulWidget {
  const QuranAcademyApp({super.key});
  @override
  State<QuranAcademyApp> createState() => _State();
}

class _State extends State<QuranAcademyApp> {
  int screen = 0;
  String tenant = 'أكاديمية أ';

  static const halaqat = [
    ('حلقة الفجر', 'الشيخ محمود حسن · سورة الملك · ٨ طلاب', '٤:٣٠ م'),
    ('حلقة النور', 'الأستاذة سارة إبراهيم · جزء عمّ · ١٢ طالبًا', '٦:٠٠ م'),
    ('حلقة الضحى', 'الشيخ كريم عادل · سورة يس · ١٠ طلاب', '٧:٣٠ م'),
  ];
  static const students = [
    ('يوسف أحمد', 'حلقة الفجر · الملك ١-١٥ · حضور ٩٤٪'),
    ('مريم خالد', 'حلقة النور · النبأ ١-٢٠ · حضور ٨٨٪'),
    ('عمر سامي', 'حلقة الفجر · الكهف ١-٢٥ · حضور ٧١٪'),
    ('فاطمة علي', 'حلقة الضحى · يس ١-٣٠ · حضور ٩٦٪'),
  ];

  @override
  Widget build(BuildContext context) {
    final pages = [
      ListView(padding: const EdgeInsets.all(16), children: [
        const Text('لوحة التحكم', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Tokens.primary)),
        const SizedBox(height: 12),
        Wrap(spacing: 12, runSpacing: 12, children: [
          for (final (label, value) in [('طلاب نشطون', '٦٦'), ('حلقات اليوم', '٣'), ('حضور اليوم', '٨٩٪'), ('تسميعات معتمدة', '٢٤')])
            Container(
              width: 150, padding: const EdgeInsets.all(16),
              decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(Tokens.radiusCard)),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(label, style: const TextStyle(color: Tokens.interactive)),
                Text(value, style: const TextStyle(fontSize: 32, fontWeight: FontWeight.bold, color: Tokens.primary)),
              ]),
            ),
        ]),
        const SizedBox(height: 16),
        const Text('يحتاج متابعة اليوم: عمر سامي — حضور ٧١٪', style: TextStyle(fontSize: 16, color: Tokens.primary)),
      ]),
      ListView(padding: const EdgeInsets.all(16), children: [
        Text('حلقات اليوم — $tenant', style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Tokens.primary)),
        for (final (name, detail, time) in halaqat)
          Card(child: ListTile(title: Text(name), subtitle: Text(detail), trailing: Text(time, style: const TextStyle(color: Tokens.gold, fontWeight: FontWeight.bold)))),
      ]),
      ListView(padding: const EdgeInsets.all(16), children: [
        const Text('المحفّظون', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Tokens.primary)),
        for (final (name, detail) in [('الشيخ محمود حسن', 'حلقة الفجر · ٨ طلاب · اليوم ٤:٣٠'), ('الأستاذة سارة إبراهيم', 'حلقة النور · ١٢ طالبًا · اليوم ٦:٠٠'), ('الشيخ كريم عادل', 'حلقة الضحى · ١٠ طلاب · اليوم ٧:٣٠')])
          Card(child: ListTile(title: Text(name), subtitle: Text(detail))),
      ]),
      ListView(padding: const EdgeInsets.all(16), children: [
        const Text('تسجيل تسميع', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Tokens.primary)),
        const SizedBox(height: 12),
        const Card(child: ListTile(title: Text('يوسف أحمد — الملك ١-١٥'), subtitle: Text('التقدير: ممتاز'))),
        Wrap(spacing: 8, children: [for (final g in ['ممتاز','جيد جدًا','جيد','يحتاج إعادة']) ChoiceChip(label: Text(g), selected: g == 'ممتاز', onSelected: (_) {})]),
        const SizedBox(height: 16),
        FilledButton(onPressed: () {}, child: const Text('اعتماد التسميع')),
      ]),
      ListView(padding: const EdgeInsets.all(16), children: [
        const Text('خريطة تقدم الحفظ', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Tokens.primary)),
        const SizedBox(height: 12),
        Wrap(spacing: 5, runSpacing: 5, children: [
          for (var i = 1; i <= 30; i++)
            Container(width: 30, height: 30, alignment: Alignment.center,
              decoration: BoxDecoration(color: i <= 9 ? Tokens.interactive : i <= 12 ? Tokens.gold : const Color(0xFFE9E2CF), borderRadius: BorderRadius.circular(6)),
              child: Text('$i', style: const TextStyle(color: Colors.white, fontSize: 11))),
        ]),
        const SizedBox(height: 12),
        const Text('٩ أجزاء متقنة · ٣ جارية · الباقي لم يبدأ', style: TextStyle(color: Tokens.interactive)),
        for (final (name, detail) in students)
          Card(child: ListTile(title: Text(name), subtitle: Text(detail))),
      ]),
      ListView(padding: const EdgeInsets.all(16), children: [
        const Text('أهلًا بك — متابعة يوسف أحمد', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Tokens.primary)),
        const Card(child: ListTile(title: Text('تقرير اليوم'), subtitle: Text('حضر حلقة الفجر وسمّع الملك ١-١٥ بتقدير ممتاز'))),
        const Card(child: ListTile(title: Text('ورد الغد'), subtitle: Text('حفظ جديد الملك ١٦-٢٠ · مراجعة الملك ١-١٥'))),
        const Card(child: ListTile(title: Text('تقدم الحفظ'), subtitle: Text('أتم ٩ أجزاء من ٣٠ — على المسار'))),
        const Card(child: ListTile(title: Text('اشتراك ديسمبر'), subtitle: Text('٣٠٠ ج.م مستحق ١٥ ديسمبر — بانتظار الدفع'))),
        FilledButton(onPressed: () {}, child: const Text('رفع إثبات دفع')),
        OutlinedButton(onPressed: () {}, child: const Text('إرسال ملاحظة للمحفّظ')),
      ]),
      ListView(padding: const EdgeInsets.all(16), children: [
        const Text('الطلاب', style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Tokens.primary)),
        for (final (name, detail) in students)
          Card(child: ListTile(title: Text(name), subtitle: Text(detail))),
      ]),
    ];

    return MaterialApp(
      debugShowCheckedModeBanner: false,
      home: Directionality(
        textDirection: TextDirection.rtl,
        child: Scaffold(
          backgroundColor: Tokens.ivory,
          appBar: AppBar(
            backgroundColor: Tokens.primary,
            title: const Text('وِرد — أكاديمية تحفيظ قرآن', style: TextStyle(color: Tokens.ivory)),
            actions: [
              DropdownButton<String>(
                value: tenant,
                dropdownColor: Tokens.primary,
                style: const TextStyle(color: Tokens.ivory),
                underline: const SizedBox(),
                items: const [
                  DropdownMenuItem(value: 'أكاديمية أ', child: Text('أكاديمية أ')),
                  DropdownMenuItem(value: 'أكاديمية ب', child: Text('أكاديمية ب')),
                ],
                onChanged: (v) => setState(() => tenant = v ?? tenant),
              ),
            ],
          ),
          body: Column(children: [
            Expanded(child: pages[screen]),
            const Padding(
              padding: EdgeInsets.all(8),
              child: Text('الإصدار $appVersion · بيانات تجريبية', style: TextStyle(fontSize: 12, color: Tokens.interactive)),
            ),
          ]),
          bottomNavigationBar: NavigationBar(
            selectedIndex: screen,
            onDestinationSelected: (i) => setState(() => screen = i),
            destinations: const [
              NavigationDestination(icon: Icon(Icons.dashboard), label: 'لوحة التحكم'),
              NavigationDestination(icon: Icon(Icons.groups), label: 'حلقات اليوم'),
              NavigationDestination(icon: Icon(Icons.person), label: 'المحفّظون'),
              NavigationDestination(icon: Icon(Icons.record_voice_over), label: 'التسميع'),
              NavigationDestination(icon: Icon(Icons.map), label: 'التقدم'),
              NavigationDestination(icon: Icon(Icons.family_restroom), label: 'ولي الأمر'),
              NavigationDestination(icon: Icon(Icons.school), label: 'الطلاب'),
            ],
          ),
        ),
      ),
    );
  }
}
