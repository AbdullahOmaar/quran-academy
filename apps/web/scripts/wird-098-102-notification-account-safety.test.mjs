import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const compile=async(source)=>{
 const js=ts.transpile(source,{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext});
 return import('data:text/javascript;base64,'+Buffer.from(js).toString('base64'));
};
const badge=await compile(read('../src/lib/notification-badge.ts'));
const app=read('../src/App.tsx')+'\n'+read('../src/components/NotificationPopover.tsx');
const sync=read('../src/lib/sync.tsx');
const css=read('../src/design-system.css');

test('WIRD-098 raw database recipients match only the authenticated account or academy broadcast',()=>{
 const user={id:'auth-student-1',email:'Student@Example.com'};
 assert.equal(badge.isNotificationForAccount({recipientUserId:'auth-student-1',recipientEmail:null},user),true);
 assert.equal(badge.isNotificationForAccount({recipientUserId:null,recipientEmail:'student@example.com'},user),true);
 assert.equal(badge.isNotificationForAccount({recipientUserId:null,recipientEmail:null},user),true);
 assert.equal(badge.isNotificationForAccount({recipientUserId:'other-user',recipientEmail:null},user),false);
 assert.equal(badge.isNotificationForAccount({recipientUserId:null,recipientEmail:'other@example.com'},user),false);
 assert.equal(badge.isNotificationForAccount({recipientUserId:null,recipientEmail:''},{id:'no-email',email:''}),false);
 assert.equal(badge.isNotificationForAccount({recipientUserId:'other-user',recipientEmail:'other@example.com'},user),false);
 assert.equal(badge.isNotificationForAccount({recipientUserId:'other-user',recipientEmail:'student@example.com'},user),true);
});

test('WIRD-098 demo and mapped rows share the same case-insensitive recipient predicate',()=>{
 const user={id:'student-1',email:'student@example.com'};
 const rows=[
  {id:'own-id',recipientId:'student-1'},
  {id:'own-email',recipientId:'STUDENT@EXAMPLE.COM'},
  {id:'broadcast',recipientId:'all'},
  {id:'other',recipientId:'other@example.com'}
 ];
 assert.deepEqual(badge.filterNotificationsForAccount(rows,user).map(row=>row.id),['own-id','own-email','broadcast']);
 assert.equal(badge.countUnreadNotifications(rows,user,true),3);
 assert.equal(badge.countUnreadNotifications(rows,user,false),0);
});

test('WIRD-098 server rows are filtered before their read-receipt IDs are queried',()=>{
 const visible=sync.indexOf('const visibleRows = (rows || []).filter');
 const ids=sync.indexOf('const ids = visibleRows.map');
 const readQuery=sync.indexOf(".from('academy_notification_reads')",ids);
 assert.ok(visible>=0&&ids>visible&&readQuery>ids);
 assert.match(sync,/isNotificationForAccount\(\{ recipientUserId: row\.recipient_user_id, recipientEmail: row\.recipient_email \}/);
 assert.match(sync,/return visibleRows\.map/);
 assert.match(sync,/recipientId: row\.recipient_user_id === user\.id \? row\.recipient_user_id : row\.recipient_email\?\.toLowerCase\(\)/);
});

test('WIRD-099 server-backed read state changes only after the receipt upsert and retries the same notification',()=>{
 const readAt=app.indexOf('await markAcademyNotificationRead(id)');
 const updateAt=app.indexOf('setNotifications(rows=>rows.map(n=>n.id===id?',readAt);
 assert.ok(readAt>=0&&updateAt>readAt);
 assert.match(app,/setNotificationReadRetryId\(id\)/);
 assert.match(app,/notificationReadRetryId\)void markNotificationRead\(notificationReadRetryId\)/);
 assert.match(app,/setNotificationReadRetryId\(null\)/);
});

test('WIRD-100 inbox sync has a busy state, friendly failure and explicit retry control',()=>{
 assert.match(app,/const \[notificationSyncBusy,setNotificationSyncBusy\]=useState\(false\)/);
 assert.match(app,/setNotificationSyncBusy\(true\)/);
 assert.match(app,/setNotificationSyncBusy\(false\)/);
 assert.match(app,/Notifications could not sync\. Try again\./);
 assert.match(app,/role="status">\{p\.labels\.syncing\}/);
 assert.match(app,/role="alert"><span>\{p\.syncError\}<\/span><button type="button" disabled=\{p\.busy\}/);
 assert.match(app,/ward-notifications-updated/);
 assert.match(app,/countUnreadNotifications\(notifications,user,notificationSyncReady\)/);
});

test('WIRD-101 reminder enqueue failures do not masquerade as inbox sync failures',()=>{
 const start=app.indexOf('enqueueAcademySessionReminder(session.id)');
 const end=app.indexOf('continue',start);
 const reminder=app.slice(start,end);
 assert.match(reminder,/setReminderSyncError/);
 assert.doesNotMatch(reminder,/setNotificationSyncError/);
 assert.match(app,/\{p\.reminderError&&<p className="form-hint" role="alert">/);
});

test('WIRD-102 notification popover keeps its bounded mobile geometry and dark-mode retry feedback',()=>{
 assert.match(app,/className="notification-popover" role="dialog"/);
 assert.match(css,/\.notification-popover\{[^}]*width:min\(290px,calc\(100vw - 32px\)\)/);
 assert.match(css,/\.notification-sync-error\{display:flex/);
 assert.match(css,/body\[data-theme="dark"\] \.notification-sync-error/);
 assert.match(css,/\.notification-popover button:disabled|\.notification-sync-error button:disabled/);
});
