import 'package:flutter/material.dart';
import 'shell.dart';
import 'tokens.dart';

// Item 10 (owner order 2026-12-11): wird log, trial booking + level
// assessment, balance + cancellation, guardian notifications, reports +
// certificates. Texts mirror web catalog.ts Gee specs (STU-01, PAR-01/03/05,
// ADM-14) where they exist; trial/notifications/certificates have no web
// surface yet — designed honest states on Gee tokens, named web gaps.

Widget _page(String title, String subtitle, List<Widget> children,
        {String role = 'طالب'}) =>
    WirdShell(
      role: role,
      child: ListView(
        padding: const EdgeInsets.fromLTRB(24, 24, 24, 32),
        children: [
          Text(title,
              style: const TextStyle(
                  fontSize: 28,
                  fontWeight: FontWeight.w700,
                  color: Tokens.text)),
          const SizedBox(height: 4),
          Text(subtitle, style: const TextStyle(color: Tokens.muted)),
          const SizedBox(height: 20),
          ...children,
        ],
      ),
    );

Widget _card(List<Widget> children) => Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        color: Tokens.surface,
        border: Border.all(color: Tokens.border),
        borderRadius: BorderRadius.circular(Tokens.radiusCard),
      ),
      child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch, children: children),
    );

Widget _row(String label, String value, {Color? valueColor}) => Padding(
      padding: const EdgeInsets.symmetric(vertical: 6),
      child: Row(children: [
        Expanded(
            child: Text(label, style: const TextStyle(color: Tokens.muted))),
        Text(value,
            style: TextStyle(
                fontWeight: FontWeight.w600, color: valueColor ?? Tokens.text)),
      ]),
    );

Widget _badge(String text, Color color) => Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
          color: color.withValues(alpha: 0.12),
          borderRadius: BorderRadius.circular(999)),
      child: Text(text,
          style: TextStyle(color: color, fontWeight: FontWeight.w600)),
    );

Widget _primary(String label, VoidCallback? onPressed) => FilledButton(
      onPressed: onPressed,
      style: FilledButton.styleFrom(
        backgroundColor: Tokens.interactive,
        minimumSize: const Size.fromHeight(48),
        shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(Tokens.radiusButton)),
      ),
      child: Text(label, style: const TextStyle(fontWeight: FontWeight.w700)),
    );

// 1. سجل وِرد — STU-01 وردي اليوم + PAR-03/TCH-07 سجل التسميع.
class WirdLogScreen extends StatelessWidget {
  const WirdLogScreen({super.key});
  @override
  Widget build(BuildContext context) => _page('سجل وِردي', 'جلساتك وتقدمك وملاحظات محفّظك', [
        _card([
          const Text('وردي اليوم',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          _row('حفظ جديد', 'الكهف ١١-٢٠'),
          _row('مراجعة قريبة', 'الكهف ١-١٠'),
          _row('حلقة اليوم', '٤:٣٠ م'),
          const SizedBox(height: 12),
          _primary('ابدأ التسميع', () {}),
        ]),
        _card([
          const Text('سجل التسميع',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          _row('الكهف ١-١٠', 'جيد جدًا', valueColor: Tokens.success),
          _row('الملك ١-١٥', 'ممتاز', valueColor: Tokens.success),
          _row('النبأ', 'جيد'),
          _row('أخطاء آخر تسميع', 'حفظ ١ · تجويد ٢'),
          _row('تقدم الحفظ', '٩ أجزاء نحو الختمة'),
        ]),
        _card([
          const Text('ملاحظة المحفّظ',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          const Text('حضر وسمّع ممتاز — ورد الغد الكهف ١١-٢٠',
              style: TextStyle(color: Tokens.muted)),
        ]),
      ]);
}

// 2. حجز تجربة وتحديد مستوى — لا سطح ويب بعد (فجوة ويب مسماة).
class TrialBookingScreen extends StatefulWidget {
  const TrialBookingScreen({super.key});
  @override
  State<TrialBookingScreen> createState() => _TrialBookingState();
}

class _TrialBookingState extends State<TrialBookingScreen> {
  String slot = '';
  String level = '';
  bool done = false;
  static const slots = ['اليوم 16:00', 'اليوم 18:30', 'غدًا 10:00'];
  static const levels = ['مبتدئ', 'أحفظ بعض الأجزاء', 'متقدم / إجازة'];

  @override
  Widget build(BuildContext context) =>
      _page('احجز جلسة تجريبية', 'جلسة تعارف وتحديد مستوى مع محفّظ معتمد', [
        _card([
          const Text('المواعيد المتاحة',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          const SizedBox(height: 12),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final s in slots)
              ChoiceChip(
                label: Text(s),
                selected: slot == s,
                onSelected: (_) => setState(() => slot = s),
              ),
          ]),
          const SizedBox(height: 20),
          const Text('مستواك الحالي',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          const SizedBox(height: 12),
          Wrap(spacing: 8, runSpacing: 8, children: [
            for (final l in levels)
              ChoiceChip(
                label: Text(l),
                selected: level == l,
                onSelected: (_) => setState(() => level = l),
              ),
          ]),
          const SizedBox(height: 20),
          if (done)
            const Text(
                'تم إرسال طلب الجلسة التجريبية وبانتظار قبول المحفّظ — تحديد المستوى يتم في الجلسة',
                style: TextStyle(
                    color: Tokens.success, fontWeight: FontWeight.w600))
          else
            _primary('تأكيد طلب التجربة',
                slot.isEmpty || level.isEmpty
                    ? null
                    : () => setState(() => done = true)),
        ]),
      ]);
}

// 3. رصيد وإلغاء — PAR-05 الاشتراك والمستحق + إلغاء حجز.
class BalanceScreen extends StatefulWidget {
  const BalanceScreen({super.key});
  @override
  State<BalanceScreen> createState() => _BalanceState();
}

class _BalanceState extends State<BalanceScreen> {
  bool cancelled = false;
  @override
  Widget build(BuildContext context) =>
      _page('رصيدي وحجوزاتي', 'باقتك وحجوزاتك القادمة', [
        _card([
          Row(children: [
            const Expanded(
                child: Text('الاشتراك والمستحق',
                    style:
                        TextStyle(fontSize: 18, fontWeight: FontWeight.w700))),
            _badge('بانتظار الدفع', Tokens.warning),
          ]),
          _row('ديسمبر', '٣٠٠ ج.م'),
          _row('المستحق', '١٥ ديسمبر'),
          _row('حصص متبقية في الباقة', '٦ من ٨'),
          const SizedBox(height: 12),
          _primary('رفع إثبات دفع', () {}),
        ]),
        _card([
          const Text('الحجز القادم',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          _row('الشيخ محمود حسن', 'اليوم 16:00'),
          _row('النوع', 'حلقة فردية · تحفيظ'),
          const SizedBox(height: 12),
          if (cancelled)
            const Text('تم إلغاء الحجز ورجعت الحصة لرصيد باقتك',
                style: TextStyle(
                    color: Tokens.success, fontWeight: FontWeight.w600))
          else
            OutlinedButton(
              onPressed: () => setState(() => cancelled = true),
              style: OutlinedButton.styleFrom(
                foregroundColor: Tokens.danger,
                minimumSize: const Size.fromHeight(48),
                shape: RoundedRectangleBorder(
                    borderRadius:
                        BorderRadius.circular(Tokens.radiusButton)),
              ),
              child: const Text('إلغاء الحجز'),
            ),
          const SizedBox(height: 8),
          const Text('الإلغاء قبل الموعد بـ٤ ساعات يرجّع الحصة للرصيد',
              style: TextStyle(color: Tokens.muted, fontSize: 13)),
        ]),
      ]);
}

// 4. إشعارات ولي أمر — PAR-01 تقرير اليوم؛ لا سطح ويب بعد (فجوة مسماة).
class GuardianNotificationsScreen extends StatefulWidget {
  const GuardianNotificationsScreen({super.key});
  @override
  State<GuardianNotificationsScreen> createState() =>
      _GuardianNotificationsState();
}

class _GuardianNotificationsState extends State<GuardianNotificationsScreen> {
  final read = <int>{};
  static const items = [
    ('تقرير اليوم', 'حضر وسمّع ممتاز · ورد الغد الكهف ١١-٢٠', 'اليوم'),
    ('تذكير اشتراك', 'مستحق ديسمبر ٣٠٠ ج.م يوم ١٥ ديسمبر', 'أمس'),
    ('تقدم الحفظ', 'أتم ٩ أجزاء نحو الختمة', 'قبل ٣ أيام'),
  ];
  @override
  Widget build(BuildContext context) => _page(
        'إشعارات ولي الأمر',
        'تقارير ابنك وتنبيهات الأكاديمية',
        [
          for (var i = 0; i < items.length; i++)
            _card([
              Row(children: [
                Expanded(
                    child: Text(items[i].$1,
                        style: const TextStyle(
                            fontSize: 17, fontWeight: FontWeight.w700))),
                if (!read.contains(i)) _badge('جديد', Tokens.interactive),
                const SizedBox(width: 8),
                Text(items[i].$3,
                    style: const TextStyle(color: Tokens.muted, fontSize: 13)),
              ]),
              const SizedBox(height: 6),
              Text(items[i].$2, style: const TextStyle(color: Tokens.muted)),
              if (!read.contains(i)) ...[
                const SizedBox(height: 10),
                Align(
                  alignment: AlignmentDirectional.centerStart,
                  child: TextButton(
                    onPressed: () => setState(() => read.add(i)),
                    child: const Text('تعليم كمقروء'),
                  ),
                ),
              ],
            ]),
        ],
        role: 'ولي أمر',
      );
}

// 5. تقارير وشهادات — ADM-14/PAR-02؛ الشهادات فجوة ويب مسماة.
class ReportsCertificatesScreen extends StatelessWidget {
  const ReportsCertificatesScreen({super.key});
  @override
  Widget build(BuildContext context) =>
      _page('تقاريري وشهاداتي', 'تقدمك الموثق وإنجازاتك', [
        _card([
          const Text('تقرير التقدم',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          _row('حضور شهري', '٨٩٪', valueColor: Tokens.success),
          _row('تسميعات أسبوعيًا', '٢٤'),
          _row('نحو الختمة', '٩ من ٣٠ جزءًا'),
          _row('آخر تسميع', 'ممتاز', valueColor: Tokens.success),
          const SizedBox(height: 12),
          _primary('تصدير التقرير', () {}),
        ]),
        _card([
          Row(children: [
            const Expanded(
                child: Text('شهادة إتمام جزء عمّ',
                    style:
                        TextStyle(fontSize: 18, fontWeight: FontWeight.w700))),
            _badge('معتمدة', Tokens.gold),
          ]),
          _row('المحفّظ', 'الشيخ محمود حسن'),
          _row('الإجازة', 'حفص عن عاصم'),
          const SizedBox(height: 12),
          _primary('عرض الشهادة', () {}),
        ]),
        _card([
          const Text('شهادة الإجازة الكاملة',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.w700)),
          const SizedBox(height: 8),
          const Text('تُصدر بعد إتمام الختمة واعتماد المحفّظ — أنت عند ٩ أجزاء',
              style: TextStyle(color: Tokens.muted)),
        ]),
      ]);
}
