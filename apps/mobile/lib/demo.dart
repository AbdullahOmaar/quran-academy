import 'package:flutter/material.dart';
import 'tokens.dart';

const services = ['تحفيظ', 'أحكام', 'مخارج', 'تطبيق عملي', 'نور البيان', 'عربية للأعاجم'];

class DemoScreen extends StatefulWidget {
  const DemoScreen({super.key});
  @override
  State<DemoScreen> createState() => _DemoScreenState();
}

class _DemoScreenState extends State<DemoScreen> {
  String filter = 'الكل';
  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: WirdTokens.canvas,
        appBar: AppBar(title: const Text('ابحث عن محفّظك')),
        body: ListView(padding: const EdgeInsets.all(24), children: [
          const Text('محفّظون معتمدون من إدارة الأكاديمية فقط',
              style: TextStyle(color: WirdTokens.muted)),
          const SizedBox(height: 16),
          Wrap(spacing: 8, children: [
            for (final s in ['الكل', ...services])
              ChoiceChip(
                label: Text(s),
                selected: filter == s,
                onSelected: (_) => setState(() => filter = s),
              ),
          ]),
          const SizedBox(height: 16),
          Card(
            shape: RoundedRectangleBorder(
                borderRadius: BorderRadius.circular(WirdTokens.cardRadius)),
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                Container(
                  height: 150,
                  decoration: BoxDecoration(
                      color: WirdTokens.primary,
                      borderRadius: BorderRadius.circular(12)),
                  alignment: Alignment.center,
                  child: const Text('▶ فيديو تعريفي',
                      style: TextStyle(color: WirdTokens.gold, fontSize: 18)),
                ),
                const SizedBox(height: 12),
                const Text('الشيخ محمود حسن', style: TextStyle(fontSize: 20)),
                const Text('إجازة حفص عن عاصم · محفّظ معتمد',
                    style: TextStyle(color: WirdTokens.gold)),
                const Text('تحفيظ · تطبيق عملي · حلقات فردي وجماعي',
                    style: TextStyle(color: WirdTokens.muted)),
              ]),
            ),
          ),
        ]),
      ),
    );
  }
}
