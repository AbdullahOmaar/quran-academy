export function filterLearningRowsByRole(rows, user, assignedStudentIds = []) {
  if (user.role === 'admin') return [...rows];
  if (user.role === 'teacher') {
    const assigned = new Set(assignedStudentIds);
    return rows.filter(row => assigned.has(row.studentId));
  }
  return rows.filter(row => row.studentId === user.id);
}

export function assignableLearningStudents(students, role, assignedStudentIds = []) {
  const assigned = new Set(assignedStudentIds);
  return students.filter(person =>
    person.role === 'طالب' &&
    person.active !== false &&
    (role === 'admin' || (role === 'teacher' && assigned.has(person.id)))
  );
}

export function canManageLearningReports(role) {
  return role === 'admin' || role === 'teacher';
}

export function isLearningReportTargetAllowed(studentId, role, userId, assignedStudentIds = []) {
  if (!studentId || !canManageLearningReports(role)) return false;
  return role === 'admin' || (role === 'teacher' && assignedStudentIds.includes(studentId) && studentId !== userId);
}
