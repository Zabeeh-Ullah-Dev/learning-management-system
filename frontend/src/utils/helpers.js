export const calculateGradeAndGpa = (totalMarks) => {
  const score = Number(totalMarks);
  if (score >= 90) return { grade: 'A+', gpa: 4.0 };
  if (score >= 85) return { grade: 'A', gpa: 4.0 };
  if (score >= 80) return { grade: 'A-', gpa: 3.7 };
  if (score >= 75) return { grade: 'B+', gpa: 3.3 };
  if (score >= 70) return { grade: 'B', gpa: 3.0 };
  if (score >= 65) return { grade: 'B-', gpa: 2.7 };
  if (score >= 60) return { grade: 'C+', gpa: 2.3 };
  if (score >= 55) return { grade: 'C', gpa: 2.0 };
  if (score >= 50) return { grade: 'D', gpa: 1.5 };
  return { grade: 'F', gpa: 0.0 };
};

export const getInitials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('') || 'GD';

export const formatTimer = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
};

export const computeStudentAttendance = (attendanceRecords, studentId) => {
  let present = 0;
  let late = 0;
  let absent = 0;

  attendanceRecords.forEach((session) => {
    const status = session.records?.[studentId];
    if (status === 'Present') present += 1;
    else if (status === 'Late') late += 1;
    else if (status === 'Absent') absent += 1;
  });

  const total = present + late + absent;
  const percentage = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : null;
  return { present, late, absent, total, percentage };
};

export const computeCourseProgress = (courseId, studentId, assignments = [], quizzes = [], quizAttempts = []) => {
  const courseAssignments = assignments.filter((a) => a.courseId === courseId);
  const courseQuizzes = quizzes.filter((q) => q.courseId === courseId);
  const totalTasks = courseAssignments.length + courseQuizzes.length;
  if (totalTasks === 0) return 0;

  const doneAssignments = courseAssignments.filter((a) =>
    a.submissions?.some((s) => s.studentId === studentId)
  ).length;
  const doneQuizzes = courseQuizzes.filter((q) =>
    quizAttempts.some((qa) => qa.quizId === q.id && qa.studentId === studentId)
  ).length;

  return Math.round(((doneAssignments + doneQuizzes) / totalTasks) * 100);
};
