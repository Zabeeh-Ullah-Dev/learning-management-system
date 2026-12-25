import { apiRequest } from './api';

export const lmsService = {
  // --- Students ---
  getStudents: () => apiRequest('/users/students'),
  addStudent: (student) =>
    apiRequest('/users/students', { method: 'POST', body: JSON.stringify(student) }),
  updateStudent: (id, patch) =>
    apiRequest(`/users/students/${id}`, { method: 'PUT', body: JSON.stringify(patch) }),
  deleteStudent: (id) =>
    apiRequest(`/users/students/${id}`, { method: 'DELETE' }),

  // --- Teachers ---
  getTeachers: () => apiRequest('/users/teachers'),
  addTeacher: (teacher) =>
    apiRequest('/users/teachers', { method: 'POST', body: JSON.stringify(teacher) }),
  updateTeacher: (id, patch) =>
    apiRequest(`/users/teachers/${id}`, { method: 'PUT', body: JSON.stringify(patch) }),
  deleteTeacher: (id) =>
    apiRequest(`/users/teachers/${id}`, { method: 'DELETE' }),

  // --- Departments, Classes, Subjects ---
  getDepartments: () => apiRequest('/departments'),
  addDepartment: (dept) =>
    apiRequest('/departments', { method: 'POST', body: JSON.stringify(dept) }),
  deleteDepartment: (id) =>
    apiRequest(`/departments/${id}`, { method: 'DELETE' }),

  getClasses: () => apiRequest('/classes'),
  addClass: (cls) =>
    apiRequest('/classes', { method: 'POST', body: JSON.stringify(cls) }),
  deleteClass: (id) =>
    apiRequest(`/classes/${id}`, { method: 'DELETE' }),

  getSubjects: () => apiRequest('/subjects'),

  // --- Courses & Materials ---
  getCourses: () => apiRequest('/courses'),
  addCourse: (course) =>
    apiRequest('/courses', { method: 'POST', body: JSON.stringify(course) }),
  deleteCourse: (id) =>
    apiRequest(`/courses/${id}`, { method: 'DELETE' }),
  toggleCourseEnrollment: (courseId, studentId) =>
    apiRequest(`/courses/${courseId}/enroll`, {
      method: 'PUT',
      body: JSON.stringify({ studentId }),
    }),
  addCourseMaterial: (courseId, material) =>
    apiRequest(`/courses/${courseId}/materials`, {
      method: 'POST',
      body: JSON.stringify(material),
    }),

  // --- Assignments ---
  getAssignments: () => apiRequest('/assignments'),
  createAssignment: (assignment) =>
    apiRequest('/assignments', { method: 'POST', body: JSON.stringify(assignment) }),
  submitAssignment: (assignmentId, submission) =>
    apiRequest(`/assignments/${assignmentId}/submit`, {
      method: 'POST',
      body: JSON.stringify(submission),
    }),
  gradeSubmission: (assignmentId, submissionId, marks, feedback) =>
    apiRequest(`/assignments/${assignmentId}/grade/${submissionId}`, {
      method: 'PUT',
      body: JSON.stringify({ marks, feedback }),
    }),

  // --- Quizzes & Attempts ---
  getQuizzes: () => apiRequest('/quizzes'),
  addQuiz: (quiz) =>
    apiRequest('/quizzes', { method: 'POST', body: JSON.stringify(quiz) }),
  getQuizAttempts: () => apiRequest('/quizzes/attempts'),
  submitQuizAttempt: (quizId, payload) =>
    apiRequest(`/quizzes/${quizId}/attempt`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // --- Attendance ---
  getAttendance: () => apiRequest('/attendance'),
  saveAttendanceSession: (session) =>
    apiRequest('/attendance', { method: 'POST', body: JSON.stringify(session) }),

  // --- Results ---
  getResults: () => apiRequest('/results'),
  updateResult: (id, patch) =>
    apiRequest(`/results/${id}`, { method: 'PUT', body: JSON.stringify(patch) }),

  // --- Timetable & Announcements ---
  getTimetable: () => apiRequest('/timetable'),
  getAnnouncements: () => apiRequest('/announcements'),
  addAnnouncement: (ann) =>
    apiRequest('/announcements', { method: 'POST', body: JSON.stringify(ann) }),
  deleteAnnouncement: (id) =>
    apiRequest(`/announcements/${id}`, { method: 'DELETE' }),

  // --- Notifications ---
  getNotifications: () => apiRequest('/notifications'),
  markNotificationRead: (payload) =>
    apiRequest('/notifications/read', { method: 'PUT', body: JSON.stringify(payload) }),

  // --- Settings ---
  getSettings: () => apiRequest('/settings'),
  saveSettings: (settings) =>
    apiRequest('/settings', { method: 'PUT', body: JSON.stringify(settings) }),
};
