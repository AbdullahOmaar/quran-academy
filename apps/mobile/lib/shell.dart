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
        _ => ['الرئيسية', 'المحفّظون', 'سجل الورد', 'حسابي'],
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
        ]),
        bottomNavigationBar: NavigationBar(
          selectedIndex: active.clamp(0, tabs.length - 1),
          onDestinationSelected: (i) {
            setState(() => active = i);
            widget.onTab?.call(i);
          },
          destinations: [
            for (final tab in tabs)
              NavigationDestination(
                icon: const Icon(Icons.circle_outlined),
                selectedIcon: const Icon(Icons.circle),
                label: tab,
              ),
          ],
        ),
      ),
    );
  }
}

