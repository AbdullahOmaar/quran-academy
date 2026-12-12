import type { MembershipRole } from '../domain/identity';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
const SCHEMA = 'quran_academy';

export type AppContext = {
  personId: string;
  tenantId: string;
  membershipId: string;
  role: 'owner' | 'admin' | 'teacher' | 'assistant' | 'student' | 'guardian';
  studentProfileId?: string;
  teacherProfileId?: string;
  displayName: string;
  avatarUrl?: string;
};

export type AcademySession = {
  id: string; title: string; starts_at: string; ends_at: string; status: string;
  provider: string | null; join_url: string | null; teacher_profile_id: string; halaqa_id: string;
};

export type WirdEntry = {
  id: string; recorded_on: string; range_text: string; surah: string | null;
  from_ayah: number | null; to_ayah: number | null; amount_pages: number | null;
  grade: string; status: string; notes: string | null;
};

export type Evaluation = {
  id: string; evaluation_type: 'student' | 'teacher'; score: number;
  criteria: Record<string, number>; comment: string | null; status: string; created_at: string;
  student_profile_id: string | null; teacher_profile_id: string | null; session_id: string | null;
};

export type Conversation = { id: string; subject: string | null; updated_at: string; unread_count: number };
export type ChatMessage = { id: string; conversation_id: string; sender_person_id: string; body: string; created_at: string; read_at: string | null };
export type AppNotification = { id: string; title: string; body: string; href: string; created_at: string; read_at: string | null };

function token() {
  const value = sessionStorage.getItem('wird-token') || localStorage.getItem('werd_access_token');
  if (!value) throw new Error('سجّل الدخول أولًا للوصول إلى بياناتك.');
  return value;
}
function config() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) throw new Error('اتصال قاعدة البيانات غير مهيأ. أضف إعدادات Supabase للويب.');
  return { url: SUPABASE_URL.replace(/\/$/, ''), anon: SUPABASE_ANON_KEY, access: token() };
}
async function rest<T>(table: string, query = 'select=*', init: RequestInit = {}): Promise<T> {
  const c = config();
  const response = await fetch(`${c.url}/rest/v1/${table}?${query}`, {
    ...init,
    headers: {
      apikey: c.anon, Authorization: `Bearer ${c.access}`,
      'Accept-Profile': SCHEMA, 'Content-Profile': SCHEMA,
      'Content-Type': 'application/json', Prefer: 'return=representation',
      ...(init.headers || {}),
    },
  });
  const body = await response.text();
  if (!response.ok) {
    let message = body;
    try { const parsed = JSON.parse(body) as { message?: string; details?: string; hint?: string }; message = parsed.message || parsed.details || body; } catch { /* retain response text */ }
    throw new Error(message || `تعذر تنفيذ الطلب (${response.status})`);
  }
  return (body ? JSON.parse(body) : null) as T;
}
async function rpc<T>(name: string, args: Record<string, unknown>): Promise<T> {
  return rest<T>(`rpc/${name}`, '', { method: 'POST', body: JSON.stringify(args) });
}

export async function getAppContext(): Promise<AppContext> {
  const c = config();
  const authResponse = await fetch(`${c.url}/auth/v1/user`, { headers: { apikey: c.anon, Authorization: `Bearer ${c.access}` } });
  if (!authResponse.ok) throw new Error('انتهت جلسة الدخول. سجّل الدخول مرة أخرى.');
  const authUser = await authResponse.json() as { id: string; user_metadata?: { avatar_url?: string; full_name?: string; name?: string } };
  const accounts = await rest<{ person_id: string }[]>('user_accounts', `select=person_id&auth_user_id=eq.${authUser.id}&limit=1`);
  const personId = accounts[0]?.person_id;
  if (!personId) throw new Error('الحساب غير مرتبط بملف مستخدم داخل الأكاديمية.');
  const memberships = await rest<{ id: string; tenant_id: string; role: AppContext['role']; status: string }[]>(
    'tenant_memberships', `select=id,tenant_id,role,status&person_id=eq.${personId}&status=eq.active&limit=10`,
  );
  const membership = memberships[0];
  if (!membership) throw new Error('لا توجد عضوية نشطة لهذا الحساب.');
  const person = await rest<{ display_name: string }[]>('persons', `select=display_name&id=eq.${personId}&limit=1`);
  const context: AppContext = { personId, tenantId: membership.tenant_id, membershipId: membership.id, role: membership.role, displayName: person[0]?.display_name || authUser.user_metadata?.full_name || authUser.user_metadata?.name || 'مستخدم وِرد', avatarUrl: authUser.user_metadata?.avatar_url };
  if (membership.role === 'student') {
    const rows = await rest<{ id: string }[]>('student_profiles', `select=id&tenant_id=eq.${context.tenantId}&membership_id=eq.${membership.id}&limit=1`);
    context.studentProfileId = rows[0]?.id;
  }
  if (membership.role === 'teacher') {
    const rows = await rest<{ id: string }[]>('teacher_profiles', `select=id&tenant_id=eq.${context.tenantId}&membership_id=eq.${membership.id}&limit=1`);
    context.teacherProfileId = rows[0]?.id;
  }
  return context;
}

export async function listSessions(context: AppContext): Promise<AcademySession[]> {
  if (context.studentProfileId) {
    const links = await rest<{ session_id: string }[]>('session_participants', `select=session_id&tenant_id=eq.${context.tenantId}&student_profile_id=eq.${context.studentProfileId}`);
    if (!links.length) return [];
    const ids = links.map((x) => x.session_id).join(',');
    return rest('academy_sessions', `select=*&tenant_id=eq.${context.tenantId}&id=in.(${ids})&order=starts_at.asc`);
  }
  if (context.teacherProfileId) return rest('academy_sessions', `select=*&tenant_id=eq.${context.tenantId}&teacher_profile_id=eq.${context.teacherProfileId}&order=starts_at.asc`);
  if (context.role === 'owner' || context.role === 'admin') return rest('academy_sessions', `select=*&tenant_id=eq.${context.tenantId}&order=starts_at.asc`);
  return [];
}

export async function listSessionStudentIds(context: AppContext, sessionId: string): Promise<string[]> {
  if (!context.teacherProfileId && !['owner','admin'].includes(context.role)) return [];
  const rows = await rest<{ student_profile_id: string }[]>('session_participants', `select=student_profile_id&tenant_id=eq.${context.tenantId}&session_id=eq.${sessionId}`);
  return rows.map(row => row.student_profile_id);
}

export async function listWird(context: AppContext): Promise<WirdEntry[]> {
  if (!context.studentProfileId && !context.teacherProfileId && !['owner','admin'].includes(context.role)) return [];
  const query = context.studentProfileId
    ? `select=id,recorded_on,range_text,surah,from_ayah,to_ayah,amount_pages,grade,status,notes&tenant_id=eq.${context.tenantId}&student_profile_id=eq.${context.studentProfileId}&order=recorded_on.desc`
    : `select=id,recorded_on,range_text,surah,from_ayah,to_ayah,amount_pages,grade,status,notes&tenant_id=eq.${context.tenantId}&order=recorded_on.desc`;
  return rest('recitations', query);
}

export async function saveWird(context: AppContext, input: {
  student_profile_id: string; teacher_profile_id?: string; recorded_on: string; range_text: string;
  surah?: string; from_ayah?: number; to_ayah?: number; amount_pages?: number; grade: string; notes?: string;
}, id?: string): Promise<WirdEntry> {
  if (!['owner','admin'].includes(context.role) && !context.teacherProfileId) throw new Error('غير مسموح بتسجيل التسميع لهذا الحساب.');
  if (!input.range_text.trim()) throw new Error('اكتب مقدار الورد أو نطاق التسميع.');
  if (input.from_ayah && input.to_ayah && input.to_ayah < input.from_ayah) throw new Error('نهاية الآيات يجب أن تكون بعد بدايتها.');
  if (input.amount_pages !== undefined && input.amount_pages <= 0) throw new Error('عدد الصفحات يجب أن يكون أكبر من صفر.');
  const payload = { ...input, tenant_id: context.tenantId, status: 'submitted', teacher_profile_id: input.teacher_profile_id || context.teacherProfileId || null, recorded_by_person_id: context.personId };
  const rows = await rest<WirdEntry[]>(id ? `recitations?id=eq.${id}` : 'recitations', '', {
    method: id ? 'PATCH' : 'POST', body: JSON.stringify({ ...payload, updated_at: new Date().toISOString() }),
  });
  if (!rows[0]) throw new Error('لم يتم حفظ سجل الورد.');
  return rows[0];
}

export async function listEvaluations(context: AppContext): Promise<Evaluation[]> {
  const filter = context.studentProfileId ? `student_profile_id=eq.${context.studentProfileId}`
    : context.teacherProfileId ? `teacher_profile_id=eq.${context.teacherProfileId}` : '';
  return rest('evaluations', `select=*&tenant_id=eq.${context.tenantId}${filter ? `&${filter}` : ''}&order=created_at.desc`);
}

export async function createEvaluation(context: AppContext, input: {
  evaluation_type: 'student' | 'teacher'; session_id: string; score: number;
  student_profile_id?: string; teacher_profile_id?: string; criteria?: Record<string, number>; comment?: string;
}): Promise<Evaluation> {
  if (!Number.isInteger(input.score) || input.score < 1 || input.score > 5) throw new Error('التقييم يجب أن يكون من نجمة إلى خمس نجوم.');
  if (input.evaluation_type === 'student' && (!context.teacherProfileId || !input.student_profile_id)) throw new Error('هذا التقييم متاح للمعلم المعيّن فقط.');
  if (input.evaluation_type === 'teacher' && (!context.studentProfileId || !input.teacher_profile_id)) throw new Error('هذا التقييم متاح للطالب صاحب الحصة فقط.');
  const rows = await rest<Evaluation[]>('evaluations', '', { method: 'POST', body: JSON.stringify({
    tenant_id: context.tenantId, evaluator_person_id: context.personId, ...input, criteria: input.criteria ?? {},
    comment: input.comment?.trim() || null,
  }) });
  if (!rows[0]) throw new Error('تعذر حفظ التقييم.');
  return rows[0];
}

export async function listConversations(context: AppContext): Promise<Conversation[]> {
  const links = await rest<{ conversation_id: string; last_read_at: string | null }[]>(
    'conversation_participants', `select=conversation_id,last_read_at&tenant_id=eq.${context.tenantId}&membership_id=eq.${context.membershipId}`,
  );
  if (!links.length) return [];
  const ids = links.map((x) => x.conversation_id).join(',');
  const conversations = await rest<{ id: string; subject: string | null; updated_at: string }[]>(
    'conversations', `select=id,subject,updated_at&tenant_id=eq.${context.tenantId}&id=in.(${ids})&order=updated_at.desc`,
  );
  return Promise.all(conversations.map(async (conversation) => {
    const link = links.find((x) => x.conversation_id === conversation.id);
    const unread = await rest<{ id: string }[]>('messages',
      `select=id&tenant_id=eq.${context.tenantId}&conversation_id=eq.${conversation.id}&sender_person_id=neq.${context.personId}${link?.last_read_at ? `&created_at=gt.${encodeURIComponent(link.last_read_at)}` : ''}`);
    return { ...conversation, unread_count: unread.length };
  }));
}
export async function listMessages(context: AppContext, conversationId: string): Promise<ChatMessage[]> {
  return rest('messages', `select=id,conversation_id,sender_person_id,body,created_at,read_at&tenant_id=eq.${context.tenantId}&conversation_id=eq.${conversationId}&order=created_at.asc&limit=200`);
}
export async function sendMessage(context: AppContext, conversationId: string, body: string): Promise<ChatMessage> {
  const clean = body.trim();
  if (!clean || clean.length > 5000) throw new Error('الرسالة مطلوبة وبحد أقصى ٥٠٠٠ حرف.');
  const rows = await rest<ChatMessage[]>('messages', '', { method: 'POST', body: JSON.stringify({
    tenant_id: context.tenantId, conversation_id: conversationId, sender_person_id: context.personId, body: clean,
  }) });
  if (!rows[0]) throw new Error('تعذر إرسال الرسالة.');
  return rows[0];
}
export async function markConversationRead(context: AppContext, conversationId: string) {
  await rest('conversation_participants', `tenant_id=eq.${context.tenantId}&conversation_id=eq.${conversationId}&membership_id=eq.${context.membershipId}`, {
    method: 'PATCH', body: JSON.stringify({ last_read_at: new Date().toISOString() }),
  });
}
export async function startConversation(context: AppContext, otherMembershipId: string, subject?: string): Promise<string> {
  return rpc('qa_create_conversation', { p_tenant: context.tenantId, p_other_membership: otherMembershipId, p_subject: subject ?? null });
}

export async function listNotifications(context: AppContext): Promise<AppNotification[]> {
  return rest('notifications', `select=id,title,body,href,created_at,read_at&tenant_id=eq.${context.tenantId}&recipient_person_id=eq.${context.personId}&order=created_at.desc&limit=50`);
}

export async function markNotificationRead(context: AppContext, notificationId: string): Promise<void> {
  await rest('notifications', `id=eq.${notificationId}&tenant_id=eq.${context.tenantId}&recipient_person_id=eq.${context.personId}`, { method: 'PATCH', body: JSON.stringify({ read_at: new Date().toISOString() }) });
}

export async function markAllNotificationsRead(context: AppContext): Promise<void> {
  await rest('notifications', `tenant_id=eq.${context.tenantId}&recipient_person_id=eq.${context.personId}&read_at=is.null`, { method: 'PATCH', body: JSON.stringify({ read_at: new Date().toISOString() }) });
}

export async function adminCreateUser(context: AppContext, input: { display_name: string; phone: string; role: 'student' | 'teacher' | 'assistant'; branch_scope_id?: string | null }) {
  if (!['owner','admin'].includes(context.role)) throw new Error('هذه العملية متاحة للإدارة فقط.');
  const c = config();
  const response = await fetch(`${c.url}/functions/v1/admin-create-user`, {
    method: 'POST', headers: { apikey: c.anon, Authorization: `Bearer ${c.access}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenant_id: context.tenantId, ...input }),
  });
  const data = await response.json() as { error?: string; message?: string; phone?: string };
  if (!response.ok) throw new Error(data.message || data.error || 'تعذر إضافة المستخدم.');
  return data;
}

export async function adminCreateSession(context: AppContext, input: {
  halaqa_id: string; teacher_profile_id: string; title: string; starts_at: string; ends_at: string;
  student_ids: string[]; provider?: string; join_url?: string;
}) {
  if (!['owner','admin'].includes(context.role)) throw new Error('إنشاء الحصص متاح للإدارة فقط.');
  const start = new Date(input.starts_at); const end = new Date(input.ends_at);
  if (!Number.isFinite(start.getTime()) || !Number.isFinite(end.getTime()) || end <= start) throw new Error('وقت نهاية الحصة يجب أن يكون بعد وقت بدايتها.');
  return rpc<string>('qa_admin_create_session', {
    p_tenant: context.tenantId, p_halaqa: input.halaqa_id, p_teacher: input.teacher_profile_id,
    p_title: input.title.trim(), p_starts_at: start.toISOString(), p_ends_at: end.toISOString(),
    p_student_ids: input.student_ids, p_provider: input.provider || null, p_join_url: input.join_url || null,
  });
}

export async function listAdminChoices(context: AppContext) {
  if (!['owner','admin'].includes(context.role)) throw new Error('غير مصرح.');
  const [students, teachers, halaqat] = await Promise.all([
    rest<{id:string;person_id:string}[]>('student_profiles', `select=id,person_id&tenant_id=eq.${context.tenantId}`),
    rest<{id:string;person_id:string}[]>('teacher_profiles', `select=id,person_id&tenant_id=eq.${context.tenantId}`),
    rest<{id:string;name:string;teacher_profile_id:string}[]>('halaqat', `select=id,name,teacher_profile_id&tenant_id=eq.${context.tenantId}`),
  ]);
  return { students, teachers, halaqat };
}
