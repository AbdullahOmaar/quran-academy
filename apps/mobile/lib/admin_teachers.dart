import 'package:flutter/material.dart';
import 'shell.dart';
import 'tokens.dart';

// Admin teacher management + content/ijaza review — mirror of web
// screens/AdminTeachers.tsx. Admin registers the teacher and reviews
// ijazat/clips before the profile is published.
class ReviewItem {
  ReviewItem(this.name, this.kind, this.status);
  final String name;
  final String kind;
  String status; // بانتظار المراجعة | معتمد | مرفوض
}

class AdminTeachersScreen extends StatefulWidget {
  const AdminTeachersScreen({super.key, this.inShell = true});
  final bool inShell;
  @override
  State<AdminTeachersScreen> createState() => _AdminTeachersState();
}

class _AdminTeachersState extends State<AdminTeachersScreen> {
  final items = [
    ReviewItem('الشيخ محمود حسن — فيديو تعريفي', 'مقطع', 'بانتظار المراجعة'),
    ReviewItem('الأستاذة سارة علي — إجازة شعبة', 'مستند', 'بانتظار المراجعة'),
    ReviewItem('الشيخ كريم سامي — عينة تلاوة', 'مقطع', 'معتمد'),
  ];

  Color _statusColor(String s) => switch (s) {
        'معتمد' => Tokens.success,
        'مرفوض' => Tokens.danger,
        _ => Tokens.warning,
      };

  @override
  Widget build(BuildContext context) {
    final body = ListView(padding: const EdgeInsets.all(24), children: [
      const Text('إدارة المحفّظين',
          style: TextStyle(fontSize: 28, color: Tokens.primary)),
      const SizedBox(height: 4),
      const Text('الأدمن ينشئ المحفّظ ويراجع إجازاته ومقاطعه قبل نشر صفحته',
          style: TextStyle(color: Tokens.muted)),
      const SizedBox(height: 24),
      Container(
        decoration: BoxDecoration(
          color: Colors.white,
          border: Border.all(color: Tokens.border),
          borderRadius: BorderRadius.circular(Tokens.radiusCard),
        ),
        padding: const EdgeInsets.all(24),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('مراجعة المحتوى والإجازات',
              style: TextStyle(fontSize: 20, color: Tokens.text)),
          for (final x in items)
            Container(
              padding: const EdgeInsets.symmetric(vertical: 14),
              decoration: const BoxDecoration(
                border:
                    Border(top: BorderSide(color: Tokens.border)),
              ),
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(x.name,
                        style: const TextStyle(
                            fontWeight: FontWeight.w600, color: Tokens.text)),
                    const SizedBox(height: 2),
                    Text('${x.kind} · ${x.status}',
                        style: TextStyle(
                            color: _statusColor(x.status), fontSize: 13)),
                    if (x.status == 'بانتظار المراجعة') ...[
                      const SizedBox(height: 12),
                      Row(children: [
                        SizedBox(
                          height: 40,
                          child: FilledButton(
                            onPressed: () =>
                                setState(() => x.status = 'معتمد'),
                            style: FilledButton.styleFrom(
                              backgroundColor: Tokens.interactive,
                              shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(
                                      Tokens.radiusButton)),
                            ),
                            child: const Text('اعتماد ونشر',
                                style:
                                    TextStyle(fontWeight: FontWeight.w600)),
                          ),
                        ),
                        const SizedBox(width: 8),
                        SizedBox(
                          height: 40,
                          child: OutlinedButton(
                            onPressed: () =>
                                setState(() => x.status = 'مرفوض'),
                            style: OutlinedButton.styleFrom(
                              foregroundColor: Tokens.text,
                              side:
                                  const BorderSide(color: Tokens.border),
                              shape: RoundedRectangleBorder(
                                  borderRadius: BorderRadius.circular(
                                      Tokens.radiusButton)),
                            ),
                            child: const Text('رفض'),
                          ),
                        ),
                      ]),
                    ],
                  ]),
            ),
        ]),
      ),
    ]);
    if (!widget.inShell) {
      return Directionality(
        textDirection: TextDirection.rtl,
        child: Scaffold(backgroundColor: Tokens.canvas, body: body),
      );
    }
    return WirdShell(role: 'أدمن', activeTab: 1, child: body);
  }
}
