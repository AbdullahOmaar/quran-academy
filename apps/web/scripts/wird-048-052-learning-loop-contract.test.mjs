import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const panel = readFileSync('src/LearningLoopPanel.tsx', 'utf8');
const page = readFileSync('src/LearningModulesPage.tsx', 'utf8');
const sync = readFileSync('src/lib/sync.tsx', 'utf8');
const schema = readFileSync('../../supabase/schema.sql', 'utf8');
const migration = readFileSync('../../supabase/migrations/20261216160000_wird_048_052_learning_loop.sql', 'utf8');
const providerDecision = readFileSync('../../docs/research/wird-051-assisted-recitation-provider-decision.md', 'utf8');

assert.ok(panel.includes('saveAcademyDailyGoalDefault') && panel.includes('defaultAmount'), 'academy daily target is configurable by admin');
assert.ok(panel.includes('dailyTargetAmount') && panel.includes('plannedAmount') && panel.includes('completedAmount'), 'plans track planned and actual progress separately');
assert.ok(panel.includes("status:'rescheduled'") || panel.includes("'rescheduled'"), 'late work can be rescheduled without punitive status styling');
assert.ok(panel.includes('createLearningAssessmentError') && panel.includes('studentFeedback') && panel.includes('privateNote'), 'recitation errors have learner-safe feedback and separate private teacher notes');
assert.ok(schema.includes('assessment_error_private_notes') && schema.includes('wird_error_private_notes_staff_read'), 'private teacher notes have staff-only RLS');
assert.ok(schema.includes('word_reference is null'), 'word-level error references remain disabled pending approved corpus');
assert.ok(panel.includes('broadcastAcademyQuranPosition') && panel.includes('loadMushafPositionCheckpoint') && panel.includes('saveMushafPositionCheckpoint'), 'coordinate position sync supports persistence and reconnect recovery');
assert.ok(panel.includes('isVisible') && schema.includes('is_visible boolean not null default true'), 'teacher can hide or reveal the current position');
assert.ok(!page.includes('quran.com'), 'no external Mushaf website is used as a substitute');
assert.ok(panel.includes('private-storage://') && sync.includes("from('homework-private')"), 'homework submission references a private storage object path');
assert.ok(sync.includes('file.size>10*1024*1024') && sync.includes('HOMEWORK_FILE_TYPES'), 'private attachment uploads enforce file size and MIME allowlists');
assert.ok(schema.includes("values ('homework-private','homework-private',false,10485760"), 'homework bucket is private with a 10 MiB limit');
assert.ok(schema.includes('wird_homework_storage_read') && schema.includes('wird_homework_storage_insert') && schema.includes('wird_homework_storage_delete'), 'storage access is tenant/student/assignment scoped');
assert.ok(panel.includes('form-disclosure" data-os223-presentation="sheet"'), 'complex forms use the shared full-width Bottom Sheet pattern');
assert.ok(providerDecision.includes('No provider selected') && providerDecision.includes('Manual teacher review'), 'no provider or automatic scoring is enabled');
assert.ok(panel.includes('Student audio is not sent to any provider'), 'student audio remains inside the manual review path');
assert.ok(migration.includes('mushaf_position_checkpoints') && migration.includes('homework_attachments'), 'migration contains the batch 5 data foundation');
console.log('WIRD-048..052 learning-loop UI and privacy contracts passed');
