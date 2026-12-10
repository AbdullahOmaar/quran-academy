import 'package:flutter/material.dart';
import 'tokens.dart';

const appVersion = '0.1.0';

void main() => runApp(const QuranAcademyApp());

class QuranAcademyApp extends StatefulWidget {
  const QuranAcademyApp({super.key});
  @override
  State<QuranAcademyApp> createState() => _State();
}

class _State extends State<QuranAcademyApp> {
  // Membership switcher screen — mirrored pixel-for-pixel from web (OS-173).
  static const memberships = [
    ('m-a', 'أكاديمية أ — محفّظ · فرع أ1'),
    ('m-b', 'أكاديمية ب — محفّظ · كل الفروع'),
  ];
  String active = 'm-a';

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      home: Directionality(
        textDirection: TextDirection.rtl,
        child: Scaffold(
          backgroundColor: Tokens.ivory,
          body: SingleChildScrollView(child: Center(
            child: Container(
              constraints: const BoxConstraints(maxWidth: 375),
              margin: const EdgeInsets.all(24),
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(Tokens.radiusCard),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  const Text('عضوياتي',
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Tokens.primary)),
                  const Text('كل عضوية معزولة داخل مركزها',
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 14, color: Tokens.interactive)),
                  for (final (id, label) in memberships)
                    Padding(
                      padding: const EdgeInsets.only(top: 8),
                      child: OutlinedButton(
                        onPressed: () => setState(() => active = id),
                        style: OutlinedButton.styleFrom(
                          padding: const EdgeInsets.all(16),
                          backgroundColor: active == id ? Tokens.primary : Colors.white,
                          foregroundColor: active == id ? Tokens.ivory : Tokens.primary,
                          side: BorderSide(
                              color: active == id ? Tokens.gold : const Color(0xFFE5E0D0), width: 2),
                          shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(Tokens.radiusButton)),
                        ),
                        child: Align(alignment: Alignment.centerRight, child: Text(label, style: const TextStyle(fontSize: 16))),
                      ),
                    ),
                  const SizedBox(height: 16),
                  const Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(child: Text('الحصص الحية أونلاين', style: TextStyle(fontSize: 16, color: Tokens.primary))),
                      Chip(label: Text('قريبًا', style: TextStyle(fontSize: 12, color: Tokens.interactive)),
                          backgroundColor: Tokens.ivory, side: BorderSide.none),
                    ],
                  ),
                  const SizedBox(height: 8),
                  const Text('الإصدار $appVersion',
                      textAlign: TextAlign.center,
                      style: TextStyle(fontSize: 13, color: Tokens.gold)),
                ],
              ),
            ),
          )),
        ),
      ),
    );
  }
}
