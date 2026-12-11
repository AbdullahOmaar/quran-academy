import 'package:flutter/material.dart';
import 'tokens.dart';

// Flutter mirror of web Tasks.tsx (tasks 31-40).
class TaskPage extends StatelessWidget {
  const TaskPage({super.key, required this.title, required this.items});
  final String title;
  final List<String> items;

  static const pages = <String, List<String>>{
    'بحث ذكي وترشيح محفّظ': ['أنسب محفّظ معتمد حسب الخدمة والمستوى'],
    'تقويم المناطق الزمنية': ['القاهرة 16:00 · الرياض 17:00 · لندن 14:00'],
    'غرفة الحلقة التفاعلية': ['سبورة ومشاركة ملفات وإشراف أدمن'],
    'اختبار تحديد المستوى': ['تقرير مستوى وترشيح خطة'],
    'الحضور والتعويض': ['غياب بعذر يعيد الرصيد وحصة تعويضية'],
    'المحفظة والفواتير': ['رصيد حصص ودفع مصري وعالمي وفاتورة'],
    'تجربة ولي الأمر': ['متابعة لحظية وإشعارات واتساب'],
    'مراجعة الجودة': ['تسجيلات وتقييم تلاوة وتصعيد'],
    'الإحالات والكوبونات': ['رابط إحالة وكوبون وقياس مصدر'],
    'الأمان والإطلاق': ['نسخ احتياطي ومراقبة ومتاجر تطبيقات'],
  };

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: Tokens.canvas,
        appBar: AppBar(title: Text(title)),
        body: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            for (final item in items)
              Card(child: ListTile(title: Text(item))),
          ],
        ),
      ),
    );
  }
}
