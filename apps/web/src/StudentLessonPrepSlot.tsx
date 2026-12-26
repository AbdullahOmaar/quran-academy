import { lazy, Suspense } from 'react'
import type { SessionRecord, User } from './lib/academy-model'

const StudentLessonPrepCard = lazy(() => import('./StudentLessonPrepCard'))

type Props = {
  user: User
  session: SessionRecord
  owns: boolean
}

export default function StudentLessonPrepSlot({ user, session, owns }: Props) {
  if (user.role !== 'student' || session.status !== 'planned' || !owns) return null
  return <Suspense fallback={null}>
    <StudentLessonPrepCard studentId={user.id} session={session} />
  </Suspense>
}
