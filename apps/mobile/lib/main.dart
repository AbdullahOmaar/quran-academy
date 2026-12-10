import 'package:flutter/material.dart';
import 'tokens.dart';

const appVersion = '0.1.0';

void main() => runApp(const QuranAcademyApp());

class QuranAcademyApp extends StatelessWidget {
  const QuranAcademyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      home: Directionality(
        textDirection: TextDirection.rtl,
        child: Scaffold(
          backgroundColor: Tokens.ivory,
          body: Center(
            child: Container(
              constraints: const BoxConstraints(maxWidth: 375),
              margin: const EdgeInsets.all(24),
              padding: const EdgeInsets.all(24),
              decoration: BoxDecoration(
                color: Colors.white,
                borderRadius: BorderRadius.circular(Tokens.radiusCard),
              ),
              child: const Column(
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text('أكاديمية تحفيظ قرآن',
                      style: TextStyle(
                          fontSize: 28,
                          fontWeight: FontWeight.bold,
                          color: Tokens.primary)),
                  SizedBox(height: 8),
                  Text('قريبًا — هيكل Sprint 02 التحضيري',
                      style: TextStyle(color: Tokens.interactive)),
                  SizedBox(height: 8),
                  Text('الإصدار $appVersion',
                      style: TextStyle(fontSize: 13, color: Tokens.gold)),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
