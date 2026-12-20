import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
const sync = readFileSync(new URL('../src/lib/sync.tsx', import.meta.url), 'utf8');
const migration = readFileSync(new URL('../../../supabase/migrations/20261216180000_wird_053_057_chat_reminders_privacy_reviews.sql', import.meta.url), 'utf8');
const workflow = readFileSync(new URL('../../../.github/workflows/database-schema.yml', import.meta.url), 'utf8');

test('WIRD-053 realtime chat is scoped to the authenticated conversation and has a polling fallback', () => {
  assert.ok(sync.includes(".channel(`academy-chat:${context.academyId}:${context.conversationId}:${context.user.id}`)"));
  assert.ok(sync.includes("schema: 'quran_academy'") && sync.includes("table: 'messages'"));
  assert.ok(sync.includes("filter: `conversation_id=eq.${context.conversationId}`"));
  assert.ok(sync.includes('removeChannel(channel)'));
  assert.ok(app.includes('subscribeAcademyChatMessages(studentId,teacherId'));
  assert.ok(app.includes("status==='SUBSCRIBED'") && app.includes("status==='CHANNEL_ERROR'"));
  assert.ok(app.includes('startFallback') && app.includes('setInterval(()=>{if(!realtimeReady)void refresh()},10000)'));
});

test('WIRD-054 email delivery is honestly marked coming soon; no provider is fabricated', () => {
  assert.ok(app.includes("uiText('قريبًا','Coming soon')"));
  assert.ok(app.includes('إرسال الإشعارات عبر البريد الإلكتروني غير مفعّل بعد'));
  assert.ok(app.includes('Email delivery is not enabled yet'));
  assert.ok(!migration.includes('resend.com') && !migration.includes('sendgrid') && !migration.includes('smtp_password'));
});

test('WIRD-055 reminders use server-side idempotency for authenticated users and a per-session fallback for demo mode', () => {
  assert.ok(sync.includes("rpc('enqueue_session_reminder'"));
  assert.ok(migration.includes("'session_reminder:15m:' || p_session_id::text || ':' || v_user_id::text"));
  assert.ok(migration.includes('on conflict (academy_id, idempotency_key) where idempotency_key is not null do nothing'));
  assert.ok(app.includes('enqueueAcademySessionReminder(session.id)'));
  assert.ok(app.includes('reminderClaims.current.has(key)') && app.includes('reminderClaims.current.add(key)'));
});

test('WIRD-056 social content starts private and only admin moderation can publish', () => {
  assert.ok(migration.includes('owner_user_id=(select auth.uid()) and is_published=false'));
  assert.ok(migration.includes('private.prevent_profile_owner_publication'));
  assert.ok(migration.includes('only academy admins can publish profile content'));
  assert.ok(migration.includes('protect_profile_posts_publication') && migration.includes('protect_profile_videos_publication'));
});

test('WIRD-057 student reviews require the exact completed session and stay hidden until admin approval', () => {
  assert.ok(migration.includes("s.status='completed'"));
  assert.ok(migration.includes('s.student_id=teacher_reviews.student_id'));
  assert.ok(migration.includes('s.teacher_id=teacher_reviews.teacher_id'));
  assert.ok(migration.includes('is_visible=false'));
  assert.ok(migration.includes('prevent_duplicate_teacher_review'));
  assert.ok(migration.includes('is_visible\n      and exists'));
  assert.ok(sync.includes("from('teacher_reviews').insert"));
  assert.ok(app.includes('function StudentTeacherReview('));
  assert.ok(app.includes('className="lesson-bottom-sheet"'));
  assert.ok(app.includes('Awaiting admin approval'));
});

test('the database workflow runs the new post-migration security contract', () => {
  assert.ok(workflow.includes('supabase/tests/wird_053_057_communication_contract.sql'));
});

test('WIRD-023 read receipts use the existing read_at field and participant-only RPC', () => {
  const migration = readFileSync(new URL('../../../supabase/migrations/20261217100000_wird_023_chat_read_receipts.sql', import.meta.url), 'utf8');
  const schema = readFileSync(new URL('../../../supabase/schema.sql', import.meta.url), 'utf8');
  assert.ok(migration.includes('mark_conversation_messages_read'));
  assert.ok(migration.includes('private.is_student_self') && migration.includes('private.is_teacher_assigned'));
  assert.ok(migration.includes('security invoker') && migration.includes('private.mark_conversation_messages_read'));
  assert.ok(migration.includes('m.sender_id<>v_user_id') && migration.includes('m.read_at is null'));
  assert.ok(migration.includes('revoke all on function') && migration.includes('to authenticated'));
  assert.ok(schema.includes('mark_conversation_messages_read'));
  assert.ok(sync.includes("rpc('mark_conversation_messages_read'"));
  assert.ok(sync.includes("select('id,sender_id,body,created_at,read_at')"));
  assert.ok(sync.includes("event: 'UPDATE'"));
  assert.ok(app.includes('messageIdsRef.current.has(sent.id)') && app.includes('sendingRef.current'));
  assert.ok(app.includes("item.role===senderRole&&item.read") && app.includes("key={item.id||raw}"));
});

test('WIRD-023 chat codec preserves legacy messages and scopes read state to server-backed IDs', () => {
  const model = readFileSync(new URL('../src/lib/academy-model.ts', import.meta.url), 'utf8');
  assert.ok(model.includes('chat:v2') && model.includes('chat:v1'));
  assert.ok(model.includes("read:current[3]==='read'"));
});

test('WIRD-024 profile videos keep unpublished rows private at the RLS boundary', () => {
  const privacyMigration = readFileSync(new URL('../../../supabase/migrations/20261217110000_wird_024_profile_video_privacy.sql', import.meta.url), 'utf8');
  const sqlContract = readFileSync(new URL('../../../supabase/tests/wird_053_057_communication_contract.sql', import.meta.url), 'utf8');
  assert.ok(privacyMigration.includes('drop policy if exists profile_videos_member_read'));
  assert.ok(privacyMigration.includes('private.is_academy_admin(academy_id)'));
  assert.ok(privacyMigration.includes('owner_user_id=(select auth.uid())'));
  assert.ok(privacyMigration.includes('is_published'));
  assert.ok(privacyMigration.includes('m.is_active'));
  assert.ok(privacyMigration.includes('revoke all on quran_academy.profile_posts,quran_academy.profile_videos from public,anon'));
  assert.ok(sqlContract.includes('WIRD-024 profile videos must be visible only to owner/admin'));
  assert.ok(sqlContract.includes("has_table_privilege('anon','quran_academy.profile_videos','SELECT')"));
});

test('WIRD-024 owner sees intro-video moderation state and the profile explains the private audience', () => {
  assert.ok(sync.includes('introVideoIsPublished'));
  assert.ok(sync.includes('introVideoIsPublished:Boolean(intro?.is_published)'));
  assert.ok(app.includes("social.introVideoIsPublished===false"));
  assert.ok(app.includes('المسودات والمنشورات والفيديوهات'));
  assert.ok(app.includes('Drafts, posts and videos'));
});

test('WIRD-058 chat uses a fixed bottom composer while only the message history scrolls', () => {
  const chatStyles = readFileSync(new URL('../src/styles/01-calendar-and-operations.css', import.meta.url), 'utf8');
  const messageStyles = readFileSync(new URL('../src/design-system.css', import.meta.url), 'utf8');
  assert.match(chatStyles, /\.chat-workspace \.chat-compose\{[\s\S]*?position:fixed/);
  assert.ok(chatStyles.includes('bottom:var(--wird-bottom-nav-height,68px)'));
  assert.match(messageStyles, /\.chat-messages\{[\s\S]*?overflow-y:auto/);
  assert.ok(chatStyles.includes('padding-bottom:calc(var(--wird-bottom-nav-height,68px) + 78px)'));
  assert.ok(chatStyles.includes('@media(min-width:761px){.chat-workspace .chat-compose{bottom:0}}'));
  assert.doesNotMatch(chatStyles, /\.chat-workspace \.chat-compose\{[^}]*position:sticky/);
});

test('WIRD-058 internal role surfaces consume the shared Nusuk-derived light and dark tokens', () => {
  const designSystem = readFileSync(new URL('../src/design-system.css', import.meta.url), 'utf8');
  const roleStyles = readFileSync(new URL('../src/styles/02-role-overviews-and-shell.css', import.meta.url), 'utf8');
  assert.ok(designSystem.includes('--card-bg-raised:'));
  assert.ok(designSystem.includes('body[data-theme=\"dark\"]'));
  assert.ok(roleStyles.includes('.app-shell .compact-card,.app-shell .compact-stats article'));
  assert.ok(roleStyles.includes('background:var(--card-bg)'));
  assert.ok(roleStyles.includes('border-inline-start:3px solid #c6a56b'));
});

test('WIRD-058 live role matrix proves the chat composer stays fixed above the persistent navigation at both viewports', () => {
  const matrix = readFileSync(new URL('./live-role-screen-matrix.mjs', import.meta.url), 'utf8');
  assert.ok(matrix.includes("const chatRoute = '/' + role.key + '?tab=chat'"));
  assert.ok(matrix.includes("getComputedStyle(composer).position"));
  assert.ok(matrix.includes('panelComposerClearance'));
  assert.ok(matrix.includes('viewport.width === 390 && chatGeometry.panelComposerClearance > 48'));
  assert.ok(matrix.includes('messagesOverflowY !== \'auto\''));
  assert.ok(matrix.includes('expectedClearance < -1 || expectedClearance > 2'));
});
