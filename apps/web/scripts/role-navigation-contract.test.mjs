import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const navigation = readFileSync(new URL('../src/lib/role-navigation.ts', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8')
const i18n = readFileSync(new URL('../src/i18n.ts', import.meta.url), 'utf8')
const model = readFileSync(new URL('../src/lib/academy-model.ts', import.meta.url), 'utf8')

function roleSection(role) {
  const start = navigation.indexOf('  ' + role + ': [')
  assert.notEqual(start, -1, 'Missing role navigation: ' + role)
  let end = navigation.indexOf('\n  ],', start)
  if (end === -1 && role === 'admin') end = navigation.indexOf('\n  ]\n} as const', start)
  assert.notEqual(end, -1, 'Unclosed role navigation: ' + role)
  return navigation.slice(start, end)
}

function entries(section) {
  return [...section.matchAll(/\{ key: '([^']+)', path: '([^']+)'([^\n]*)\}/g)].map(match => ({
    key: match[1],
    path: match[2],
    tail: match[3],
    primaryOrder: (() => { const marker = 'primary: { order: '; const start = match[3].indexOf(marker); return start < 0 ? null : Number(match[3].slice(start + marker.length).match(/^[0-9]+/)?.[0]) })()
  }))
}

const expected = {
  student: {
    paths: ['/student', '/student?tab=calendar', '/student?tab=classes', '/student?tab=journal', '/student?tab=evaluations', '/student?tab=payments', '/student?tab=certificates', '/student?tab=chat', '/student/learning'],
    primary: ['/student', '/student?tab=classes', '/student/learning', '/student?tab=chat']
  },
  teacher: {
    paths: ['/teacher', '/teacher?tab=calendar', '/teacher?tab=students', '/teacher?tab=student-evaluations', '/teacher?tab=postponements', '/teacher?tab=reviews', '/teacher?tab=chat', '/teacher/learning'],
    primary: ['/teacher', '/teacher?tab=calendar', '/teacher?tab=students', '/teacher?tab=chat']
  },
  admin: {
    paths: ['/admin', '/admin?tab=plans', '/admin?tab=placement', '/admin?tab=home-metrics', '/admin?tab=people', '/admin?tab=groups', '/admin?tab=calendar', '/admin?tab=sessions', '/admin?tab=postponements', '/admin?tab=records', '/admin?tab=notifications', '/admin?tab=reports', '/admin?tab=payments', '/admin?tab=certificates', '/admin?tab=chats', '/admin/learning'],
    primary: ['/admin', '/admin?tab=people', '/admin?tab=sessions', '/admin?tab=plans']
  }
}

test('WIRD-098 has one canonical ordered destination list per supported role', () => {
  for (const role of ['student', 'teacher', 'admin']) {
    const section = roleSection(role)
    const rows = entries(section)
    const paths = rows.map(row => row.path)
    const keys = rows.map(row => row.key)
    assert.deepEqual(paths, expected[role].paths, role + ' route list/order drifted from the inspected baseline')
    assert.equal(new Set(paths).size, paths.length, role + ' contains duplicate destinations')
    assert.equal(new Set(keys).size, keys.length, role + ' contains duplicate navigation keys')
    assert.ok(rows.every(row => row.tail.includes('drawerLabel:') && row.tail.includes('drawerIcon:')),
      role + ' entry must define its drawer label and icon once')
  }
  assert.match(navigation, /satisfies Record<Role, readonly RoleNavigationItem\[\]\>/)
  assert.match(model, /export type Role = 'student' \| 'teacher' \| 'admin'/)
  assert.doesNotMatch(navigation, /guardian|parent|ولي الأمر|أولياء الأمور/i)
})

test('WIRD-099 primary links are declared on the same canonical route descriptor', () => {
  for (const role of ['student', 'teacher', 'admin']) {
    const rows = entries(roleSection(role))
    const primaryRows = rows.filter(row => row.primaryOrder !== null).sort((a, b) => a.primaryOrder - b.primaryOrder)
    const primary = primaryRows.map(row => row.path)
    assert.deepEqual(primaryRows.map(row => row.primaryOrder), [0, 1, 2, 3], role + ' primary order must be contiguous')
    assert.deepEqual(primary, expected[role].primary, role + ' primary navigation drifted from the inspected baseline')
    for (const path of primary) assert.equal(rows.filter(row => row.path === path).length, 1)
  }
  assert.match(app, /roleNavigation\[user\.role\]/)
  assert.match(app, /const drawerNav=navItems\.filter\(item=>!item\.primary\)/)
  assert.ok(app.includes('const primaryNav=navItems.flatMap(item=>item.primary'))
  assert.ok(app.includes('.sort((a,b)=>a.order-b.order)'))
  assert.doesNotMatch(app, /const nav= user\.role|const primaryNav=user\.role|primaryPaths/)
})

test('WIRD-100 labels retain translation keys and intentional short primary variants', () => {
  const keys = [...navigation.matchAll(/translated\('(nav\.[A-Za-z]+)'\)/g)].map(match => match[1])
  for (const key of keys) assert.ok(i18n.includes("'" + key + "'"), 'Missing translation key ' + key)
  for (const [ar, en] of [
    ['الرئيسية', 'Home'], ['حصصي', 'My classes'], ['المعلم', 'Teacher'],
    ['التعلّم', 'Learning'], ['الجدول', 'Schedule'], ['الطلاب', 'Students'],
    ['الرسائل', 'Messages'], ['الأعضاء', 'Members'], ['التشغيل', 'Operations'], ['الباقات', 'Plans']
  ]) assert.ok(navigation.includes("copy('" + ar + "', '" + en + "')"), 'Missing existing primary label ' + ar + '/' + en)
  assert.match(app, /resolveRoleNavigationLabel\(item\.drawerLabel,language,t\)/)
  assert.match(app, /resolveRoleNavigationLabel\(item\.primary\.label,language,t\)/)
})

test('WIRD-101 app shell renders the same drawer and four primary links with role guards intact', () => {
  assert.match(app, /drawerNav\.map\(\(\{key,path,drawerLabel,DrawerIcon\}\)/)
  assert.match(app, /primaryNav\.map\(\(\{path,label,Icon\}\)/)
  assert.match(app, /function RoleRoute\(\{user,role,booting,render\}/)
  assert.match(app, /if\(booting\)return <AcademyLoader visible=\{true\}\/>;if\(!user\?\.id\)return <Navigate to="\/login" replace\/>/)
  assert.match(app, /if\(user\.role!==role\)return <Navigate to=\{roleHomes\[user\.role\]\} replace\/>/)
  for (const role of ['student', 'teacher', 'admin']) {
    const primary = entries(roleSection(role)).filter(row => row.primaryOrder !== null)
    assert.equal(primary.length, 4, role + ' must retain exactly four primary destinations')
  }
})
