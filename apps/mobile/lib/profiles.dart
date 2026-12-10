import 'package:flutter/material.dart';
import 'tokens.dart';

// Role profiles — Flutter parity with web Profiles.tsx (Gee tokens).
class ProfilesScreen extends StatelessWidget {
  const ProfilesScreen({super.key});
  static const profiles = [
    ('صاحب الأكاديمية', 'بودي', 'مالك واحد · كل الفروع', 'أكاديمية أ وب'),
    ('المدير', 'مدير المركز', 'إدارة يومية بلا ملكية', '٧ حلقات نشطة'),
    ('المحفّظ', 'الشيخ محمود حسن', 'حلقاته فقط', '٣ حلقات · ٢٦ طالبًا'),
    ('الطالب', 'يوسف أحمد', 'حلقة الفجر · الملك ١-١٥', 'أتم ٩ أجزاء'),
    ('ولي الأمر', 'ولي أمر يوسف ومريم', 'أبناؤه عبر أكاديميتين', 'طفلان'),
  ];
  @override
  Widget build(BuildContext context) => Directionality(
        textDirection: TextDirection.rtl,
        child: Scaffold(
          backgroundColor: Tokens.canvas,
          body: ListView(padding: const EdgeInsets.all(16), children: [
            const Text('بروفايلات وِرد', style: TextStyle(fontSize: 28, color: Tokens.primary)),
            const Text('مالك واحد والباقي مستخدمون بأدوار', style: TextStyle(color: Tokens.muted, fontSize: 14)),
            for (final p in profiles)
              Container(
                margin: const EdgeInsets.only(top: 16), padding: const EdgeInsets.all(24),
                decoration: BoxDecoration(color: Tokens.surface, border: Border.all(color: Tokens.border),
                    borderRadius: BorderRadius.circular(Tokens.radiusCard)),
                child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                  CircleAvatar(radius: 32, backgroundColor: const Color(0xFFEAF3ED),
                      child: Text(p.$2[0], style: const TextStyle(color: Tokens.interactive, fontSize: 26, fontWeight: FontWeight.w700))),
                  const SizedBox(height: 14),
                  Text(p.$1, style: const TextStyle(color: Tokens.gold, fontWeight: FontWeight.w600, fontSize: 13)),
                  Text(p.$2, style: const TextStyle(fontSize: 20, color: Tokens.text)),
                  Text(p.$3, style: const TextStyle(color: Tokens.muted, fontSize: 14)),
                  Text(p.$4, style: const TextStyle(color: Tokens.interactive, fontWeight: FontWeight.w600)),
                ]),
              ),
          ]),
        ),
      );
}
