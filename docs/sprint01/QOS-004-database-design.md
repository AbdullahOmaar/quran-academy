# QOS-004 — Fresh Database Design (تصميم قاعدة بيانات جديدة)

**المشروع:** أكاديمية تحفيظ قرآن (وِرد — اسم مقترح بانتظار اعتماد المالك) · **السبرنت:** Sprint 01 Architecture & Foundation · **التاريخ:** 2026-12-10
**المدخلات:** `QOS-003-domain-architecture.md` المعدلة · `gee-owner-decisions-prd-2026-12-10.md` · `gee-gate-verdict-2026-12-10.md` (**Approve with Conditions**).
**حالة النسخة:** معدّلة بشروط جي ثم بالتعديلات الخمسة لحكمه النهائي 2026-12-10 (§12) بانتظار اعتماده النهائي بإعادة عرض المتأثر فقط؛ تطبيق السكيما وRLS محجوب لحد الاعتماد.
**مخرجا البوابة:** ERD (§3–§5) + RLS Matrix (§7).
**حدود صريحة:** هذا **تصميم للاعتماد فقط** — لا تُطبق أي سكيما على أي قاعدة، ولا تُنقل مهاجرات مستر الـ139، ولا شاشات. التطبيق (OS-171) لا يبدأ قبل اعتماد ERD وRLS Matrix عند بوابة Sprint 01.

## 1. قواعد حاكمة

1. **قاعدة جديدة نظيفة** وSelective Extraction؛ لا نقل مهاجرات مستر.
2. **هوية عالمية منفصلة عن العضوية:** `persons` و`user_accounts` عالميان؛ `tenants` حد العزل؛ `tenant_memberships` تربط شخصًا بـTenant بدور ونطاق. نفس المحفّظ/الطالب/ولي الأمر قد يملك عضويات وعلاقات في Tenants كثيرة دون رؤية عابرة.
3. **Tenant Types:** `academy` و`independent_teacher_workspace`؛ المستقل ليس أكاديمية وهمية.
4. **`tenant_id` إلزامي** في كل جدول تشغيلي ومكرر عمدًا لسياسات RLS وقيود مركبة تمنع علاقات تشغيلية عابرة للـTenants. العلاقات العابرة المسموحة بنيويًا: Person بعضوياته، وGuardianRelationship/AccessGrant كتصريح وصول فقط.
5. **فروع من البداية** داخل Tenant؛ الفرع نطاق صلاحية لا حد عزل.
6. **محفّظ يرى حلقته فقط** داخل عضويته الحالية؛ عضويته في مركز آخر لا توسع رؤيته.
7. **بوابات ولي أمر/طالب:** لا جداول مباشرة؛ RPC توكن وصول عمره **15 دقيقة** مجزّأ ومقيد بعلاقة/عضوية، مع إلغاء وتدوير.
8. **Append-only:** `progress_events` و`audit_log` إلحاقيان؛ تصحيح تعويضي؛ **لا حذف فعلي بعد الإرسال** — إلغاء موثق قبل الاعتماد وتعويضي بعده.
9. **حالات ENUM/Lookup مضبوطة لا نص حر:** أنواع حالة معرّفة مركزيًا (Postgres ENUM أو Lookup FK بحسب قابلية التوسع) وانتقالات محكومة.
10. **روايات معمارية** ومقدار قيمة+وحدة؛ حفص واجهة فيز 1. مرجع قرآن عالمي قراءة فقط.
11. **مزامنة:** `client_operation_id` فريد داخل Tenant، مسودات بلا اعتماد قبل مزامنة، اعتماد يدوي دائمًا.
12. **ماليتان منفصلتان** واشتراك طالب مرن مرحليًا؛ رصيد حصص بالحضور المعتمد؛ محفّظ يرى حالة بلا مبالغ؛ مساعد قراءة فقط افتراضيًا.
13. **دعم فني:** لا وصول منصة مفتوح لبيانات تعليمية؛ استثناء مؤقت موثق بمنحة وصول محدودة Tenant/غرض/زمن وAudit.
14. معرفات UUID للتشغيلي، ومعرفات مرجع قرآن ثابتة.

## 2. اتفاقيات عامة

- كل جدول تشغيلي: `id uuid pk`, `tenant_id uuid not null`, `created_at`, `updated_at`، و`created_by_membership_id` حيث يلزم تدقيقيًا. جداول الهوية والمرجع والمنصة بلا `tenant_id` لأنها عالمية/منصية صراحة.
- الحالات **ENUM/Lookup مضبوطة** لا `text` حر: حالة ثابتة النطاق ENUM قاعدة، وحالة قابلة لتوسع منتج Lookup بـFK وانتقالات معلنة؛ لا قيمة حالة من العميل خارج القاموس.
- المال `amount_minor bigint` + عملة؛ مقدار قرآني أعمدة مضمنة: رواية، من/إلى سورة وآية، `amount_value` + `amount_unit` (ayah/page/juz/hizb) ومحسوب صفحة/جزء عند الكتابة.
- لا حذف فعلي تشغيلي؛ أرشفة/إلغاء موثق قبل اعتماد وتعويض بعد اعتماد/إرسال.
- فهارس `(tenant_id, created_at desc)` ومفاتيح بحث رئيسية؛ تفاصيل §5.
- **Composite FK صريحة (تعديل جي 1):** كل جدول تشغيلي أم يحمل `UNIQUE(tenant_id,id)`، وكل FK تشغيلية من ابن تكون مركبة `(tenant_id, <parent>_id) → parent(tenant_id,id)` لا FK مفردة على `id` وحده — بما فيها branch/halaqa/session/student_profile/teacher_profile/plan/assessment/subscription/invoice. لا استثناء إلا مرجع قرآن العالمي وهوية Person والعلاقات العالمية المعلنة في §6.

## 3. ERD

```mermaid
erDiagram
  PERSONS ||--o| USER_ACCOUNTS : "دخول"
  PERSONS ||--o{ TENANT_MEMBERSHIPS : "عضويات"
  TENANTS ||--o{ TENANT_MEMBERSHIPS : "أعضاء"
  TENANTS ||--o{ BRANCHES : "فروع"
  TENANTS ||--o{ PLATFORM_SUBSCRIPTIONS : "اشتراك منصة"
  PLATFORM_PLANS ||--o{ PLATFORM_SUBSCRIPTIONS : ""
  TENANT_MEMBERSHIPS ||--o| TEACHER_PROFILES : "ملف محفّظ"
  TENANT_MEMBERSHIPS ||--o| STUDENT_PROFILES : "ملف طالب"
  PERSONS ||--o{ GUARDIAN_RELATIONSHIPS : "ولي أمر"
  PERSONS ||--o{ GUARDIAN_RELATIONSHIPS : "شخص الطالب"
  GUARDIAN_RELATIONSHIPS ||--o{ GUARDIAN_ACCESS_GRANTS : "تصاريح"
  STUDENT_PROFILES ||--o{ GUARDIAN_ACCESS_GRANTS : "عضوية طالب"
  BRANCHES ||--o{ HALAQAT : ""
  TEACHER_PROFILES ||--o{ HALAQAT : "مسؤول"
  HALAQAT ||--o{ HALAQA_SCHEDULE_SLOTS : ""
  HALAQAT ||--o{ HALAQA_TEACHER_ASSIGNMENTS : "بدلاء"
  STUDENT_PROFILES ||--o{ ENROLLMENTS : ""
  HALAQAT ||--o{ ENROLLMENTS : ""
  HALAQAT ||--o{ SESSIONS : ""
  SESSIONS ||--o{ ATTENDANCE_RECORDS : ""
  STUDENT_PROFILES ||--o{ ATTENDANCE_RECORDS : ""
  STUDENT_PROFILES ||--o{ LEARNING_PLANS : "لكل مسار"
  LEARNING_PLANS ||--o{ MEMORIZATION_RECORDS : ""
  LEARNING_PLANS ||--o{ REVISION_RECORDS : ""
  STUDENT_PROFILES ||--o{ RECITATION_ASSESSMENTS : ""
  RECITATION_ASSESSMENTS ||--o{ ASSESSMENT_ERRORS : ""
  STUDENT_PROFILES ||--o{ APPROVAL_REQUESTS : ""
  STUDENT_PROFILES ||--o{ PROGRESS_EVENTS : ""
  STUDENT_PROFILES ||--o{ STUDENT_SUBSCRIPTIONS : ""
  STUDENT_SUBSCRIPTIONS ||--o{ INVOICES : ""
  INVOICES ||--o{ PAYMENTS : ""
  TENANTS ||--o{ PORTAL_SESSIONS : "توكن 15 دقيقة"
  TENANTS ||--o{ SUPPORT_ACCESS_GRANTS : "دعم مؤقت موثق"
  TENANTS ||--o{ AUDIT_LOG : ""
  TENANTS ||--o{ SYNC_OPERATIONS : ""
  SURAHS ||--o{ AYAHS : ""
```

ملاحظة رسم: كل علاقة تشغيلية تحمل `tenant_id` على طرفيها وتُقيّد مركبًا (§6). الاستثناءات العابرة الوحيدة `persons` وعلاقات ولي الأمر وتصاريحها، وهي لا تنقل بيانات تشغيلية. مرجع القرآن عالمي.

## 4. الجداول

### 4.1 Identity, Tenancy & Platform

| الجدول | أعمدة جوهرية | قيود |
|---|---|---|
| `persons` | `id`, `display_name`, `birth_date null`, `status` مضبوط | هوية عالمية؛ بلا tenant |
| `user_accounts` | `id`, `person_id fk unique`, `auth_user_id unique`, `status` | دخول لا يمنح وصولًا وحده |
| `tenants` | `id`, `tenant_type` ENUM (`academy`,`independent_teacher_workspace`), `name`, `slug unique`, `status`, `timezone`, `is_pilot` | حد عزل؛ لا أكاديمية وهمية للمستقل |
| `tenant_memberships` | `tenant_id`, `person_id fk`, `role` ENUM/lookup (owner/admin/teacher/assistant/student/guardian), `branch_scope_id null`, `status`, `permissions jsonb` للمساعد | فريد `(tenant_id,person_id,role)` و`UNIQUE(tenant_id,id)` و`UNIQUE(tenant_id,id,role)` و**`UNIQUE(tenant_id,id,person_id,role)`** (سلامة هوية الطالب P0، §6)؛ `branch_scope_id` إما null = Tenant كامل **لـowner/admin فقط بشرط مفروض في سياسة RLS لا مجرد افتراض إنشاء** (§7.1) أو فرع من نفس Tenant بـFK مركبة `(tenant_id,branch_scope_id)→branches(tenant_id,id)`؛ عضويات كثيرة لشخص عبر Tenants |
| `platform_plans` | `code unique`, `price_minor`, `max_active_students null`, `features jsonb` | مجاني حتى 15 نشطًا فرضية |
| `platform_subscriptions` | `tenant_id fk`, `plan_id fk`, `status`, `starts_at`, `ends_at`, snapshot سعر | نشط واحد لكل Tenant؛ منفصل عن مالية طلاب |
| `support_access_grants` | `tenant_id`, `support_user_id`, `granted_by_membership_id`, `purpose`, `scope`, `starts_at`, `expires_at`, `revoked_at` | وصول دعم مؤقت موثق فقط؛ كل قراءة Audit |

### 4.2 Tenant Ops وGuardian Access

| الجدول | أعمدة جوهرية | قيود |
|---|---|---|
| `branches` | `tenant_id`, `name`, `is_default`, `status` | افتراضي واحد لكل Tenant |
| `teacher_profiles` | `tenant_id`, `membership_id`, `role='teacher'` ثابت، `display_name`, `specialization`, `ijazah_riwayah_id null`, `status` | FK مركبة `(tenant_id,membership_id,role)→tenant_memberships(tenant_id,id,role)` تفرض عضوية بنفس Tenant وبدور teacher؛ فريد `(tenant_id,membership_id)` و`UNIQUE(tenant_id,id)` |
| `student_profiles` | `tenant_id`, `membership_id`, `role='student'` ثابت، `person_id` من العضوية، `status`, `goal`, `riwayah_id`, `joined_at`, `archived_at` | **FK مركبة رباعية `(tenant_id,membership_id,person_id,role)→tenant_memberships(tenant_id,id,person_id,role)`** تفرض تطابق Tenant والعضوية و`person_id` ودور student معًا، فلا يمكن أن يحمل الملف `person_id` مختلفًا عن شخص عضويته (P0)؛ `UNIQUE(tenant_id,id)` و`UNIQUE(tenant_id,id,person_id)` لترابط ولي الأمر (§6)؛ سجلات مركز لا تُدمج بآخر |
| `guardian_relationships` | `guardian_person_id fk`, `student_person_id fk`, `relation` lookup, `status` | `UNIQUE(id,student_person_id)` لفرض ترابط التصريح؛ هوية عابرة لا وصول تشغيلي وحدها |
| `guardian_access_grants` | `tenant_id`, `relationship_id`, `student_profile_id`, `student_person_id`, `branch_id null`, `is_primary`, `status`, `granted_by_membership_id` | ترابط مفروض قاعديًا (§6): FK `(relationship_id,student_person_id)→guardian_relationships(id,student_person_id)` وFK مركبة `(tenant_id,student_profile_id,student_person_id)→student_profiles(tenant_id,id,person_id)` وفرع اختياري من نفس Tenant؛ تصريح لكل عضوية طالب |
| `halaqat` | `tenant_id`, `branch_id`, `responsible_teacher_profile_id`, `name`, `type`, `mode` onsite/online/hybrid, فئة/سعة/رواية/حالة | حالات مضبوطة |
| `halaqa_schedule_slots` | `tenant_id`, `halaqa_id`, `weekday`, `starts_at`, `duration_minutes`, `flexibility` lookup | ثابت/مرن |
| `halaqa_teacher_assignments` | `tenant_id`, `halaqa_id`, `teacher_profile_id`, `kind`, فترة | نطاق بديل سارٍ فقط |
| `enrollments` | `tenant_id`, `student_profile_id`, `halaqa_id`, `status`, انتظار/فترة | نشط واحد لكل طالب/حلقة |
| `sessions` | `tenant_id`, `halaqa_id`, مجدول/منفذ, وقت, `mode`, `online_url null`, `kind` regular/makeup, `status`, `client_operation_id null` | تعويض مرتبط بأصله عند الحاجة |
| `attendance_records` | `tenant_id`, `session_id`, `student_profile_id`, `status`, `record_state`, مسجل/معتمد, `client_operation_id`, `cancelled_at/reason`, `corrects_id null` | لا حذف بعد إرسال؛ إلغاء موثق قبل اعتماد وتعويض بعده |

### 4.3 Quran Reference (عالمي، قراءة فقط)

| الجدول | أعمدة | قيود |
|---|---|---|
| `riwayat` | `id smallint pk`, `code unique` (hafs), `name_ar`, `is_ui_enabled bool` (حفص فقط فيز 1) | بلا `tenant_id` |
| `surahs` | `id smallint pk 1-114`, `name_ar`, `ayah_count`, `revelation_type` | مرجع ثابت |
| `ayahs` | `surah_id fk`, `ayah_number`, `juz`, `hizb`, `page` (مصحف المدينة)، `text` اختياري بحسب QOS-005 | PK `(surah_id, ayah_number)`؛ مصدر موحد موثق، لا توليد AI |

### 4.4 Learning

| الجدول | أعمدة جوهرية | قيود |
|---|---|---|
| `learning_plans` | `tenant_id`, `student_profile_id fk`, `riwayah_id fk`, `goal`, `status` (draft/active/paused/completed), `start_range` (أعمدة مقدار), `daily_new_amount`, `near_revision_rule jsonb`, `far_revision_rule jsonb`, `target_khatmah_date` | خطة نشطة واحدة لكل `(student_profile_id, riwayah_id, learning_track)`؛ مسارات متوازية مسموحة |
| `memorization_records` | `tenant_id`, `student_profile_id fk`, `plan_id fk`, `halaqa_id fk null`, `session_id fk null`, مقدار كامل, `record_state` (draft/synced/approved/corrected), `approved_by_teacher_profile_id fk`, `approved_at`, `client_operation_id`, `source_approval_request_id fk null` | لا اعتماد بلا محفّظ؛ فريد عملية عميل |
| `revision_records` | مثل الحفظ + `revision_kind` (near/far/manzil) | مستقل عن الحفظ والتسميع |
| `recitation_assessments` | `tenant_id`, `student_profile_id fk`, `teacher_profile_id fk` (مقيّم), `session_id fk null`, `halaqa_id fk null`, مقدار, `kind` (regular/juz_test/khatmah_test), `grade` (سلم معتمد), `repeat_required bool`, `note`, `record_state`, `client_operation_id` | تقييم معتمد بمحفّظ فقط |
| `assessment_errors` | `tenant_id`, `assessment_id fk`, `category` (memorization/forgetting/tajweed/makharij/hesitation/consolidation), `count int`, `surah_id/ayah_number null`, `note` | أخطاء مصنفة؛ موضع اختياري |
| `approval_requests` | `tenant_id`, `student_profile_id fk`, `submitted_by` (student), `kind` (memorization/revision), مقدار, `status` (submitted/under_review/approved/rejected), `reviewed_by_teacher_profile_id fk null`, `review_note`, `resulting_record_id uuid null` | اعتماد يولّد سجلًا رسميًا وحدث تقدم؛ رفض بسبب |
| `progress_events` | `tenant_id`, `student_profile_id fk`, `event_type` (memorization_approved/revision_approved/recitation_assessed/correction), `source_table`, `source_id uuid`, مقدار, `grade null`, `occurred_at`, `recorded_by_teacher_profile_id fk`, `corrects_event_id fk null`, `correction_reason` | **append-only**؛ فريد `(source_table, source_id, event_type)` لمنع ازدواج حدث من مصدر واحد |

### 4.5 Academy Finance وCommunication والبنية

| الجدول | أعمدة جوهرية | قيود |
|---|---|---|
| `student_subscriptions` | `tenant_id`, `student_profile_id fk`, `kind` lookup (monthly/session_pack/program/level) + `installment_plan_id null`, `exemption_reason null`, `status` (active/frozen/ended), `price_minor`, `currency`, `sessions_total int null`, `starts_on`, `frozen_from/to`, `freeze_reason` | منفصل عن منصة وعن حضور؛ رصيد حصص يُستهلك بالحضور المعتمد فقط (حكم جي) |
| `invoices` | `tenant_id`, `student_subscription_id fk`, `student_profile_id fk`, `period_start/end`, `subtotal_minor`, `discount_minor`, `total_minor`, `status` (draft/issued/partially_paid/paid/overdue/cancelled), `due_date`, `cancel_reason` | `total = subtotal - discount` check؛ إلغاء موثق |
| `payments` | `tenant_id`, `invoice_id fk`, `student_profile_id fk`, `amount_minor`, `channel` (cash/vodafone_cash/instapay/bank_transfer), `status` (proof_submitted/confirmed/rejected), `proof_storage_path null`, `submitted_by_guardian_person_id null`, `confirmed_by_membership_id null`, `confirmed_at`, `client_operation_id null` | غير المؤكد لا يغلق فاتورة؛ منع دفع زائد بقاعدة تطبيقية/trigger |
| `message_templates` | `tenant_id`, `code`, `channel` (whatsapp/push/portal), `body_ar`, `is_active` | فريد `(tenant_id, code, channel)` |
| `notifications` | `tenant_id`, `recipient_kind` (guardian/student/teacher/member), `recipient_id uuid`, `channel`, `template_code`, `payload jsonb`, `source_event`, `source_id uuid`, `status` (scheduled/sent/failed), `sent_at`, `failure_reason` | لا يعبر Tenant؛ مصدر موثق |
| `announcements` | `tenant_id`, `title`, `body_ar`, `audience` (all_guardians/halaqa/students), `halaqa_id fk null`, `published_at`, `created_by` | جمهور داخل Tenant فقط |
| `portal_sessions` | `person_id`, `subject_kind`, `scope` (tenant/student_profile/guardian_aggregate)، `tenant_id null`، `student_profile_id null`، `access_token_hash`, `access_expires_at` (**15 دقيقة**)، `refresh_token_hash`, `refresh_family_id`, `refresh_generation`, `refresh_expires_at`, `revoked_at`, `revoke_reason`, `failed_attempts`, `last_used_at` | لا خام؛ نطاق صريح لكل توكن، تدوير Refresh يبطل السابق، إلغاء فوري، حدود محاولات (§8)؛ `tenant_id=null` لا صلاحية عالمية |
| `audit_log` | `tenant_id null` (أفعال منصة), `actor_user_id`, `actor_membership_id null`, `action`, `entity_table`, `entity_id uuid`, `before jsonb`, `after jsonb`, `reason`, `created_at` | append-only؛ لا update/delete لأي دور تطبيقي |
| `sync_operations` | `tenant_id`, `client_operation_id uuid`, `device_id text`, `operation_kind`, `entity_table`, `entity_id uuid null`, `status` (received/applied/rejected/conflict), `received_at`, `applied_at`, `error` | فريد `(tenant_id, client_operation_id)`؛ سجل Idempotency |
| `domain_events` (outbox) | `tenant_id`, `event_type`, `aggregate_table`, `aggregate_id uuid`, `payload jsonb`, `occurred_at`, `processed_at null` | يُكتب بنفس معاملة الحدث؛ مستهلكون إشعارات/تقارير |


## 5. فهارس وقيود أداء وسلامة

- كل جدول تشغيلي: فهرس `(tenant_id, created_at desc)`؛ وجداول القوائم: `student_profiles(tenant_id,status,full_name)`, `halaqat(tenant_id,branch_id,status)`, `sessions(tenant_id,halaqa_id,starts_at)`, `attendance_records(session_id)`, `enrollments(halaqa_id,status)`.
- تعلم: `progress_events(tenant_id,student_profile_id,occurred_at desc)` و`(student_profile_id,event_type)`؛ سجلات حفظ/مراجعة/تسميع `(tenant_id,student_profile_id,record_state,created_at desc)`؛ `approval_requests(tenant_id,status,created_at)`.
- مالية: `invoices(tenant_id,status,due_date)`, `payments(invoice_id,status)`, `student_subscriptions(tenant_id,student_profile_id,status)`.
- مزامنة: فريد `(tenant_id,client_operation_id)` في `sync_operations` وكل جدول مسودات؛ `domain_events(processed_at) where processed_at is null`.
- مقادير: check أن `from_surah between 1 and 114` وآية ضمن عدد آيات سورتها (trigger/تحقق مرجعي عند الكتابة)، و`to` لا يسبق `from` إلا باتجاه مراجعة رجوعية صريح يقرره QOS-005.

## 6. منع العلاقات التشغيلية العابرة للـTenants

مفاتيح فريدة مركبة `(tenant_id,id)` على كل جدول تشغيلي أم، و**كل** FK تشغيلية مركبة `(tenant_id,parent_id)→parent(tenant_id,id)` بلا استثناء داخل التشغيل: فروع وحلقات ومواعيد وتعيينات وتسجيل وحصص وحضور وخطط وسجلات تعلم واشتراكات وفواتير ودفعات وإشعارات ومزامنة وتدقيق. يستحيل ربط طالب Tenant بحلقة Tenant آخر حتى لو أخطأ كود التطبيق، وRLS طبقة ثانية لا بديل عن القيد.
- ملفا المحفّظ والطالب مربوطان بعضوية بنفس Tenant وبالدور الصحيح عبر `UNIQUE(tenant_id,id,role)` في العضويات وFK ثلاثية بدور ثابت (§4.2).
- **سلامة هوية الطالب (P0 — تصحيح جي):** `tenant_memberships` يحمل `UNIQUE(tenant_id,id,person_id,role)`، و`student_profiles` يقيّد بـFK رباعية `(tenant_id,membership_id,person_id,role)→tenant_memberships(tenant_id,id,person_id,role)`؛ فيستحيل قاعديًا إنشاء أو تعديل ملف طالب بـ`person_id` لا يطابق شخص عضويته، وبذلك يبقى ترابط ولي الأمر (§6 أدناه) مبنيًا على هوية مضمونة لا على قيمة منسوخة. **اختبار إلزامي:** محاولة إدخال/تحديث ملف طالب بعضوية صحيحة و`person_id` مزوّر لشخص آخر تُرفض بخطأ FK، ومحاولة مماثلة بدور غير student تُرفض كذلك.
- فرع أي صف تشغيلي من نفس Tenant بـFK مركبة، و`branch_scope_id` في العضوية كذلك.
- **ترابط ولي الأمر مفروض في القاعدة:** `guardian_access_grants` يحمل `student_person_id` ويقيّد بـFK إلى `guardian_relationships(id,student_person_id)` وبـFK مركبة إلى `student_profiles(tenant_id,id,person_id)`، فلا يمكن تصريح علاقة لشخص على ملف طالب شخص آخر ولا على ملف Tenant آخر. تجميع عبر مراكز قراءة من تصاريح منفصلة، لا دمج صفوف.
الاستثناءات العالمية المعلنة فقط: `persons/user_accounts` و`guardian_relationships` ومرجع القرآن؛ وهي لا تحمل بيانات تشغيلية.

## 7. RLS Matrix

### 7.1 دوال مساعدة وحدود عضوية

- `auth_person_id()` من حساب الدخول. `is_tenant_member(tenant_id)`: عضوية نشطة للشخص في Tenant. `membership_role(tenant_id)` و`membership_branch_scope(tenant_id)`.
- **نطاق الفرع (تعديل جي 2 + توضيح RLS):** `branch_scope_id=null` لا يمنح نطاق Tenant كاملًا إلا إذا كان الدور owner/admin، وهذا **شرط داخل سياسة RLS نفسها** لا افتراض عند إنشاء العضوية: شرط النطاق في كل سياسة فرعية هو `(branch_scope_id is null and role in ('owner','admin')) or branch_id = branch_scope_id` في `USING` و`WITH CHECK` معًا؛ فعضوية محفّظ أو مساعد بنطاق غير محدد (null) لا ترى ولا تكتب شيئًا بنطاق شامل، وتبقى حدودها الأضيق (حلقات المحفّظ، صلاحيات المساعد المسماة داخل فرعه) هي الحاكمة. قيمة غير فارغة تحصر العضوية بذلك الفرع وحده في القراءة والكتابة معًا. **اختبار إلزامي:** مساعد ومحفّظ كلٌّ بعضوية `branch_scope_id=null` يُرفض وصولهما الشامل لصفوف فروع Tenant (قراءة وكتابة)، بينما owner/admin بنفس القيمة يصلان، ومساعد محصور بفرع يصل فرعه فقط. المحفّظ أضيق: حلقاته وطلابها فقط ولو كان فرعه أوسع. المساعد لا يتجاوز نطاق عضويته ولا صلاحياته المسماة، وكتابة خارج الفرع مرفوضة بـWITH CHECK حتى لو الصف الأصلي داخل النطاق. نقل عضوية لفرع آخر فعل مدير موثق لا يغيّر ملكية سجلات سابقة.
- `my_teacher_profile_id(tenant_id)`, `teacher_halaqa_ids(tenant_id)`, `teacher_student_profile_ids(tenant_id)`: داخل Tenant الحالي فقط؛ عضوية مركز آخر لا تدخل الحساب.
- `guardian_can_access_student_profile(student_profile_id)`: تصريح نشط يربط Person ولي الأمر بملف الطالب وTenantه؛ تجميع عبر مراكز يعيد كل ملف بحدوده.
- `is_platform_admin()` لا يمنح بيانات تعليمية؛ `has_support_grant(tenant_id, scope)` منحة دعم سارية موثقة فقط وتُسجل كل قراءة في Audit.
- ولي أمر/طالب لا سياسات جداول مباشرة؛ RPC بتوكن وصول 15 دقيقة يتحقق الشخص والعلاقة/العضوية وTenant كل طلب.
- مساعد قراءة فقط افتراضيًا؛ كتابة بصلاحية مسماة، ولا اعتماد تعليمي.

### 7.2 رموز المصفوفة

`✓` مسموح بشرط الصف · `—` ممنوع · `RPC` عبر بوابة توكن فقط · الشروط: **A** = `tenant_id` عضويته النشطة في Tenant الصف تحديدًا · **H** = داخل حلقات المحفّظ · **S** = طلاب حلقاته · **G** = أبناؤه فقط · **Self** = نفسه فقط · **P** = صلاحية مساعد صريحة · **Adm** = مدير أكاديمية.

| الجدول | مدير أكاديمية | محفّظ | مساعد | ولي أمر | طالب | منصة |
|---|---|---|---|---|---|---|
| `persons/user_accounts` | قراءة أعضاء Tenantه بحد أدنى | قراءة نفسه/طلابه | قراءة أعضاء A | قراءة نفسه RPC | قراءة نفسه RPC | إدارة حساب بلا تعليم |
| `tenants/tenant_memberships` | CRUD عضويات A | قراءة عضويته وفريق A | قراءة A | قراءة عضويات أبنائه RPC | قراءة عضوياته RPC | CRUD Tenant بلا تعليم |
| `guardian_relationships/access_grants` | CRUD تصاريح A | قراءة أولياء طلابه S | قراءة A | قراءة علاقاته وتصاريحه RPC | قراءة علاقاته RPC | — |
| `support_access_grants` | إنشاء/إلغاء A | — | — | — | — | قراءة بمنحة سارية فقط |
| `platform_plans` | قراءة | قراءة | قراءة | — | — | CRUD |
| `platform_subscriptions` | قراءة A | — | — | — | — | CRUD |
| `branches` | CRUD A | قراءة A | قراءة A (+كتابة P) | — | — | — |
| `teacher_profiles` | CRUD A | قراءة A، تعديل ملفه | قراءة A | — | — | — |
| `student_profiles` | CRUD A | قراءة S، تعديل ملاحظة تعليمية S | قراءة A (+إنشاء/تعديل P) | RPC قراءة G | RPC قراءة Self | — |
| `halaqat` | CRUD A | قراءة H، تعديل تشغيلي H | قراءة A (+كتابة P) | RPC قراءة حلقة ابنه | RPC قراءة حلقته | — |
| `halaqa_schedule_slots` | CRUD A | قراءة H | قراءة A (+كتابة P) | RPC قراءة | RPC قراءة | — |
| `halaqa_teacher_assignments` | CRUD A | قراءة تعييناته | قراءة A | — | — | — |
| `enrollments` | CRUD A | قراءة H | قراءة A (+كتابة P) | RPC قراءة G | RPC قراءة Self | — |
| `sessions` | CRUD A | قراءة/إنشاء/إغلاق H | قراءة A (+جدولة P) | RPC قراءة حصص ابنه | RPC قراءة حصصه | — |
| `attendance_records` | قراءة/تصحيح A بـAudit | إنشاء/قراءة/تصحيح H بـAudit | قراءة A (+تسجيل P) | RPC قراءة G | RPC قراءة Self | — |
| `riwayat/surahs/ayahs` | قراءة | قراءة | قراءة | RPC قراءة | RPC قراءة | كتابة مرجع فقط |
| `learning_plans` | قراءة/إنشاء A | CRUD خطط S | قراءة A | RPC قراءة G | RPC قراءة Self | — |
| `memorization_records` | قراءة A، اعتماد استثنائي موثق | إنشاء/اعتماد/قراءة S | قراءة A | RPC قراءة معتمد G | RPC قراءة Self | — |
| `revision_records` | قراءة A | إنشاء/اعتماد/قراءة S | قراءة A | RPC قراءة معتمد G | RPC قراءة Self | — |
| `recitation_assessments` | قراءة A | إنشاء/اعتماد/قراءة S | قراءة A | RPC قراءة معتمد G | RPC قراءة Self | — |
| `assessment_errors` | قراءة A | مع تقييمه S | قراءة A | RPC ضمن تقييم G | RPC Self | — |
| `approval_requests` | قراءة A | قراءة/اعتماد/رفض S | قراءة A | — | RPC إنشاء/قراءة Self | — |
| `progress_events` | قراءة A (إلحاق تعويضي بمحفّظ) | قراءة S، إلحاق عبر اعتماد فقط | قراءة A | RPC قراءة G | RPC قراءة Self | — |
| `student_subscriptions` | CRUD A | قراءة حالة S بلا مبالغ تفصيلية* | قراءة A (+كتابة P مالية) | RPC قراءة G | — | — |
| `invoices` | CRUD A | — | قراءة A (+إصدار P مالية) | RPC قراءة G | — | — |
| `payments` | قراءة/تأكيد/رفض A | — | قراءة A (+تسجيل P مالية) | RPC قراءة G + رفع إثبات | — | — |
| `message_templates` | CRUD A | قراءة A | قراءة A (+كتابة P) | — | — | — |
| `notifications` | قراءة A | قراءة موجهة له/طلابه | قراءة A | RPC قراءة موجهة له | RPC موجهة له | — |
| `announcements` | CRUD A | قراءة A | قراءة A (+نشر P) | RPC قراءة جمهوره | RPC قراءة جمهوره | — |
| `portal_sessions` | إصدار/إلغاء A (بلا قراءة خام) | — | — | — | — | — |
| `audit_log` | قراءة A | قراءة أفعاله | — | — | — | قراءة أفعال منصة |
| `sync_operations` | قراءة A | إنشاء/قراءة عملياته | قراءة A | — | — | — |
| `domain_events` | — (داخلي) | — | — | — | — | — (خدمة خلفية فقط) |

\* رؤية المحفّظ لحالة اشتراك طالب قرار اعتماد (§10) — الافتراضي حالة استمرارية بلا مبالغ.

**شكل السياسات (تعديل جي 4):** صف مصفوفة واحد لكل جدول بلا تكرار، وكل سياسة تُكتب بعمليات صريحة منفصلة (`select`/`insert`/`update`/`delete`) لا سياسة شاملة غامضة: `USING` يحدد الصفوف المرئية/القابلة للتعديل و`WITH CHECK` يفرض أن الصف بعد الكتابة داخل Tenant العضوية ونطاق فرعها وحلقتها وصلاحيتها. `delete` تشغيلي ممنوع لكل الأدوار التطبيقية ما لم يُذكر صراحة. مسؤول المنصة يدير Tenants وخططًا واشتراكات منصة فقط ولا يقرأ تعليمًا/مالية طلاب؛ مدير Tenant يدير داخل Tenantه ونطاقه فقط ولا يمنح نفسه عضوية Tenant آخر ولا يوسع نطاقه. الدعم بمنحة مؤقتة فقط. أي جدول جديد بلا صف مصفوفة وسياسات عمليات صريحة واختبارات عزل = مرفوض في المراجعة.

قواعد مصفوفة عامة: `delete` ممنوع تشغيليًا؛ لا حذف فعلي بعد إرسال، إلغاء موثق قبل اعتماد وتعويض بعده؛ `update` على `progress_events/audit_log` ممنوع؛ أي كتابة تشترط عضوية Tenant الصف ونطاق فرع/حلقة الفاعل (with check). نفس Person في أكاديميتين يُقيّم بعضوية كل Tenant منفصلة، وولي أمر يجمع فقط ملفات أبنائه المصرح بها.

## 8. RPCs بوابة التوكن والخدمات

- `portal_guardian_home(token)`, `portal_student_progress(token, student_profile_id)`, `portal_submit_payment_proof(token, invoice_id, storage_path)`, `portal_student_home(token)`, `portal_submit_achievement(token, kind, range)` — كلها تتحقق: hash توكن وصول عمره 15 دقيقة، انتهاء/إلغاء/تدوير، Person صاحب الجلسة، GuardianAccessGrant أو عضوية الطالب لكل Tenant، وأن المعروض معتمد فقط.
- **نطاق التوكن (تعديل جي 5):** كل جلسة بنطاق صريح (Tenant محدد، أو ملف طالب محدد، أو تجميع ولي أمر بتصاريحه)؛ طلب خارج النطاق يُرفض ولو التوكن سارٍ. `tenant_id=null` في جلسة تجميع لا يعني صلاحية عالمية أبدًا — الوصول يُشتق كل طلب من تصاريح نشطة فقط.
- **Refresh والتدوير:** Refresh Token مجزّأ بعائلة وجيل؛ كل استخدام يدوّر ويبطل السابق فورًا، وإعادة تقديم Refresh مبطل تُبطل العائلة كلها وتُسجل حدث أمان. لا إعادة Refresh بعد تدوير أو إلغاء.
- **إلغاء فوري:** `revoked_at` يوقف Access وRefresh معًا في الطلب التالي، وإلغاء عند تغيير كلمة سر/إنهاء عضوية/سحب تصريح ولي أمر.
- **منع ملف طالب آخر:** كل RPC بمعرف ملف يتحقق أن الملف داخل نطاق الجلسة وتصريحها؛ معرف صحيح لطالب آخر يرجع رفضًا لا بيانات ولا تأكيد وجود.
- **حدود محاولات:** عدّاد فشل لكل جلسة/شخص/IP مع تأخير متصاعد وقفل مؤقت بعد عتبة معلنة في التنفيذ، وتسجيل Audit للمحاولات المرفوضة دون تسريب سبب دقيق للعميل.
- توليد حصص من slots، اعتماد تسميع (ينشئ سجلًا + ProgressEvent + حدث نطاق بمعاملة واحدة)، مزامنة مسودات (تتحقق `client_operation_id` ونطاق حلقة المحفّظ قبل القبول)، إغلاق فاتورة عند تأكيد دفع — عمليات معاملية (transactional) لا كتابات متفرقة من العميل.
- مفاتيح خدمة خلفية (service role) لا تصل العميل أبدًا؛ استخدامها للإشعارات وoutbox ومهام مجدولة فقط.

## 9. مخاطر

1. **تسريب بين Tenants** أخطر خطر: يعالجه `tenant_id` إلزامي + FK مركبة + RLS + اختبارات عزل لكل جدول قبل أي إطلاق (بوابة QA).
2. **سطح توكن البوابة** سبق إصلاحه في مستر (`0138/0141`): كل RPC جديد مراجعة صلاحيات واختبار توكن ابن آخر.
3. **تكرار/فقد مزامنة:** فريد عملية عميل + sync_operations + لا اعتماد قبل مزامنة؛ اختبار إعادة إرسال وتعارض شرط Pilot.
4. **خلط ماليتين:** لا FK مشترك ومراجعة تقارير؛ خطأ تصميم لا خطأ عرض.
5. **تضخم progress_events/audit:** فهارس وأرشفة لاحقة؛ لا حذف تاريخ.
6. **صلاحيات مساعد فضفاضة:** افتراضي ضيق وصلاحيات مسماة؛ المالية والاعتماد التعليمي منفصلان.
7. **مرجع قرآن خاطئ المصدر:** QOS-005 يحسم المصدر والترميز قبل بذر أي بيانات؛ لا توليد AI للنص.
8. **حدود باقة منصة** تمنع إنشاء جديدًا فقط ولا تخفي بيانات — تنفيذها خدمة لا RLS وحدها.

## 10. أحكام جي وما تبقى للاعتماد

حُسم: Tenant/Workspace للمستقل، عضويات متعددة وولي أمر عبر مراكز، ENUM/Lookup لا نص حر، Append-only ولا حذف بعد إرسال، توكن RPC 15 دقيقة، دعم مؤقت موثق، محفّظ حالة اشتراك بلا مبالغ، مساعد قراءة فقط، رصيد حصص بالحضور المعتمد، خطة لكل مسار.
يبقى لاعتماد النسخة المعدلة: ERD بعد الهوية/العضويات، RLS حدود العضوية، واختبار العزل الحاسم لاحقًا في Sprint 02 (نفس محفّظ في أكاديميتين وولي أمر لطالبين في مركزين بلا رؤية غير مصرحة).

**بوابة:** اعتماد ERD وRLS Matrix (أو تعديلاتهما المسجلة) شرط بدء OS-171 سكيما؛ لا تطبيق قبل ذلك.


## 11. تعديلات حكم جي 2026-12-10

- أُضيفت طبقة هوية عالمية `persons/user_accounts` و`tenants` بأنواعها و`tenant_memberships`، وحل `tenant_id` محل حد الأكاديمية الواحدة.
- حُوّلت ملفات المحفّظ/الطالب لملفات عضوية، وأُضيفت علاقات ولي أمر وتصاريح وصول عبر Tenants وفروع دون دمج سجلات.
- حُدث ERD والجداول وRLS Matrix لحدود عضوية، وتوكن RPC صار 15 دقيقة، والدعم منحة مؤقتة موثقة، والحالات ENUM/Lookup، ولا حذف بعد إرسال.
- لا تطبيق سكيما قبل اعتماد جي للنسخة المعدلة وفتح Sprint 02.

## 12. إغلاق تعديلات جي الخمسة (حكم نهائي 2026-12-10)

| # | التعديل | موضع إغلاقه في هذه الوثيقة |
|---|---|---|
| 1 | Composite FK صريحة لكل علاقة تشغيلية + `UNIQUE(tenant_id,id)` + ملفا محفّظ/طالب بعضوية نفس Tenant وبالدور الصحيح | §2 قاعدة FK المركبة، §4.2 قيود العضوية والملفين، §6 — **كان مغلقًا جزئيًا بحكم جي (Approve with Changes) وأُغلق بتصحيح سلامة هوية الطالب P0: `UNIQUE(tenant_id,id,person_id,role)` + FK رباعية من `student_profiles` + اختبار تزوير `person_id`** (§4.1، §4.2، §6) بانتظار اعتماد جي النهائي |
| 2 | ضبط `branch_scope_id`: Tenant كامل × محصورة بفرع، محفّظ حلقاته فقط، مساعد لا يتجاوز نطاقه، فرع من نفس Tenant | §4.1 `tenant_memberships`، §4.2، §7.1 نطاق الفرع — **مغلق تصميميًا**، وتوضيح RLS مضاف: null شامل لـowner/admin فقط بشرط في السياسة + اختبار رفض مساعد/محفّظ بنطاق غير محدد |
| 3 | فرض ترابط GuardianRelationship × GuardianAccessGrant × StudentProfile في قاعدة البيانات | §4.2 قيود العلاقة والتصريح، §6 ترابط ولي الأمر |
| 4 | RLS صف واحد لكل جدول بعمليات صريحة USING/WITH CHECK ونطاق فرع وحدود مسؤول منصة ومدير Tenant بلا تكرار | §7.2 مصفوفة بلا صفوف مكررة + شكل السياسات |
| 5 | Portal/RPC: نطاق توكن، منع إعادة Refresh بعد تدوير، إلغاء فوري، منع RPC بملف طالب آخر، حدود محاولات، `tenant_id=null` لا صلاحية عالمية | §4.5 `portal_sessions`، §8 |

الحالة بحكم جي **Approve with Changes**: التعديلات 2–5 مغلقة تصميميًا، والتعديل 1 كان مغلقًا جزئيًا وأُغلق بتصحيح P0 أعلاه مع توضيح RLS لنطاق الفرع — الكل بانتظار اعتماد جي النهائي بإعادة عرض المتأثر فقط، ولم يُمنح الاعتماد النهائي بعد. تطبيق السكيما وRLS محجوب لحد الاعتماد، واختبار العزل الحاسم شرط قبل الانتقال من Core Platform.
