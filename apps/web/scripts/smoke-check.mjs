import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const formatters=readFileSync('src/lib/formatters.ts','utf8')
const app=readFileSync('src/App.tsx','utf8')+'\n'+formatters
const sync=readFileSync('src/lib/sync.tsx','utf8')
const schema=readFileSync('../../supabase/schema.sql','utf8')
const inviteFunction=readFileSync('../../supabase/functions/admin-create-member/index.ts','utf8')
const rlsMigration=readFileSync('../../supabase/migrations/202612130001_os206_role_scoped_rls.sql','utf8')