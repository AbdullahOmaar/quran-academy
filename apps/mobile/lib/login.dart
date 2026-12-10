import 'dart:convert';
import 'dart:io';
import 'package:flutter/material.dart';
import 'tokens.dart';

// Login — Flutter parity with web Login.tsx (Gee tokens, handled Arabic error).
class LoginScreen extends StatefulWidget {
  const LoginScreen({super.key});
  @override
  State<LoginScreen> createState() => _LoginState();
}

class _LoginState extends State<LoginScreen> {
  final email = TextEditingController();
  final password = TextEditingController();
  String error = '';
  bool done = false;
  bool busy = false;

  Future<void> submit() async {
    setState(() { busy = true; error = ''; });
    try {
      const url = String.fromEnvironment('SUPABASE_URL');
      const anon = String.fromEnvironment('SUPABASE_ANON_KEY');
      if (url.isEmpty || anon.isEmpty) throw Exception('not configured');
      final client = HttpClient();
      final req = await client.postUrl(Uri.parse('$url/auth/v1/token?grant_type=password'));
      req.headers.set('apikey', anon);
      req.headers.contentType = ContentType.json;
      req.write(jsonEncode({'email': email.text, 'password': password.text}));
      final res = await req.close();
      if (res.statusCode != 200) throw Exception('bad credentials');
      setState(() => done = true);
    } catch (_) {
      setState(() => error = 'بيانات الدخول غير صحيحة، راجع البريد وكلمة السر');
    } finally {
      setState(() => busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Directionality(
      textDirection: TextDirection.rtl,
      child: Scaffold(
        backgroundColor: Tokens.canvas,
        body: Center(
          child: Container(
            constraints: const BoxConstraints(maxWidth: 400),
            margin: const EdgeInsets.all(16),
            padding: const EdgeInsets.all(28),
            decoration: BoxDecoration(
              color: Tokens.surface,
              border: Border.all(color: Tokens.border),
              borderRadius: BorderRadius.circular(Tokens.radiusCard),
            ),
            child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
              const Text('وِرد.', style: TextStyle(fontSize: 34, fontWeight: FontWeight.w700, color: Tokens.primary)),
              const Text('تسجيل الدخول إلى أكاديميتك', style: TextStyle(color: Tokens.muted, fontSize: 14)),
              if (done)
                const Padding(padding: EdgeInsets.only(top: 18),
                  child: Text('تم تسجيل الدخول بنجاح', style: TextStyle(color: Tokens.success, fontWeight: FontWeight.w600)))
              else ...[
                const SizedBox(height: 18),
                TextField(controller: email, keyboardType: TextInputType.emailAddress,
                  decoration: const InputDecoration(labelText: 'رقم التليفون أو البريد الإلكتروني', border: OutlineInputBorder())),
                const SizedBox(height: 14),
                TextField(controller: password, obscureText: true,
                  decoration: const InputDecoration(labelText: 'كلمة السر', border: OutlineInputBorder())),
                if (error.isNotEmpty)
                  Padding(padding: const EdgeInsets.only(top: 12),
                    child: Text(error, style: const TextStyle(color: Tokens.danger, fontSize: 14))),
                const SizedBox(height: 20),
                SizedBox(width: double.infinity, height: 48,
                  child: ElevatedButton(
                    onPressed: busy ? null : submit,
                    style: ElevatedButton.styleFrom(backgroundColor: Tokens.interactive, foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Tokens.radiusButton))),
                    child: Text(busy ? 'جارٍ الدخول…' : 'تسجيل الدخول'),
                  )),
              ],
            ]),
          ),
        ),
      ),
    );
  }
}
