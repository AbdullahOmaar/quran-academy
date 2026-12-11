import 'package:flutter/material.dart';
import 'tokens.dart';

class BookingScreen extends StatefulWidget {
  const BookingScreen({super.key});
  @override
  State<BookingScreen> createState() => _BookingScreenState();
}

class _BookingScreenState extends State<BookingScreen> {
  String mode = 'فردي';
  String slot = '';
  bool done = false;
  @override
  Widget build(BuildContext context) {
    final slots = mode == 'فردي'
        ? ['اليوم 16:00', 'اليوم 18:30', 'غدًا 10:00']
        : ['السبت 12:00 · 3/6', 'الاثنين 17:00 · 5/6'];
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: WirdTokens.canvas,
        appBar: AppBar(title: const Text('احجز مع الشيخ محمود حسن')),
        body: Padding(
          padding: const EdgeInsets.all(24),
          child: Card(
            shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(WirdTokens.cardRadius)),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Row(children: [
                  for (final m in ['فردي', 'جماعي'])
                    Expanded(
                      child: ChoiceChip(
                        label: Text('حلقة $m'),
                        selected: mode == m,
                        onSelected: (_) => setState(() { mode = m; slot = ''; }),
                      ),
                    ),
                ]),
                const SizedBox(height: 16),
                Wrap(spacing: 8, children: [
                  for (final s in slots)
                    ChoiceChip(
                      label: Text(s),
                      selected: slot == s,
                      onSelected: (_) => setState(() => slot = s),
                    ),
                ]),
                const SizedBox(height: 20),
                if (done)
                  const Text('تم إرسال طلب الحجز وبانتظار قبول المحفّظ',
                      style: TextStyle(color: WirdTokens.success))
                else
                  SizedBox(
                    width: double.infinity,
                    height: 48,
                    child: FilledButton(
                      onPressed: slot.isEmpty ? null : () => setState(() => done = true),
                      child: const Text('تأكيد طلب الحجز'),
                    ),
                  ),
              ]),
            ),
          ),
        ),
      ),
    );
  }
}
