const required = ['LIVE_DEMO_STUDENT_EMAIL', 'LIVE_DEMO_STUDENT_PASSWORD', 'LIVE_DEMO_TEACHER_EMAIL', 'LIVE_DEMO_TEACHER_PASSWORD', 'LIVE_DEMO_MUSHAF_SESSION_ID']
const missing = required.filter(name => !process.env[name]?.trim())
const available = missing.length === 0
const evidence = { status: available ? 'ready' : 'blocked_owner_secrets', authenticatedMushafVerification: available ? 'will_run' : 'not_run', required, missing }
console.log(JSON.stringify(evidence))
if (process.env.GITHUB_OUTPUT) await import('node:fs/promises').then(fs => fs.appendFile(process.env.GITHUB_OUTPUT, `available=${String(available)}\n`))
