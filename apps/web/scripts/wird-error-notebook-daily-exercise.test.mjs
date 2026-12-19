import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const component=readFileSync('src/ErrorNotebookDailyExercise.tsx','utf8');
const panel=readFileSync('src/LearningLoopPanel.tsx','utf8');
const sync=readFileSync('src/lib/sync.tsx','utf8');
const migration=readFileSync('../../supabase/migrations/20261219220000_wird_error_notebook_daily_exercise.sql','utf8');
const schema=readFileSync('../../supabase/schema.sql','utf8');
const sqlContract=readFileSync('../../supabase/tests/wird_error_notebook_daily_exercise_contract.sql','utf8');

test('error notebook groups the existing canonical ledger instead of creating a duplicate',()=>{
 assert.ok(component.includes(".join(':')"),'recurrence key groups surah, ayah and category');
 assert.match(component,/current\.occurrences\+\+/);
 assert.match(component,/current\.repeats\+=item\.repeatCount/);
 assert.match(component,/Private teacher notes are never shown/);
 assert.doesNotMatch(migration,/create table if not exists quran_academy\.(assessment_errors|recitation_error_notebook)/);
});

test('daily practice is derived from an assessment and one of its recorded errors, then teacher approved',()=>{
 assert.match(component,/Prepare from latest assessment|تحضير تمرين من أحدث تقييم/);
 assert.match(component,/assessmentErrorId:errorId/);
 assert.match(component,/saveDailyLearningExercise/);
 assert.match(component,/approveDailyLearningExercise/);
 assert.match(component,/status==='approved'/);
 assert.match(component,/completeDailyLearningExercise/);
 assert.match(component,/dailyExerciseCompletions/);
 assert.match(component,/No AI-generated exercise or scoring/);
});

test('learning surface reuses the existing learning records and demo store',()=>{
 assert.match(panel,/ErrorNotebookDailyExercise user=\{user\}/);
 assert.match(panel,/assessments=\{assessments\} errors=\{errors\} sessions=\{sessionOptions\}/);
 assert.match(component,/ward-learning-loop-v2/);\n assert.match(component,/sessions\.find\(s=>s\.id===assessment\.sessionId\)/);
 assert.doesNotMatch(component,/localStorage\.setItem\(['"]daily-exercise/);
});

test('services wait for authenticated session and persist role-scoped exercise lifecycle',()=>{
 for(const name of ['loadDailyLearningExercises','loadDailyExerciseCompletions','saveDailyLearningExercise','approveDailyLearningExercise','completeDailyLearningExercise']){
  const start=sync.indexOf('export async function '+name);
  assert.ok(start>=0,name+' service exists');
  const next=sync.indexOf('\nexport ',start+10);
  const body=sync.slice(start,next<0?undefined:next);
  assert.match(body,/waitForAcademyAuthSession\(\)/,name+' waits for auth restoration');
  assert.match(body,/client\.auth\.getUser\(\)/,name+' verifies auth');
 }
 assert.match(sync,/onConflict:'academy_id,exercise_id,student_id'/);
});

test('exercise schema is tenant scoped and keeps student completion separate from teacher approval',()=>{
 for(const name of ['daily_learning_exercises','daily_exercise_completions']){
  assert.ok(migration.includes('create table if not exists quran_academy.'+name));
  assert.ok(migration.includes('alter table quran_academy.'+name+' enable row level security'));
  assert.ok(schema.includes('create table if not exists quran_academy.'+name));
 }
 assert.match(migration,/private\.is_student_self\(academy_id,student_id\).*?status='approved'/s);
 assert.match(migration,/wird_daily_exercises_staff_insert/);
 assert.match(migration,/wird_daily_exercises_staff_update/);
 assert.match(migration,/wird_daily_exercise_completions_student_insert/);
 assert.match(migration,/wird_daily_exercise_completions_student_update/);
 assert.match(sqlContract,/Students may complete only their own approved exercise/);
 assert.match(migration,/Daily exercise error must belong to its source assessment/);
});
