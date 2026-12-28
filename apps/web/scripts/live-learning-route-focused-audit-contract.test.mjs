import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const audit=read('./live-learning-route-focused-audit.mjs');
const page=read('../src/LearningModulesPage.tsx');
const loop=read('../src/LearningLoopPanel.tsx');
const workflow=read('../../../.github/workflows/live-production-role-mushaf.yml');
const directoryMigration=read('../../../supabase/migrations/20261220104500_os211_directory_query_plan.sql');
const learningProgressMigration=read('../../../supabase/migrations/20261217130000_wird_025_027_learning_progress.sql');

test('WIRD-14 live audit is authenticated, role-complete and viewport-complete',()=>{
 for(const role of ['student','teacher','admin'])assert.ok(audit.includes("'" + role + "'"),'missing role '+role);
 for(const viewport of ["name:'mobile-390',width:390,height:844","name:'desktop-1440',width:1440,height:1000"])assert.ok(audit.includes(viewport),'missing viewport '+viewport);
 assert.ok(audit.includes("const target=role.route+'/learning'"),'audit must visit each focused learning route');
 assert.ok(audit.includes("classification:visualDemoOnly?'candidate-preview-ui-only':'live-production-read-only'"),'evidence must distinguish candidate preview from live production read-only');
 assert.ok(audit.includes("authentication:loginIdentity.mode"),'evidence must record the actual authentication mode');
 assert.ok(audit.includes("mode:'authenticated_supabase'"),'the real-account path must record authenticated Supabase identity');
 assert.ok(audit.includes("mode:'demo_ui_only_BLOCKED_OWNER'"),'candidate preview fixtures must be labeled as non-authenticated and owner-blocked');
 assert.ok(audit.includes("authentication:loginIdentity.mode"),'every screenshot must record its actual authentication mode');
 const previewModeLine=workflow.split('\n').find(line=>line.includes('VISUAL_DEMO_ONLY:')&&line.includes('github.event.pull_request.head.ref'));
 assert.ok(previewModeLine?.includes("head.ref == 'fix/wird-14-independent-sources-safe-live-readiness-2026-12-27'")&&previewModeLine.includes("head.ref == 'fix/wird-17-calendar-next-session-recovery-2026-12-27'")&&previewModeLine.includes("&& 'true' || 'false'"),'both no-production-auth batches must explicitly use local candidate-preview fixtures');
 assert.ok(workflow.includes("CF_PAGES_COMMIT_SHA: ${{ github.event_name == 'pull_request' && github.event.pull_request.head.sha || github.event.workflow_run.head_sha }}"),'the candidate preview audit must verify the exact candidate SHA');
 assert.ok(audit.includes('deployedSha:version.sha'),'deployment SHA must be recorded');
 assert.ok(audit.includes('bundle,bundleHttpStatus:asset.status'),'deployed bundle and HTTP status must be recorded');
});

test('WIRD-14 live audit is read-only and permits only source-verified summary RPC POSTs',()=>{
 const start=directoryMigration.indexOf('create function quran_academy.academy_visible_people');
 const end=directoryMigration.indexOf('$$;',start);
 assert.ok(start>=0&&end>start,'academy_visible_people SQL definition must exist');
 const body=directoryMigration.slice(start,end);
 assert.match(body,/language sql stable security definer/i);
 for(const mutation of ['insert into ','update ','delete from ','merge into '])assert.ok(!body.toLowerCase().includes(mutation),'read-only RPC contains mutation '+mutation);
 assert.ok(audit.includes("new Set(['/rest/v1/rpc/academy_visible_people','/rest/v1/rpc/halaqa_learning_progress'])"));
 assert.ok(audit.includes("method==='POST'&&readOnlyRpcPaths.has(pathname)"));
 const progressStart=learningProgressMigration.indexOf('create or replace function quran_academy.halaqa_learning_progress()');
 const progressEnd=learningProgressMigration.indexOf('$;',progressStart);
 assert.ok(progressStart>=0&&progressEnd>progressStart,'halaqa_learning_progress SQL definition must exist');
 const progressBody=learningProgressMigration.slice(progressStart,progressEnd);
 assert.match(progressBody,/language sql stable security invoker/i);
 for(const mutation of ['insert into ','update ','delete from ','merge into '])assert.ok(!progressBody.toLowerCase().includes(mutation),'halaqa_learning_progress RPC contains mutation '+mutation);
 assert.match(progressBody,/private\.can_read_student\(h\.academy_id,e\.student_id\)/,'learning progress RPC must retain student/teacher/admin scoped reads');
 assert.ok(audit.includes("'/rest/v1/rpc/halaqa_learning_progress'"),'only the exact learning summary RPC may be added to the read-only allowlist');
 assert.ok(audit.includes("pathname.startsWith('/rest/v1/')&&!['GET','HEAD','OPTIONS'].includes(method)"));
 assert.ok(audit.includes('if(mutatingDataRequests.length)'));
 assert.ok(audit.includes('productionWrites:0,productionDeletes:0'));
});

test('WIRD-14 audit only toggles existing disclosures and never submits learning actions',()=>{
 assert.ok(audit.includes("page.locator('.learning-module-card > button[aria-expanded]')"));
 assert.ok(audit.includes("await button.click()"));
 assert.ok(audit.includes("if(restored!==initial)"));
 for(const forbidden of ['createContest','createHomework','submitLearningHomework','reviewLearningHomework','saveLearningAudio','uploadHomeworkPrivateAttachment','deleteHomeworkPrivateAttachment','page.getByRole(\'button\').click()'])assert.ok(!audit.includes(forbidden),'audit must not activate mutation action '+forbidden);
 assert.ok(page.includes('Promise.allSettled('),'real learning page must retain independent source resilience');
 assert.ok(page.includes('تعذّر تحميل بعض بيانات مسارات التعلّم'),'real page must retain partial-load error copy');
 assert.ok(page.includes('onClick={()=>void refresh()}'),'real page must retain retry affordance');
 assert.ok(loop.includes('const results=await Promise.allSettled(['),'learning loop source loading must settle independently so one failed source cannot hide successful sections');
 assert.ok(loop.includes("plansResult.status==='fulfilled'" )&&loop.includes("assessmentsResult.status==='fulfilled'" )&&loop.includes("errorsResult.status==='fulfilled'" ),'successful learning sources must update independently');
 assert.ok(loop.includes('Successfully loaded sections remain available'),'partial learning failures must preserve already loaded sections');
});

test('WIRD-14 audit is required by the live QA evaluator and uploaded as evidence',()=>{
 const branch='evidence/wird-14-live-focused-route-2026-12-23';
 const qaJobStart=workflow.indexOf('live-production-qa:');
 const qaJobEnd=workflow.indexOf('\n    runs-on:',qaJobStart);
 const qaJobHeader=workflow.slice(qaJobStart,qaJobEnd);
 assert.ok(qaJobHeader.includes("if: github.event_name == 'pull_request' && github.event.pull_request.base.ref == 'main'")&&!qaJobHeader.includes('head.ref =='),'all main-targeting PRs receive live QA through the generic trigger');
 assert.ok(workflow.includes('[ "$PR_HEAD_REF" = "'+branch+'" ]'),'PR must remain UI/UX-only');
 assert.ok(workflow.includes('.head.ref == "'+branch+'"'),'post-merge run must remain UI/UX-only');
 assert.ok(workflow.includes('id: learning_route_audit'));
 assert.ok(workflow.includes('LEARNING_ROUTE_AUDIT_OUTCOME: ${{ steps.learning_route_audit.outcome }}'));
 assert.ok(workflow.includes("wird-14-live-learning-route-audit/summary.json"));
 assert.ok(workflow.includes("outcomes.learning_route_audit === 'success'"));
 assert.ok(workflow.includes('apps/web/artifacts/wird-14-live-learning-route-audit/'));
});

test('WIRD-14 live QA evidence evaluator JavaScript parses before running',()=>{
 const marker="node --input-type=module <<'NODE'\n";
 const start=workflow.indexOf(marker);
 assert.ok(start>=0,'live QA evaluator heredoc must exist');
 const sourceStart=start+marker.length;
 const end=workflow.indexOf('\n          NODE',sourceStart);
 assert.ok(end>sourceStart,'live QA evaluator heredoc must be closed');
 const source=workflow.slice(sourceStart,end).replace(/^ {10}/gm,'');
 const checked=spawnSync(process.execPath,['--check','--input-type=module'],{input:source,encoding:'utf8'});
 assert.equal(checked.status,0,'live QA evaluator syntax error: '+checked.stderr+checked.stdout);
});

test('WIRD-14 aggregate evaluator predicate closes role and viewport iterators',()=>{
 const line=workflow.match(/^\s*learning_route_audit:.*$/m)?.[0]||'';
 assert.ok(line.includes('item.geometry?.bodyWidth <= 1440)))) && learningRouteAudit.productionWrites === 0'),'aggregate evaluator must close the width, route, and role predicates before enforcing zero writes');
});
