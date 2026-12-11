import 'package:flutter/material.dart';
import 'tokens.dart';

// Flat top nav + fixed Quran player — mirror of web screens/Shell.tsx
// (fixed header 64, role tabs, fixed footer player 64).
class WirdShell extends StatefulWidget {
  const WirdShell({
    super.key,
    required this.child,
    this.role = 'طالب',
    this.activeTab = 0,
    this.onTab,
  });
  final Widget child;
  final String role;
  final int activeTab;
  final ValueChanged<int>? onTab;

  static List<String> tabsFor(String role) => switch (role) {
        'أدمن' => ['الرئيسية', 'المحفظون', 'الطلاب', 'الحلقات', 'المزيد'],
        'محفظ' => ['الرئيسية', 'طلابي', 'حلقاتي', 'الجدول', 'المزيد'],
        _ => ['الرئيسية', 'اكتشف المحفظين', 'حلقاتي', 'رحلتي التعليمية', 'المزيد'],
      };

  @override
  State<WirdShell> createState() => _WirdShellState();
}

class _WirdShellState extends State<WirdShell> {
  late int active = widget.activeTab;

  @override
  Widget build(BuildContext context) {
    final tabs = WirdShell.tabsFor(widget.role);
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: Tokens.canvas,
        body: Column(children: [
          // Fixed flat top nav (web header: height 64, white, bottom border).
          Container(
            height: 64,
            padding: const EdgeInsets.symmetric(horizontal: 24),
            decoration: const BoxDecoration(
              color: Colors.white,
              border: Border(bottom: BorderSide(color: Tokens.border)),
            ),
            child: Row(children: [
              const Text('وِرد أكاديمي',
                  style: TextStyle(
                      color: Tokens.text,
                      fontSize: 20,
                      fontWeight: FontWeight.w700)),
              const SizedBox(width: 24),
              Expanded(
                child: SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  child: Row(children: [
                    for (var i = 0; i < tabs.length; i++) ...[
                      if (i > 0) const SizedBox(width: 18),
                      InkWell(
                        onTap: () {
                          setState(() => active = i);
                          widget.onTab?.call(i);
                        },
                        child: Container(
                          padding: const EdgeInsets.only(bottom: 4),
                          decoration: BoxDecoration(
                            border: Border(
                              bottom: BorderSide(
                                color: i == active
                                    ? Tokens.interactive
                                    : Colors.transparent,
                                width: 2,
                              ),
                            ),
                          ),
                          child: Text(tabs[i],
                              style: TextStyle(
                                color: i == active
                                    ? Tokens.interactive
                                    : Tokens.muted,
                                fontWeight: i == active
                                    ? FontWeight.w700
                                    : FontWeight.w400,
                              )),
                        ),
                      ),
                    ],
                  ]),
                ),
              ),
            ]),
          ),
          Expanded(child: widget.child),
          const WirdPlayerBar(),
        ]),
      ),
    );
  }
}


// Fixed Quran player bar (web Shell footer), reusable above bottom nav.
class WirdPlayerBar extends StatefulWidget {
  const WirdPlayerBar({super.key});
  @override
  State<WirdPlayerBar> createState() => _WirdPlayerBarState();
}

class _WirdPlayerBarState extends State<WirdPlayerBar> {
  bool playing = false;
  @override
  Widget build(BuildContext context) => Container(
        height: 64,
        padding: const EdgeInsets.symmetric(horizontal: 24),
        decoration: const BoxDecoration(
          color: Colors.white,
          border: Border(top: BorderSide(color: Tokens.border)),
        ),
        child: Row(children: [
          Semantics(
            button: true,
            label: 'تشغيل',
            child: InkWell(
              onTap: () => setState(() => playing = !playing),
              customBorder: const CircleBorder(),
              child: Container(
                width: 44,
                height: 44,
                decoration: const BoxDecoration(
                    color: Tokens.interactive, shape: BoxShape.circle),
                alignment: Alignment.center,
                child: Icon(playing ? Icons.pause : Icons.play_arrow,
                    color: Colors.white, size: 22),
              ),
            ),
          ),
          const SizedBox(width: 16),
          const Column(
            mainAxisAlignment: MainAxisAlignment.center,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('مشغل القرآن',
                  style: TextStyle(
                      fontWeight: FontWeight.w600, color: Tokens.text)),
              Text('سورة البقرة · اختر القارئ',
                  style: TextStyle(color: Tokens.muted, fontSize: 13)),
            ],
          ),
        ]),
      );
}
