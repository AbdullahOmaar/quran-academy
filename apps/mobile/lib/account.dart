import 'package:flutter/material.dart';
import 'tokens.dart';

// Gee My Account hub mirror of web Account.tsx + secondary pages.
class AccountPage extends StatelessWidget {
  const AccountPage({super.key});

  static const items = [
    'الملف الشخصي',
    'حلقاتي ومواعيدي',
    'سجل الورد',
    'الإشعارات',
    'إعدادات الحساب',
    'المساعدة والدعم',
  ];

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: Tokens.canvas,
        appBar: AppBar(title: const Text('حسابي')),
        body: ListView(
          padding: const EdgeInsets.all(16),
          children: [
            const Card(
              child: ListTile(
                leading: CircleAvatar(child: Icon(Icons.person)),
                title: Text('عبدالرحمن أحمد'),
                subtitle: Text('طالب · دخول بالتليفون أو الإيميل'),
              ),
            ),
            const SizedBox(height: 16),
            for (final item in items)
              Card(
                child: ListTile(
                  title: Text(item),
                  trailing: const Icon(Icons.chevron_left),
                  onTap: () {},
                ),
              ),
            const ListTile(
              title: Text('تسجيل الخروج',
                  style: TextStyle(color: Tokens.danger)),
            ),
          ],
        ),
      ),
    );
  }
}
