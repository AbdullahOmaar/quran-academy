import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'tokens.dart';

// Home — mirror of web screens/Home.tsx, incl. the owner-directed cover
// animation (2026-12-11 05:16): big cover on top; on scroll it shrinks
// while the profile image rises into the app bar at the logo place.
// Web formulas copied literally:
//   t = min(1, scrollY / 260)
//   cover: height 340-300t, width (100-92t)%, radius 20,
//          opacity 1-0.15t, marginInlineStart auto (shrinks to inline-end)
//   logo: 40x40 circle, opacity t, scale 0.6+0.4t
class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key, this.scrollController});
  final ScrollController? scrollController;

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  late final ScrollController _controller =
      widget.scrollController ?? ScrollController();
  double _t = 0;

  static const _services = [
    'تحفيظ القرآن',
    'تعليم أحكام التجويد',
    'المخارج والصفات',
    'التطبيق العملي',
    'نور البيان',
    'العربية للأعاجم',
  ];
  static const _teachers = [
    ('الشيخ محمود حسن', 'إجازة حفص عن عاصم', 'تحفيظ · تطبيق عملي'),
    ('الأستاذة سارة علي', 'إجازة شعبة', 'نور البيان · أحكام ومخارج'),
    ('الشيخ كريم سامي', 'إجازة ورش', 'عربية للأعاجم · تحفيظ'),
  ];
  static const _roles = ['طالب', 'ولي أمر', 'محفّظ', 'إدارة الأكاديمية'];

  @override
  void initState() {
    super.initState();
    _controller.addListener(_onScroll);
  }

  void _onScroll() {
    final t = math.min(1.0, _controller.offset / 260);
    if (t != _t) setState(() => _t = t);
  }

  @override
  void dispose() {
    _controller.removeListener(_onScroll);
    if (widget.scrollController == null) _controller.dispose();
    super.dispose();
  }

  Widget _card(Widget child) => Container(
        width: double.infinity,
        padding: const EdgeInsets.all(24),
        decoration: BoxDecoration(
          color: Colors.white,
          border: Border.all(color: Tokens.border),
          borderRadius: BorderRadius.circular(Tokens.radiusCard),
        ),
        child: child,
      );

  @override
  Widget build(BuildContext context) {
    final t = _t;
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: Tokens.canvas,
        body: Column(children: [
          // Sticky header (web: white, bottom border, padding 10x24).
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 10),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(bottom: BorderSide(color: Tokens.border)),
            ),
            child: Row(children: [
              // Logo place: profile image fades/scales in with scroll.
              Opacity(
                opacity: t,
                child: Transform.scale(
                  scale: 0.6 + 0.4 * t,
                  child: ClipOval(
                    child: Image.asset('assets/images/profile.jpg',
                        width: 40, height: 40, fit: BoxFit.cover),
                  ),
                ),
              ),
              const SizedBox(width: 10),
              const Text('وِرد أكاديمي',
                  style: TextStyle(
                      fontSize: 20,
                      fontWeight: FontWeight.w700,
                      color: Tokens.text)),
              Expanded(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  reverse: true,
                  child: Row(children: [
                    for (final link in [
                      'المحفّظون',
                      'احجز تجربة',
                      'تسجيل الدخول'
                    ])
                      Padding(
                        padding: const EdgeInsetsDirectional.only(start: 16),
                        child: Text(link,
                            style: const TextStyle(
                                color: Tokens.interactive,
                                fontWeight: FontWeight.w600)),
                      ),
                  ]),
                ),
              ),
            ]),
          ),
          Expanded(
            child: ListView(
              controller: _controller,
              padding: const EdgeInsets.fromLTRB(24, 20, 24, 24),
              children: [
                // Big cover, shrinks scroll-linked (web formulas above).
                Align(
                  alignment: AlignmentDirectional.centerEnd,
                  child: Opacity(
                    opacity: 1 - 0.15 * t,
                    child: FractionallySizedBox(
                      widthFactor: 1 - 0.92 * t,
                      child: ClipRRect(
                        borderRadius: BorderRadius.circular(20),
                        child: Image.asset('assets/images/cover.jpg',
                            height: 340 - 300 * t, fit: BoxFit.cover),
                      ),
                    ),
                  ),
                ),
                const Padding(
                  padding: EdgeInsets.fromLTRB(12, 28, 12, 8),
                  child: Column(children: [
                    Text('وِرد أكاديمي',
                        textAlign: TextAlign.center,
                        style: TextStyle(
                            fontSize: 38,
                            fontWeight: FontWeight.w700,
                            color: Tokens.text)),
                    SizedBox(height: 12),
                    Text(
                      'أكاديمية أونلاين لتحفيظ القرآن وتعليم أحكامه. اختر محفّظًا معتمدًا من الإدارة، شاهد طريقته، احجز حصة تجريبية، وتابع تقدمك في سجل الورد.',
                      textAlign: TextAlign.center,
                      style: TextStyle(color: Tokens.muted, fontSize: 18),
                    ),
                  ]),
                ),
                Center(
                  child: FilledButton(
                    onPressed: () {},
                    style: FilledButton.styleFrom(
                      backgroundColor: Tokens.interactive,
                      padding: const EdgeInsets.symmetric(
                          horizontal: 32, vertical: 14),
                      shape: RoundedRectangleBorder(
                          borderRadius:
                              BorderRadius.circular(Tokens.radiusButton)),
                    ),
                    child: const Text('احجز حصة تجريبية',
                        style: TextStyle(fontWeight: FontWeight.w700)),
                  ),
                ),
                const SizedBox(height: 24),
                const Text('خدماتنا',
                    style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w700,
                        color: Tokens.text)),
                const SizedBox(height: 16),
                for (final s in _services) ...[
                  _card(Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(s,
                          style: const TextStyle(
                              fontWeight: FontWeight.w700,
                              color: Tokens.text)),
                      const Text(
                          'حلقات فردية وجماعية أونلاين مع متابعة وتقييم.',
                          style: TextStyle(color: Tokens.muted)),
                    ],
                  )),
                  const SizedBox(height: 16),
                ],
                const Text('محفّظون معتمدون',
                    style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w700,
                        color: Tokens.text)),
                const SizedBox(height: 16),
                for (final e in _teachers) ...[
                  _card(Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(e.$1,
                          style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                              color: Tokens.text)),
                      Text('${e.$2} · معتمد من الإدارة',
                          style: const TextStyle(
                              color: Tokens.gold,
                              fontWeight: FontWeight.w600)),
                      Text(e.$3, style: const TextStyle(color: Tokens.muted)),
                      const Text('شاهد بروفايله واحجز',
                          style: TextStyle(
                              color: Tokens.interactive,
                              fontWeight: FontWeight.w700)),
                    ],
                  )),
                  const SizedBox(height: 16),
                ],
                const Text('دخول حسب الدور',
                    style: TextStyle(
                        fontSize: 24,
                        fontWeight: FontWeight.w700,
                        color: Tokens.text)),
                const SizedBox(height: 16),
                for (final role in _roles) ...[
                  _card(Center(
                      child: Text('دخول $role',
                          style: const TextStyle(
                              fontSize: 18,
                              fontWeight: FontWeight.w700,
                              color: Tokens.text)))),
                  const SizedBox(height: 16),
                ],
              ],
            ),
          ),
        ]),
      ),
    );
  }
}
