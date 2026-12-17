export type AcademyMembershipGuard = { role: string; is_active: boolean } | null | undefined
export type PostponementSessionGuard = { student_id: string; status: string } | null | undefined
export type PendingPostponementGuard = { proposed_starts_at: string; reason?: string | null } | null | undefined
export function assertPostponementRole(membership: AcademyMembershipGuard, expectedRole: 'student' | 'admin'): void
export function assertStudentOwnsPlannedSession(session: PostponementSessionGuard, studentId: string): void
export function isSamePendingPostponement(existing: PendingPostponementGuard, proposedStartsAt: string, reason: string): boolean
export function postponementFlightKey(academyId: string, userId: string, sessionId: string): string
