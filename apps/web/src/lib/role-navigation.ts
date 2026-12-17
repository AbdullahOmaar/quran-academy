import type { TranslationKey } from '../i18n'
import type { Role } from './academy-model'

export type RoleNavigationIcon =
  | 'dashboard' | 'calendar' | 'classes' | 'journal' | 'evaluations'
  | 'payments' | 'certificates' | 'chat' | 'learning' | 'students'
  | 'studentEvaluations' | 'postponements' | 'reviews' | 'plans'
  | 'placement' | 'homeMetrics' | 'groups' | 'sessions' | 'records'
  | 'notifications' | 'reports'

export type RoleNavigationLabel =
  | { kind: 'translation'; key: TranslationKey }
  | { kind: 'copy'; ar: string; en: string }

export type RoleNavigationItem = {
  key: string
  path: string
  drawerLabel: RoleNavigationLabel
  drawerIcon: RoleNavigationIcon
  primary?: {
    order: number
    label: RoleNavigationLabel
    icon: RoleNavigationIcon
  }
}

const translated = (key: TranslationKey): RoleNavigationLabel => ({ kind: 'translation', key })
const copy = (ar: string, en: string): RoleNavigationLabel => ({ kind: 'copy', ar, en })

/**
 * Canonical role destinations for both the drawer and persistent bottom bar.
 * Keep the existing label/icon variants in this descriptor; a route can have
 * a long drawer label and a shorter primary label without duplicating its path.
 */
export const roleNavigation = {
  student: [
    { key: 'overview', path: '/student', drawerLabel: translated('nav.overview'), drawerIcon: 'dashboard', primary: { order: 0, label: copy('الرئيسية', 'Home'), icon: 'dashboard' } },
    { key: 'calendar', path: '/student?tab=calendar', drawerLabel: translated('nav.calendar'), drawerIcon: 'calendar' },
    { key: 'classes', path: '/student?tab=classes', drawerLabel: translated('nav.classes'), drawerIcon: 'classes', primary: { order: 1, label: copy('حصصي', 'My classes'), icon: 'classes' } },
    { key: 'journal', path: '/student?tab=journal', drawerLabel: translated('nav.journal'), drawerIcon: 'journal' },
    { key: 'evaluations', path: '/student?tab=evaluations', drawerLabel: translated('nav.evaluations'), drawerIcon: 'evaluations' },
    { key: 'payments', path: '/student?tab=payments', drawerLabel: translated('nav.payments'), drawerIcon: 'payments' },
    { key: 'certificates', path: '/student?tab=certificates', drawerLabel: translated('nav.certificates'), drawerIcon: 'certificates' },
    { key: 'chat', path: '/student?tab=chat', drawerLabel: translated('nav.chat'), drawerIcon: 'chat', primary: { order: 3, label: copy('المعلم', 'Teacher'), icon: 'chat' } },
    { key: 'learning', path: '/student/learning', drawerLabel: copy('مسارات التعلّم', 'Learning paths'), drawerIcon: 'learning', primary: { order: 2, label: copy('التعلّم', 'Learning'), icon: 'journal' } }
  ],
  teacher: [
    { key: 'overview', path: '/teacher', drawerLabel: translated('nav.overview'), drawerIcon: 'dashboard', primary: { order: 0, label: copy('الرئيسية', 'Home'), icon: 'dashboard' } },
    { key: 'calendar', path: '/teacher?tab=calendar', drawerLabel: translated('nav.calendar'), drawerIcon: 'calendar', primary: { order: 1, label: copy('الجدول', 'Schedule'), icon: 'calendar' } },
    { key: 'students', path: '/teacher?tab=students', drawerLabel: translated('nav.students'), drawerIcon: 'students', primary: { order: 2, label: copy('الطلاب', 'Students'), icon: 'students' } },
    { key: 'student-evaluations', path: '/teacher?tab=student-evaluations', drawerLabel: translated('nav.studentEvaluations'), drawerIcon: 'studentEvaluations' },
    { key: 'postponements', path: '/teacher?tab=postponements', drawerLabel: translated('nav.postponements'), drawerIcon: 'postponements' },
    { key: 'reviews', path: '/teacher?tab=reviews', drawerLabel: translated('nav.reviews'), drawerIcon: 'reviews' },
    { key: 'chat', path: '/teacher?tab=chat', drawerLabel: translated('nav.chat'), drawerIcon: 'chat', primary: { order: 3, label: copy('الرسائل', 'Messages'), icon: 'chat' } },
    { key: 'learning', path: '/teacher/learning', drawerLabel: copy('مسارات التعلّم', 'Learning paths'), drawerIcon: 'learning' }
  ],
  admin: [
    { key: 'overview', path: '/admin', drawerLabel: translated('nav.overview'), drawerIcon: 'dashboard', primary: { order: 0, label: copy('الرئيسية', 'Home'), icon: 'dashboard' } },
    { key: 'plans', path: '/admin?tab=plans', drawerLabel: copy('الباقات والاشتراكات', 'Plans & subscriptions'), drawerIcon: 'plans', primary: { order: 3, label: copy('الباقات', 'Plans'), icon: 'plans' } },
    { key: 'placement', path: '/admin?tab=placement', drawerLabel: copy('طلبات تحديد المستوى', 'Placement requests'), drawerIcon: 'placement' },
    { key: 'home-metrics', path: '/admin?tab=home-metrics', drawerLabel: copy('قياس رحلة الهوم', 'Home funnel'), drawerIcon: 'homeMetrics' },
    { key: 'people', path: '/admin?tab=people', drawerLabel: translated('nav.people'), drawerIcon: 'students', primary: { order: 1, label: copy('الأعضاء', 'Members'), icon: 'students' } },
    { key: 'groups', path: '/admin?tab=groups', drawerLabel: translated('nav.groups'), drawerIcon: 'groups' },
    { key: 'calendar', path: '/admin?tab=calendar', drawerLabel: translated('nav.calendar'), drawerIcon: 'calendar' },
    { key: 'sessions', path: '/admin?tab=sessions', drawerLabel: translated('nav.sessions'), drawerIcon: 'sessions', primary: { order: 2, label: copy('التشغيل', 'Operations'), icon: 'sessions' } },
    { key: 'postponements', path: '/admin?tab=postponements', drawerLabel: translated('nav.postponements'), drawerIcon: 'postponements' },
    { key: 'records', path: '/admin?tab=records', drawerLabel: translated('nav.records'), drawerIcon: 'records' },
    { key: 'notifications', path: '/admin?tab=notifications', drawerLabel: translated('nav.notifications'), drawerIcon: 'notifications' },
    { key: 'reports', path: '/admin?tab=reports', drawerLabel: translated('nav.reports'), drawerIcon: 'reports' },
    { key: 'payments', path: '/admin?tab=payments', drawerLabel: translated('nav.payments'), drawerIcon: 'payments' },
    { key: 'certificates', path: '/admin?tab=certificates', drawerLabel: translated('nav.certificates'), drawerIcon: 'certificates' },
    { key: 'chats', path: '/admin?tab=chats', drawerLabel: translated('nav.chat'), drawerIcon: 'chat' },
    { key: 'learning', path: '/admin/learning', drawerLabel: copy('مسارات التعلّم', 'Learning paths'), drawerIcon: 'learning' }
  ]
} as const satisfies Record<Role, readonly RoleNavigationItem[]>

export function resolveRoleNavigationLabel(label: RoleNavigationLabel, language: 'ar' | 'en', translateLabel: (key: TranslationKey) => string) {
  return label.kind === 'translation' ? translateLabel(label.key) : language === 'ar' ? label.ar : label.en
}
