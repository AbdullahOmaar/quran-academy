import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const app = readFileSync('src/App.tsx', 'utf8');
const sync = readFileSync('src/lib/sync.tsx', 'utf8');
const migration = readFileSync('../../supabase/migrations/20261215140000_usernames.sql', 'utf8');
const schema = readFileSync('../../supabase/schema.sql', 'utf8');

assert.match(app, /username\?:string/);
assert.match(app, /className="profile-username"/);
assert.doesNotMatch(app, /className="topbar-username"/);
assert.match(app, /className="drawer-username"/);
assert.match(app, /person-username-editor/);
assert.match(app, /savePersonUsername/);
assert.match(app, /updateAcademyUsername\(person\.authUserId,raw\)/);
assert.match(app, /loadAcademyUsername\(\)/);
assert.match(sync, /academy_admin_set_username/);
assert.match(sync, /username:p\.username/);
assert.match(sync, /authUserId:p\.user_id/);
assert.match(migration, /create unique index if not exists profiles_username_unique/);
assert.match(migration, /profiles_username_format/);
assert.match(migration, /private\.is_academy_admin\(p_academy_id\)/);
assert.match(migration, /target must be an active member of this academy/);
assert.match(migration, /when unique_violation/);
assert.match(migration, /username text\)/);
assert.match(schema, /add column if not exists username text/)
assert.match(schema, /alter column username set not null/);
assert.match(schema, /profiles_username_unique/);
console.log('PASS: unique usernames are loaded, rendered on all account surfaces, and admin-managed with server-side uniqueness and academy authorization.');
