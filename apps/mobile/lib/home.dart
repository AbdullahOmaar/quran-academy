import 'package:flutter/material.dart';
import 'tokens.dart';

// Ready component: SliverAppBar + FlexibleSpaceBar — cover shrinks into app bar logo on scroll.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});
  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: Tokens.canvas,
        body: CustomScrollView(
          slivers: [
            SliverAppBar(
              expandedHeight: 340,
              pinned: true,
              backgroundColor: Colors.white,
              foregroundColor: Tokens.text,
              leading: const Padding(
                padding: EdgeInsets.all(8),
                child: CircleAvatar(backgroundImage: AssetImage('assets/images/profile.jpg')),
              ),
              title: const Text('وِرد أكاديمي', style: TextStyle(fontWeight: FontWeight.w700)),
              flexibleSpace: FlexibleSpaceBar(
                background: Image.asset('assets/images/cover.jpg', fit: BoxFit.cover),
                collapseMode: CollapseMode.parallax,
              ),
            ),
            const SliverToBoxAdapter(
              child: Padding(
                padding: EdgeInsets.all(24),
                child: Column(children: [
                  Text('تعلّم القرآن، فهو نور لا ينطفئ', style: TextStyle(fontSize: 32, fontWeight: FontWeight.w700, color: Color(0xFF17665E))),
                  SizedBox(height: 12),
                  Text('منصة تعليم القرآن الكريم: تحفيظ وتسميع وتصحيح تلاوة وأحكام ومخارج ونور البيان، وتحديد مستوى وحصص فردية وجماعية.',
                      textAlign: TextAlign.center),
                ]),
              ),
            ),
          ],
        ),
      ),
    );
  }
}
