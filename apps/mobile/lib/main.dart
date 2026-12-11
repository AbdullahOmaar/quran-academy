import 'package:flutter/material.dart';
import 'admin_teachers.dart';
import 'demo.dart';
import 'home.dart';
import 'item10.dart';
import 'shell.dart';
import 'tokens.dart';

const appVersion = '0.1.0';

void main() => runApp(const QuranAcademyApp());

// Werd admin — Flutter parity with web admin (owner order 2026-12-10 20:01).
// Gee literally: canvas #F7F8F6, brand950 sidebar/drawer, cards 16, buttons 10,
// gold achievement only, mobile header 56 + bottom nav 68 + bottom sheet.
class QuranAcademyApp extends StatefulWidget {
  const QuranAcademyApp({super.key});
  @override
  State<QuranAcademyApp> createState() => _State();
}

class _State extends State<QuranAcademyApp> {
  int section = 0;
  String academy = 'أكاديمية أ';
  String query = '';
  final added = <int, List<String>>{};
  // Teacher media review parity: publish only when all required approved.
  final media = <(String, String, bool)>[
    ('الشيخ محمود حسن — فيديو تعريفي', 'فيديو تعريفي', false),
    ('الشيخ محمود حسن — تلاوة الملك ١-١٥', 'عينة تلاوة وأحكام', false),
    ('الأستاذة سارة علي — إجازة شعبة', 'إجازة', false),
    ('الشيخ كريم سامي — كل الميديا', 'إجازة وفيديو وتلاوة وطريقة شرح', true),
  ];

  static const sections = <(String, IconData, String, List<(String, String, String)>)>[
    ('نظرة عامة', Icons.dashboard_outlined, 'اليوم في لمحة', []),
    ('الأكاديميات', Icons.apartment_outlined, 'المستأجرون وخططهم', [
      ('أكاديمية أ', 'خطة النمو · ٦٦ طالبًا · فرعان', 'نشطة'),
      ('أكاديمية ب', 'خطة البداية · ٢٤ طالبًا · فرع واحد', 'نشطة'),
      ('محفّظ مستقل — الشيخ كريم', 'مساحة محفّظ · ١٨ طالبًا', 'تجريبي'),
    ]),
    ('الفروع', Icons.home_work_outlined, 'المواقع والقاعات', [
      ('الفرع الرئيسي', 'قاعتان · ٢ حلقة اليوم', 'يعمل'),
      ('فرع أونلاين', 'حصص حية · حلقة الضحى ٧:٣٠ م', 'يعمل'),
      ('فرع التجمع', 'يفتح يناير', 'قريبًا'),
    ]),
    ('العضويات والصلاحيات', Icons.key_outlined, 'الأدوار ونطاق كل عضو', [
      ('بودي', 'مالك · كل الفروع', 'نشط'),
      ('الشيخ محمود حسن', 'محفّظ · حلقاته فقط', 'نشط'),
      ('مساعد إداري', 'مساعد · قراءة داخل فرعه', 'نشط'),
      ('ولي أمر — يوسف ومريم', 'أبناؤه عبر أكاديميتين', 'نشط'),
    ]),
    ('الحلقات', Icons.groups_outlined, 'الجدول والسعة', [
      ('حلقة الفجر', 'الشيخ محمود · ٤:٣٠ م · قاعة ١ · ٨/١٢', 'اليوم'),
      ('حلقة النور', 'الأستاذة سارة · ٦:٠٠ م · قاعة ٢ · ١٢/١٢', 'مكتملة العدد'),
      ('حلقة الضحى', 'الشيخ كريم · ٧:٣٠ م · أونلاين · ١٠/١٥', 'اليوم'),
    ]),
    ('الطلاب', Icons.school_outlined, 'الملفات والخطط', [
      ('يوسف أحمد', 'حلقة الفجر · الملك ١-١٥ · حضور ٩٤٪', 'نشط'),
      ('مريم خالد', 'حلقة النور · النبأ ١-٢٠ · حضور ٨٨٪', 'نشطة'),
      ('عمر سامي', 'حلقة الفجر · الكهف ١-٢٥ · حضور ٧١٪', 'يحتاج متابعة'),
      ('فاطمة علي', 'حلقة الضحى · يس ١-٣٠ · حضور ٩٦٪', 'نشطة'),
    ]),
    ('المحفّظون', Icons.person_outline, 'الفريق والأحمال', [
      ('الشيخ محمود حسن', '٣ حلقات · ٢٦ طالبًا', 'متاح'),
      ('الأستاذة سارة إبراهيم', 'حلقتان · ٢٢ طالبًا', 'متاحة'),
      ('الشيخ كريم عادل', 'حلقتان · ١٨ طالبًا', 'أونلاين'),
    ]),
    ('التسميع', Icons.record_voice_over_outlined, 'اعتماد ومسودات', [
      ('يوسف أحمد', 'الملك ١-١٥ · ممتاز', 'معتمد'),
      ('مريم خالد', 'النبأ ١-٢٠ · بانتظار دورها', 'في الانتظار'),
      ('عمر سامي', 'الكهف ١-٢٥ · مسودة', 'مسودة'),
    ]),
    ('الحضور', Icons.fact_check_outlined, 'حضور وغياب اليوم', [
      ('حلقة الفجر', 'حضر ٨ من ٨', 'مكتمل'),
      ('حلقة النور', 'حضر ٩ من ١٢', 'جارٍ'),
      ('حلقة الضحى', 'لم تبدأ بعد · ٧:٣٠ م', 'لاحقًا'),
    ]),
    ('الماليات', Icons.payments_outlined, 'اشتراكات وفواتير', [
      ('اشتراكات ديسمبر', '٦١ مدفوعة من ٦٦ · ١٨٬٣٠٠ ج.م', '٩٢٪ محصّل'),
      ('متأخرات', '٥ أسر · متأخرة ٧ أيام', 'تذكير واتساب'),
      ('إثباتات دفع بانتظار التأكيد', '٣ إثباتات · ٩٠٠ ج.م', 'مراجعة'),
    ]),
    ('التقارير', Icons.bar_chart_outlined, 'حضور وتقدم ونمو', [
      ('الحضور الشهري', '٨٩٪ · +٣٪ عن نوفمبر', 'جاهز'),
      ('التسميعات المعتمدة', '٢٤ هذا الأسبوع', 'جاهز'),
      ('نمو الطلاب', '+٤ طلاب هذا الأسبوع', 'جاهز'),
    ]),
    ('إشراف الحصص الحية', Icons.live_tv_outlined, 'حضور حي بتدقيق', [
      ('حلقة الضحى — أونلاين', 'الشيخ كريم · تبدأ ٧:٣٠ م', 'مجدولة'),
      ('حصة تجريبية — طالب جديد', 'الأستاذة سارة · غدًا ٥:٠٠ م', 'مجدولة'),
      ('سجل إشراف الأمس', 'دخول مشرف موثق بالتدقيق', 'موثق'),
    ]),
    ('الإعدادات', Icons.settings_outlined, 'الهوية والتنبيهات', [
      ('هوية الأكاديمية', 'وِرد · عاجي وذهبي وأخضر هادئ', 'مفعلة'),
      ('تنبيهات واتساب', 'تقرير اليوم + تذكير اشتراك', 'مفعلة'),
      ('وضع عدم الاتصال', 'مسودات تسميع تُزامن لاحقًا', 'مفعل'),
    ]),
  ];

  Widget _card(Widget child) => Container(
        width: double.infinity,
        padding: const EdgeInsets.all(20),
        decoration: BoxDecoration(
          color: Colors.white,
          border: Border.all(color: Tokens.border),
          borderRadius: BorderRadius.circular(20),
        ),
        child: child,
      );

  Widget _row(String name, String detail, String status) => Padding(
        padding: const EdgeInsets.symmetric(vertical: 10),
        child: Row(children: [
          Expanded(
            child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text(name, style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold, color: Tokens.text)),
              Text(detail, style: const TextStyle(color: Tokens.muted, fontSize: 13)),
            ]),
          ),
          Chip(label: Text(status), backgroundColor: const Color(0xFFE9F4EE), side: BorderSide.none),
        ]),
      );

  Widget _overview() => ListView(padding: const EdgeInsets.all(16), children: [
        _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text('الخميس · $academy · الفرع الرئيسي',
              style: const TextStyle(color: Tokens.muted, fontSize: 13)),
          const SizedBox(height: 8),
          const Text('أهلًا بودي — حلقات اليوم ٤:٣٠ م',
              style: TextStyle(fontSize: 28, fontWeight: FontWeight.w600, color: Tokens.text)),
          const Text('٣ حلقات · ٣٠ طالبًا · مسودة تسميع بانتظار المزامنة · ٥ متأخرات',
              style: TextStyle(color: Tokens.muted, fontSize: 15)),
          const SizedBox(height: 16),
          const LinearProgressIndicator(value: 0.25, minHeight: 10, color: Tokens.interactive, backgroundColor: Color(0xFFE9EDEA)),
          const SizedBox(height: 6),
          const Row(mainAxisAlignment: MainAxisAlignment.spaceBetween, children: [
            Text('تقدم حلقة الفجر', style: TextStyle(color: Tokens.interactive)),
            Text('٢٥٪ · سمّع ٢ من ٨', style: TextStyle(fontWeight: FontWeight.bold, color: Tokens.text)),
          ]),
          const SizedBox(height: 14),
          Wrap(spacing: 8, children: [
            FilledButton(onPressed: () => setState(() => section = 4), child: const Text('حلقات اليوم')),
            OutlinedButton(onPressed: () => setState(() => section = 11), child: const Text('إشراف الحصة الحية')),
            OutlinedButton(onPressed: () => setState(() => section = 9), child: const Text('المتأخرات (٥)')),
          ]),
        ])),
        const SizedBox(height: 12),
        Wrap(spacing: 12, runSpacing: 12, children: [
          for (final (label, value, hint) in [
            ('طلاب نشطون', '٦٦', 'زاد ٤ هذا الأسبوع'),
            ('حلقات اليوم', '٣', 'واحدة أونلاين'),
            ('حضور اليوم', '٨٩٪', '١٧ من ٢٠ حتى الآن'),
            ('محصّل ديسمبر', '٩٢٪', '٥ متأخرات فقط'),
          ])
            SizedBox(
              width: 160,
              child: _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Text(label, style: const TextStyle(color: Tokens.muted)),
                Text(value, style: const TextStyle(fontSize: 30, fontWeight: FontWeight.w600, color: Tokens.text)),
                Text(hint, style: const TextStyle(color: Tokens.muted, fontSize: 13)),
              ])),
            ),
        ]),
        const SizedBox(height: 12),
        _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('يحتاج انتباهك اليوم', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w600, color: Tokens.text)),
          _row('عمر سامي — حضور ٧١٪', 'حلقة الفجر · متابعة مع ولي الأمر', 'يحتاج متابعة'),
          _row('٥ أسر متأخرة في الاشتراك', 'آخر تذكير واتساب أمس', 'تذكير'),
          _row('٣ إثباتات دفع بانتظار التأكيد', '٩٠٠ ج.م', 'مراجعة'),
        ])),
      ]);

  Widget _sectionPage() {
    final (label, _, hint, rows) = sections[section];
    final extra = (added[section] ?? []).map((n) => (n, 'أُضيف الآن — بانتظار الحفظ', 'جديد'));
    final visible = [...extra, ...rows].where((r) => r.$1.contains(query) || r.$2.contains(query)).toList();
    return ListView(padding: const EdgeInsets.all(16), children: [
      if (section == 9 || section == 10 || section == 11) ...[
        _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(
            section == 9 ? 'باقات ودفع ومستحقات محفّظين' : section == 10 ? 'تقارير تقدم وحضور وماليات' : 'حماية القاصرين وإشراف الجودة',
            style: const TextStyle(fontSize: 20, fontWeight: FontWeight.w600, color: Tokens.text),
          ),
          Text(
            section == 9
                ? 'باقات ودفع · رصيد حصص بسجل حركات وإلغاء قبل ١٢ ساعة يسترد وغياب بعذر تعويض · مستحقات مستحقة ٦٬٨٤٠ ج.م باعتماد صرف موثق'
                : section == 10
                    ? 'حضور ٨٩٪ · تسميعات معتمدة ٢٤ · تحصيل ٩٢٪ · اختبارات أجزاء وشهادات تصدر من الأدمن · تصدير CSV'
                    : 'إشراف حلقات أونلاين بتوكن Daily مؤقت والرابط الثابت بوابة لا إذن · دخول مشرف موثق بالتدقيق · حماية قاصرين وبلاغات للأدمن فورًا',
            style: const TextStyle(color: Tokens.muted),
          ),
        ])),
        const SizedBox(height: 16),
      ],
      if (section == 6) ...[
        _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('مراجعة ميديا المحفّظين والموافقة', style: TextStyle(fontSize: 20, fontWeight: FontWeight.w600, color: Tokens.text)),
          const Text('الصفحة لا تُنشر للطالب قبل اعتماد الإجازة والفيديو التعريفي وعينة التلاوة وطريقة الشرح.', style: TextStyle(color: Tokens.muted)),
          for (var i = 0; i < media.length; i++)
            ListTile(
              contentPadding: EdgeInsets.zero,
              leading: const Icon(Icons.play_circle_outline, color: Tokens.interactive),
              title: Text(media[i].$1),
              subtitle: Text('${media[i].$2} · ${media[i].$3 ? 'معتمد — منشور' : 'بانتظار المراجعة'}'),
              trailing: media[i].$3
                  ? const Chip(label: Text('معتمد'))
                  : FilledButton(
                      onPressed: () => setState(() => media[i] = (media[i].$1, media[i].$2, true)),
                      child: const Text('اعتماد'),
                    ),
            ),
        ])),
        const SizedBox(height: 16),
      ],
      _card(Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
        Text(label, style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w600, color: Tokens.text)),
        Text('$hint · $academy', style: const TextStyle(color: Tokens.muted)),
        const SizedBox(height: 14),
        TextField(
          onChanged: (v) => setState(() => query = v),
          decoration: InputDecoration(hintText: 'ابحث في $label', border: OutlineInputBorder(borderRadius: BorderRadius.circular(12))),
        ),
        for (final r in visible) _row(r.$1, r.$2, r.$3),
        if (visible.isEmpty) const Padding(padding: EdgeInsets.all(12), child: Text('لا نتائج مطابقة — جرّب كلمة أخرى.')),
        const SizedBox(height: 12),
        FilledButton(
          onPressed: () => setState(() => added[section] = ['بند جديد في $label', ...(added[section] ?? [])]),
          child: Text('إضافة في $label'),
        ),
      ])),
    ]);
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(fontFamily: Tokens.fontUi, useMaterial3: true),
      home: Directionality(
        textDirection: TextDirection.rtl,
        child: Scaffold(
          backgroundColor: Tokens.canvas,
          appBar: AppBar(
            backgroundColor: Colors.white,
            foregroundColor: Tokens.text,
            toolbarHeight: 56,
            elevation: 0,
            shape: const Border(bottom: BorderSide(color: Tokens.border)),
            title: const Text('وِرد — لوحة الأدمن', style: TextStyle(fontWeight: FontWeight.w600)),
            actions: [
              DropdownButton<String>(
                value: academy,
                underline: const SizedBox(),
                items: const [
                  DropdownMenuItem(value: 'أكاديمية أ', child: Text('أكاديمية أ')),
                  DropdownMenuItem(value: 'أكاديمية ب', child: Text('أكاديمية ب')),
                  DropdownMenuItem(value: 'كل الأكاديميات', child: Text('كل الأكاديميات')),
                ],
                onChanged: (v) => setState(() => academy = v ?? academy),
              ),
            ],
          ),
          drawer: Drawer(
            backgroundColor: Tokens.primary,
            child: ListView(children: [
              const DrawerHeader(child: Text('وِرد\nلوحة الأدمن', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w600, color: Colors.white))),
              ListTile(
                leading: const Icon(Icons.home_outlined, color: Color(0xFFCFE0D8)),
                textColor: const Color(0xFFCFE0D8),
                title: const Text('الصفحة الرئيسية'),
                onTap: () => Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const HomeScreen())),
              ),
              ListTile(
                leading: const Icon(Icons.search, color: Color(0xFFCFE0D8)),
                textColor: const Color(0xFFCFE0D8),
                title: const Text('اكتشف المحفظين'),
                onTap: () => Navigator.of(context).push(
                    MaterialPageRoute(builder: (_) => const DemoScreen())),
              ),
              ListTile(
                leading: const Icon(Icons.fact_check_outlined,
                    color: Color(0xFFCFE0D8)),
                textColor: const Color(0xFFCFE0D8),
                title: const Text('إدارة المحفّظين ومراجعة المحتوى'),
                onTap: () => Navigator.of(context).push(MaterialPageRoute(
                    builder: (_) => const AdminTeachersScreen())),
              ),
              for (final e in const [
                (Icons.menu_book_outlined, 'سجل وِردي', WirdLogScreen()),
                (Icons.event_available_outlined, 'حجز تجربة وتحديد مستوى',
                    TrialBookingScreen()),
                (Icons.account_balance_wallet_outlined, 'رصيدي وحجوزاتي',
                    BalanceScreen()),
                (Icons.notifications_outlined, 'إشعارات ولي الأمر',
                    GuardianNotificationsScreen()),
                (Icons.workspace_premium_outlined, 'تقاريري وشهاداتي',
                    ReportsCertificatesScreen()),
              ])
                ListTile(
                  leading: Icon(e.$1, color: const Color(0xFFCFE0D8)),
                  textColor: const Color(0xFFCFE0D8),
                  title: Text(e.$2),
                  onTap: () => Navigator.of(context).push(
                      MaterialPageRoute(builder: (_) => e.$3)),
                ),
              for (var i = 0; i < sections.length; i++)
                ListTile(
                  leading: Icon(sections[i].$2, color: const Color(0xFFCFE0D8)),
                  textColor: const Color(0xFFCFE0D8),
                  selectedTileColor: Tokens.interactive,
                  selectedColor: Colors.white,
                  title: Text(sections[i].$1),
                  selected: section == i,
                  onTap: () => setState(() { section = i; query = ''; }),
                ),
            ]),
          ),
          body: Column(children: [
            Expanded(child: section == 0 ? _overview() : _sectionPage()),
            const Padding(
              padding: EdgeInsets.all(8),
              child: Text('الإصدار $appVersion · بيانات تجريبية لحين ربط كل قسم بجدوله',
                  style: TextStyle(fontSize: 12, color: Tokens.muted)),
            ),
          ]),
          bottomNavigationBar: Column(mainAxisSize: MainAxisSize.min, children: [
            NavigationBar(
            height: 68,
            backgroundColor: Colors.white,
            indicatorColor: const Color(0xFFE9F4EE),
            selectedIndex: const [0, 4, 5, 9].contains(section) ? const [0, 4, 5, 9].indexOf(section) : 4,
            onDestinationSelected: (i) {
              if (i < 4) {
                setState(() { section = const [0, 4, 5, 9][i]; query = ''; });
              } else {
                showModalBottomSheet<void>(
                  context: context,
                  builder: (ctx) => SafeArea(
                    child: ListView(shrinkWrap: true, children: [
                      const Padding(padding: EdgeInsets.all(16), child: Text('كل الأقسام', style: TextStyle(fontSize: 19, fontWeight: FontWeight.w600, color: Tokens.text))),
                      for (var j = 0; j < sections.length; j++)
                        ListTile(
                          leading: Icon(sections[j].$2, color: Tokens.interactive),
                          title: Text(sections[j].$1),
                          selected: section == j,
                          onTap: () { Navigator.pop(ctx); setState(() { section = j; query = ''; }); },
                        ),
                    ]),
                  ),
                );
              }
            },
            destinations: const [
              NavigationDestination(icon: Icon(Icons.dashboard_outlined), label: 'نظرة عامة'),
              NavigationDestination(icon: Icon(Icons.groups_outlined), label: 'الحلقات'),
              NavigationDestination(icon: Icon(Icons.school_outlined), label: 'الطلاب'),
              NavigationDestination(icon: Icon(Icons.payments_outlined), label: 'الماليات'),
              NavigationDestination(icon: Icon(Icons.menu), label: 'المزيد'),
            ],
            ),
          ]),
        ),
      ),
    );
  }
}
