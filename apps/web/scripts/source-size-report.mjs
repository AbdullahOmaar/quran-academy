import fs from 'node:fs'
import assert from 'node:assert/strict'

const measured={
  appTsx:fs.statSync('src/App.tsx').size,
  syncTsx:fs.statSync('src/lib/sync.tsx').size,
  stylesEntry:fs.statSync('src/styles.css').size,
  sessionUtils:fs.statSync('src/lib/session-utils.ts').size,
  timezoneService:fs.statSync('src/lib/timezone.ts').size,
  cssModules:['00-base-and-public.css','01-calendar-and-operations.css','02-role-overviews-and-shell.css','03-forms-and-language.css','04-social-learning-and-bottom-sheets.css','05-public-and-admin-states.css'].map(file=>fs.statSync('src/styles/'+file).size)
}
const baseline={appTsx:295970,syncTsx:125924,stylesEntry:136789}
assert.ok(measured.appTsx<baseline.appTsx,'App.tsx must be smaller than the recorded baseline')
assert.ok(measured.syncTsx<baseline.syncTsx,'sync.tsx must be smaller than the recorded baseline')
assert.ok(measured.stylesEntry<1200,'styles.css must remain a small ordered entry point')
assert.ok(measured.sessionUtils>0&&measured.timezoneService>0,'extracted helper modules must exist')
assert.equal(measured.cssModules.length,6,'all six CSS domain modules must exist')
process.stdout.write(JSON.stringify({baseline,measured,reduction:{appTsxBytes:baseline.appTsx-measured.appTsx,syncTsxBytes:baseline.syncTsx-measured.syncTsx,stylesEntryBytes:baseline.stylesEntry-measured.stylesEntry}},null,2)+'\n')
