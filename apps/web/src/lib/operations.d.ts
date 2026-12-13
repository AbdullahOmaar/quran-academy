export type AcademyRole = 'owner' | 'admin' | 'teacher' | 'student' | 'guardian';
export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';
export type LearningRecordType = 'memorization' | 'revision' | 'recitation';

export type ScheduleSessionData = {
  studentId: string; teacherId: string; title: string;
  startsAt: string; endsAt: string; mode?: 'online' | 'in_person' | 'hybrid';
};
export type MarkAttendanceData = { sessionId: string; studentId: string; status: AttendanceStatus };
export type SubmitRecitationData = {
  sessionId: string; studentId: string; recordType: LearningRecordType; riwayahCode: string;
  surahName: string; verseRange: string;
  notes?: string; homework?: string;
  assessment?: { overallScore: number; memorizationScore: number; tajweedScore: number; fluencyScore: number; focusScore: number; strengths?: string; improvementNotes?: string; homework?: string };
};
export type AcademyOperationType = 'session.schedule' | 'attendance.mark' | 'recitation.submit';
export type AcademyOperation<T = ScheduleSessionData | MarkAttendanceData | SubmitRecitationData> = {
  version: 1; id: string; type: AcademyOperationType; entityId: string; occurredAt: string; data: T;
};
export type OperationActor = { academyId: string; membershipActive: boolean; role: AcademyRole; personId: string };
export type OperationTarget = { academyId: string; sessionTeacherId?: string; studentId?: string };

export const OPERATION_VERSION: 1;
export const OPERATION_TYPES: Readonly<{
  SCHEDULE_SESSION: 'session.schedule'; MARK_ATTENDANCE: 'attendance.mark'; SUBMIT_RECITATION: 'recitation.submit';
}>;
export function validateOperation<T>(input: AcademyOperation<T>): AcademyOperation<T>;
export function createOperation<T>(args: { type: AcademyOperationType; entityId: string; data: T; now?: () => Date; createId?: () => string }): AcademyOperation<T>;
export function canApplyOperation(actor: OperationActor, operation: AcademyOperation, target?: OperationTarget): boolean;
export function retryDelayMs(attempt: number, baseMs?: number, maxMs?: number): number;
export type ClaimableOperation = { id: string; status: string; createdAt: string; nextAttemptAt?: string; leaseExpiresAt?: string; claimedBy?: string; attemptCount?: number };
export function claimBatch<T extends ClaimableOperation>(queue: T[], workerId: string, nowMs: number, limit?: number, leaseMs?: number): T[];
