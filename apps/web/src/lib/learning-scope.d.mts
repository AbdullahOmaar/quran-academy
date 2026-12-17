export type LearningScopeRole = 'student' | 'teacher' | 'admin';
export type LearningScopedRow = { studentId: string };
export type LearningStudent = { id: string; role: 'طالب' | 'معلم'; active?: boolean };
export function filterLearningRowsByRole<T extends LearningScopedRow>(
  rows: readonly T[],
  user: { id: string; role: LearningScopeRole },
  assignedStudentIds?: readonly string[]
): T[];
export function assignableLearningStudents<T extends LearningStudent>(
  students: readonly T[],
  role: LearningScopeRole,
  assignedStudentIds?: readonly string[]
): T[];
export function canManageLearningReports(role: LearningScopeRole): boolean;
export function isLearningReportTargetAllowed(
  studentId: string,
  role: LearningScopeRole,
  userId: string,
  assignedStudentIds?: readonly string[]
): boolean;
