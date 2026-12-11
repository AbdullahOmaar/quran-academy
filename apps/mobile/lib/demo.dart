import 'package:flutter/material.dart';
import 'shell.dart';
import 'tokens.dart';

// Teacher discovery + profile — mirror of web screens/Demo.tsx.
// Approved teachers only (admin registers and approves before publishing);
// services and demo teachers copied literally from the web.
// Six services exactly as web SERVICES (main da7bbd5).
const services = [
  'تحفيظ',
  'أحكام',
  'مخارج',
  'تطبيق عملي',
  'نور البيان',
  'عربية للأعاجم',
];

class WirdTeacher {
  const WirdTeacher(this.name, this.services, this.ijaza, this.mode);
  final String name;
  final List<String> services;
  final String ijaza;
  final String mode;
}

const demoTeachers = [
  WirdTeacher('الشيخ محمود حسن', ['تحفيظ', 'تطبيق عملي'],
      'إجازة حفص عن عاصم', 'فردي وجماعي'),
  WirdTeacher('الأستاذة سارة علي', ['نور البيان', 'أحكام', 'مخارج'],
      'إجازة شعبة', 'فردي'),
  WirdTeacher('الشيخ كريم سامي', ['عربية للأعاجم', 'تحفيظ'],
      'إجازة ورش', 'جماعي'),
];

class DemoScreen extends StatefulWidget {
  const DemoScreen({super.key, this.inShell = true});
  final bool inShell;
  @override
  State<DemoScreen> createState() => _DemoScreenState();
}

class _DemoScreenState extends State<DemoScreen> {
  String filter = 'الكل';
  String query = '';

  List<WirdTeacher> get shown => demoTeachers
      .where((t) => filter == 'الكل' || t.services.contains(filter))
      .where((t) =>
          query.isEmpty ||
          t.name.contains(query) ||
          t.services.any((s) => s.contains(query)) ||
          t.ijaza.contains(query))
      .toList();

  Widget _videoBlock() => Container(
        height: 150,
        decoration: BoxDecoration(
            color: Tokens.primary, borderRadius: BorderRadius.circular(12)),
        alignment: Alignment.center,
        child: const Row(mainAxisSize: MainAxisSize.min, children: [
          Icon(Icons.play_arrow, color: Tokens.gold, size: 22),
          SizedBox(width: 6),
          Text('فيديو تعريفي',
              style: TextStyle(color: Tokens.gold, fontSize: 18)),
        ]),
      );

  Widget _teacherCard(WirdTeacher t) => Container(
        decoration: BoxDecoration(
          color: Colors.white,
          border: Border.all(color: Tokens.border),
          borderRadius: BorderRadius.circular(Tokens.radiusCard),
        ),
        padding: const EdgeInsets.all(24),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          _videoBlock(),
          const SizedBox(height: 16),
          Text(t.name,
              style: const TextStyle(fontSize: 20, color: Tokens.text)),
          const SizedBox(height: 4),
          Text('${t.ijaza} · محفّظ معتمد',
              style: const TextStyle(
                  color: Tokens.gold,
                  fontWeight: FontWeight.w600,
                  fontSize: 13)),
          const SizedBox(height: 8),
          Text('${t.services.join(' · ')} · حلقات ${t.mode}',
              style: const TextStyle(color: Tokens.muted, fontSize: 14)),
          const SizedBox(height: 4),
          const Text('مقطع صوتي يوضح القراءة والأحكام وطريقة الشرح',
              style: TextStyle(color: Tokens.muted, fontSize: 14)),
          const SizedBox(height: 16),
          SizedBox(
            width: double.infinity,
            height: 44,
            child: FilledButton(
              onPressed: () => Navigator.of(context).push(MaterialPageRoute(
                  builder: (_) => TeacherProfileScreen(teacher: t))),
              style: FilledButton.styleFrom(
                backgroundColor: Tokens.interactive,
                shape: RoundedRectangleBorder(
                    borderRadius:
                        BorderRadius.circular(Tokens.radiusButton)),
              ),
              child: const Text('احجز جلسة',
                  style: TextStyle(fontWeight: FontWeight.w600)),
            ),
          ),
        ]),
      );

  @override
  Widget build(BuildContext context) {
    final body = ListView(padding: const EdgeInsets.all(24), children: [
      const Text('ابحث عن محفّظك',
          style: TextStyle(fontSize: 28, color: Tokens.primary)),
      const SizedBox(height: 4),
      const Text('محفّظون معتمدون من إدارة الأكاديمية فقط',
          style: TextStyle(color: Tokens.muted)),
      const SizedBox(height: 18),
      TextField(
        onChanged: (v) => setState(() => query = v.trim()),
        decoration: InputDecoration(
          hintText: 'ابحث بالاسم أو الخدمة أو الإجازة',
          prefixIcon: const Icon(Icons.search, color: Tokens.muted),
          filled: true,
          fillColor: Colors.white,
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(Tokens.radiusButton),
            borderSide: const BorderSide(color: Tokens.border),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(Tokens.radiusButton),
            borderSide: const BorderSide(color: Tokens.border),
          ),
        ),
      ),
      const SizedBox(height: 18),
      Wrap(spacing: 8, runSpacing: 8, children: [
        for (final s in ['الكل', ...services])
          ChoiceChip(
            label: Text(s),
            selected: filter == s,
            showCheckmark: false,
            selectedColor: Tokens.interactive,
            backgroundColor: Colors.white,
            side: const BorderSide(color: Tokens.border),
            labelStyle: TextStyle(
                color: filter == s ? Colors.white : Tokens.text),
            onSelected: (_) => setState(() => filter = s),
          ),
      ]),
      const SizedBox(height: 24),
      for (final t in shown) ...[
        _teacherCard(t),
        const SizedBox(height: 24),
      ],
      if (shown.isEmpty)
        const Text('لا محفّظين مطابقين — جرّب خدمة أو كلمة أخرى.',
            style: TextStyle(color: Tokens.muted)),
    ]);
    if (!widget.inShell) {
      return Directionality(
        textDirection: TextDirection.rtl,
        child: Scaffold(backgroundColor: Tokens.canvas, body: body),
      );
    }
    return WirdShell(activeTab: 1, child: body);
  }
}

// Teacher profile: intro video, ijazat, recitation clip, booking.
class TeacherProfileScreen extends StatefulWidget {
  const TeacherProfileScreen({super.key, required this.teacher});
  final WirdTeacher teacher;
  @override
  State<TeacherProfileScreen> createState() => _TeacherProfileState();
}

class _TeacherProfileState extends State<TeacherProfileScreen> {
  bool clipPlaying = false;
  bool booked = false;

  @override
  Widget build(BuildContext context) {
    final t = widget.teacher;
    return WirdShell(
      activeTab: 1,
      child: ListView(padding: const EdgeInsets.all(24), children: [
        Align(
          alignment: AlignmentDirectional.centerStart,
          child: TextButton.icon(
            onPressed: () => Navigator.of(context).maybePop(),
            icon: const Icon(Icons.arrow_back, color: Tokens.interactive),
            label: const Text('رجوع للمحفّظين',
                style: TextStyle(color: Tokens.interactive)),
          ),
        ),
        Container(
          height: 200,
          decoration: BoxDecoration(
              color: Tokens.primary, borderRadius: BorderRadius.circular(12)),
          alignment: Alignment.center,
          child: const Row(mainAxisSize: MainAxisSize.min, children: [
            Icon(Icons.play_arrow, color: Tokens.gold, size: 24),
            SizedBox(width: 6),
            Text('فيديو تعريفي',
                style: TextStyle(color: Tokens.gold, fontSize: 20)),
          ]),
        ),
        const SizedBox(height: 20),
        Text(t.name,
            style: const TextStyle(fontSize: 26, color: Tokens.text)),
        const SizedBox(height: 4),
        Text('${t.ijaza} · محفّظ معتمد',
            style: const TextStyle(
                color: Tokens.gold,
                fontWeight: FontWeight.w600,
                fontSize: 14)),
        const SizedBox(height: 12),
        Wrap(spacing: 8, runSpacing: 8, children: [
          for (final s in t.services)
            Chip(
              label: Text(s),
              backgroundColor: Tokens.ivory,
              side: const BorderSide(color: Tokens.border),
              labelStyle: const TextStyle(color: Tokens.text),
            ),
          Chip(
            label: Text('حلقات ${t.mode}'),
            backgroundColor: Colors.white,
            side: const BorderSide(color: Tokens.border),
            labelStyle: const TextStyle(color: Tokens.muted),
          ),
        ]),
        const SizedBox(height: 20),
        Container(
          decoration: BoxDecoration(
            color: Colors.white,
            border: Border.all(color: Tokens.border),
            borderRadius: BorderRadius.circular(Tokens.radiusCard),
          ),
          padding: const EdgeInsets.all(16),
          child: Row(children: [
            InkWell(
              onTap: () => setState(() => clipPlaying = !clipPlaying),
              customBorder: const CircleBorder(),
              child: Container(
                width: 44,
                height: 44,
                decoration: const BoxDecoration(
                    color: Tokens.interactive, shape: BoxShape.circle),
                alignment: Alignment.center,
                child: Icon(clipPlaying ? Icons.pause : Icons.play_arrow,
                    color: Colors.white, size: 22),
              ),
            ),
            const SizedBox(width: 14),
            const Expanded(
              child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('مقطع القراءة والأحكام',
                        style: TextStyle(
                            fontWeight: FontWeight.w600, color: Tokens.text)),
                    Text('مقطع صوتي يوضح القراءة والأحكام وطريقة الشرح',
                        style: TextStyle(color: Tokens.muted, fontSize: 13)),
                  ]),
            ),
          ]),
        ),
        const SizedBox(height: 16),
        Container(
          decoration: BoxDecoration(
            color: Colors.white,
            border: Border.all(color: Tokens.border),
            borderRadius: BorderRadius.circular(Tokens.radiusCard),
          ),
          padding: const EdgeInsets.all(16),
          child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const Text('الإجازات',
                    style: TextStyle(
                        fontSize: 18,
                        fontWeight: FontWeight.w600,
                        color: Tokens.text)),
                const SizedBox(height: 8),
                Row(children: [
                  const Icon(Icons.workspace_premium_outlined,
                      color: Tokens.gold, size: 20),
                  const SizedBox(width: 8),
                  Text(t.ijaza, style: const TextStyle(color: Tokens.text)),
                ]),
              ]),
        ),
        const SizedBox(height: 24),
        if (booked)
          const Text('تم استلام طلب الحجز — ستتواصل معك الأكاديمية للتأكيد.',
              style:
                  TextStyle(color: Tokens.success, fontWeight: FontWeight.w600))
        else
          SizedBox(
            width: double.infinity,
            height: 48,
            child: FilledButton(
              onPressed: () => setState(() => booked = true),
              style: FilledButton.styleFrom(
                backgroundColor: Tokens.interactive,
                shape: RoundedRectangleBorder(
                    borderRadius:
                        BorderRadius.circular(Tokens.radiusButton)),
              ),
              child: const Text('احجز جلسة',
                  style: TextStyle(fontWeight: FontWeight.w600)),
            ),
          ),
      ]),
    );
  }
}
