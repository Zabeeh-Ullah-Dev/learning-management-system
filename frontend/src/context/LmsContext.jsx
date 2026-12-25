import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';
import { lmsService } from '../services/lmsService';

const LmsContext = createContext(null);

const DEFAULT_SETTINGS = {
  collegeName: 'Government Degree College Badraga',
  academicSession: 'Fall 2026',
  minAttendancePercentage: 75,
  allowLateSubmissions: true,
  maintenanceMode: false,
  emailNotifications: true,
};

export function LmsProvider({ children }) {
  const { user } = useAuth();

  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [quizAttempts, setQuizAttempts] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [results, setResults] = useState([]);
  const [timetable, setTimetable] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [readNotificationIds, setReadNotificationIds] = useState([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(() => Boolean(user));
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState('');

  const fetchAllData = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError('');
    try {
      const requests = [
        lmsService.getDepartments(),
        lmsService.getClasses(),
        lmsService.getSubjects(),
        lmsService.getCourses(),
        lmsService.getAssignments(),
        lmsService.getQuizzes(),
        lmsService.getQuizAttempts(),
        lmsService.getAttendance(),
        lmsService.getResults(),
        lmsService.getTimetable(),
        lmsService.getAnnouncements(),
        lmsService.getSettings(),
        lmsService.getNotifications(),
      ];

      if (user.role === 'admin' || user.role === 'teacher') {
        requests.push(lmsService.getStudents(), lmsService.getTeachers());
      }

      const settled = await Promise.allSettled(requests);
      const val = (idx, fallback) =>
        settled[idx]?.status === 'fulfilled' ? settled[idx].value : fallback;

      setDepartments(val(0, []));
      setClasses(val(1, []));
      setSubjects(val(2, []));
      setCourses(val(3, []));
      setAssignments(val(4, []));
      setQuizzes(val(5, []));
      setQuizAttempts(val(6, []));
      setAttendance(val(7, []));
      setResults(val(8, []));
      setTimetable(val(9, []));
      setAnnouncements(val(10, []));
      setSettings(val(11, DEFAULT_SETTINGS));

      const notifData = val(12, { notifications: [], readIds: [], unreadCount: 0 });
      setNotifications(notifData.notifications || []);
      setReadNotificationIds(notifData.readIds || []);
      setUnreadNotificationCount(notifData.unreadCount || 0);

      if (user.role === 'admin' || user.role === 'teacher') {
        setStudents(val(13, []));
        setTeachers(val(14, []));
      }
    } catch (err) {
      const msg = err.message || 'Failed to load LMS data from server';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
      setHasLoaded(true);
    }
  }, [user]);

  useEffect(() => {
    if (user) {
      setHasLoaded(false);
      fetchAllData();
    } else {
      setHasLoaded(false);
      setLoading(false);
      setStudents([]);
      setTeachers([]);
      setCourses([]);
      setAssignments([]);
      setQuizzes([]);
      setQuizAttempts([]);
      setAttendance([]);
      setResults([]);
    }
  }, [user, fetchAllData]);

  const actions = {
    refreshData: fetchAllData,

    addStudent: async (data) => {
      const created = await lmsService.addStudent(data);
      setStudents((prev) => [created, ...prev]);
    },
    updateStudent: async (id, patch) => {
      const updated = await lmsService.updateStudent(id, patch);
      setStudents((prev) => prev.map((s) => (s.id === id ? updated : s)));
    },
    deleteStudent: async (id) => {
      await lmsService.deleteStudent(id);
      setStudents((prev) => prev.filter((s) => s.id !== id));
    },

    addTeacher: async (data) => {
      const created = await lmsService.addTeacher(data);
      setTeachers((prev) => [created, ...prev]);
    },
    updateTeacher: async (id, patch) => {
      const updated = await lmsService.updateTeacher(id, patch);
      setTeachers((prev) => prev.map((t) => (t.id === id ? updated : t)));
    },
    deleteTeacher: async (id) => {
      await lmsService.deleteTeacher(id);
      setTeachers((prev) => prev.filter((t) => t.id !== id));
    },

    saveDepartments: async (next) => {
      if (next.length > departments.length) {
        const added = next.find((d) => !departments.some((old) => old.id === d.id));
        if (added) {
          const { id: _id, ...payload } = added;
          const created = await lmsService.addDepartment(payload);
          setDepartments((prev) => [...prev, created]);
        }
      } else if (next.length < departments.length) {
        const removed = departments.find((old) => !next.some((d) => d.id === old.id));
        if (removed) {
          await lmsService.deleteDepartment(removed.id);
          setDepartments(next);
        }
      }
    },

    saveClasses: async (next) => {
      if (next.length > classes.length) {
        const added = next.find((c) => !classes.some((old) => old.id === c.id));
        if (added) {
          const { id: _id, ...payload } = added;
          const created = await lmsService.addClass(payload);
          setClasses((prev) => [created, ...prev]);
        }
      } else if (next.length < classes.length) {
        const removed = classes.find((old) => !next.some((c) => c.id === old.id));
        if (removed) {
          await lmsService.deleteClass(removed.id);
          setClasses(next);
        }
      }
    },

    saveSubjects: (list) => setSubjects(list),

    saveCourses: async (next) => {
      if (next.length > courses.length) {
        const added = next.find((c) => !courses.some((old) => old.id === c.id));
        if (added) {
          const { id: _id, ...payload } = added;
          const created = await lmsService.addCourse(payload);
          setCourses((prev) => [created, ...prev]);
        }
      } else if (next.length < courses.length) {
        const removed = courses.find((old) => !next.some((c) => c.id === old.id));
        if (removed) {
          await lmsService.deleteCourse(removed.id);
          setCourses(next);
        }
      } else {
        // Enrollment toggle
        for (const nextCourse of next) {
          const prevCourse = courses.find((c) => c.id === nextCourse.id);
          if (
            prevCourse &&
            JSON.stringify(prevCourse.enrolledStudentIds) !==
              JSON.stringify(nextCourse.enrolledStudentIds)
          ) {
            const addedId = nextCourse.enrolledStudentIds.find(
              (sid) => !prevCourse.enrolledStudentIds.includes(sid)
            );
            const removedId = prevCourse.enrolledStudentIds.find(
              (sid) => !nextCourse.enrolledStudentIds.includes(sid)
            );
            const targetStudentId = addedId || removedId;
            if (targetStudentId) {
              const updated = await lmsService.toggleCourseEnrollment(
                nextCourse.id,
                targetStudentId
              );
              setCourses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
            }
          }
        }
      }
    },

    addCourseMaterial: async (courseId, material) => {
      const updated = await lmsService.addCourseMaterial(courseId, material);
      setCourses((prev) => prev.map((c) => (c.id === courseId ? updated : c)));
    },

    createAssignment: async (data) => {
      const created = await lmsService.createAssignment(data);
      setAssignments((prev) => [created, ...prev]);
    },
    saveAssignments: (list) => setAssignments(list),
    submitAssignment: async (asgId, submission) => {
      const updated = await lmsService.submitAssignment(asgId, submission);
      setAssignments((prev) => prev.map((a) => (a.id === asgId ? updated : a)));
    },
    gradeSubmission: async (asgId, subId, marks, feedback) => {
      const updated = await lmsService.gradeSubmission(asgId, subId, marks, feedback);
      setAssignments((prev) => prev.map((a) => (a.id === asgId ? updated : a)));
    },

    saveQuizzes: async (next) => {
      if (next.length > quizzes.length) {
        const added = next.find((q) => !quizzes.some((old) => old.id === q.id));
        if (added) {
          const { id: _id, ...payload } = added;
          payload.questions = (payload.questions || []).map(({ id: _qId, ...q }) => q);
          const created = await lmsService.addQuiz(payload);
          setQuizzes((prev) => [created, ...prev]);
        }
      }
    },

    saveQuizAttempt: async (attempt) => {
      const created = await lmsService.submitQuizAttempt(attempt.quizId, attempt);
      setQuizAttempts((prev) => [created, ...prev]);
    },

    saveAttendanceSession: async (session) => {
      const saved = await lmsService.saveAttendanceSession(session);
      setAttendance((prev) => {
        const idx = prev.findIndex((a) => a.id === saved.id);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = saved;
          return copy;
        }
        return [saved, ...prev];
      });
    },

    saveResults: async (next) => {
      for (const nextRes of next) {
        const prevRes = results.find((r) => r.id === nextRes.id);
        if (
          prevRes &&
          (prevRes.midterm !== nextRes.midterm ||
            prevRes.sessional !== nextRes.sessional ||
            prevRes.finalExam !== nextRes.finalExam)
        ) {
          const updated = await lmsService.updateResult(nextRes.id, {
            midterm: nextRes.midterm,
            sessional: nextRes.sessional,
            finalExam: nextRes.finalExam,
          });
          setResults((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
        }
      }
    },

    saveTimetable: (list) => setTimetable(list),

    saveAnnouncements: async (next) => {
      if (next.length > announcements.length) {
        const added = next.find((a) => !announcements.some((old) => old.id === a.id));
        if (added) {
          const { id: _id, ...payload } = added;
          const created = await lmsService.addAnnouncement(payload);
          setAnnouncements((prev) => [created, ...prev]);
        }
      } else if (next.length < announcements.length) {
        const removed = announcements.find((old) => !next.some((a) => a.id === old.id));
        if (removed) {
          await lmsService.deleteAnnouncement(removed.id);
          setAnnouncements(next);
        }
      }
    },

    saveSettings: async (next) => {
      const saved = await lmsService.saveSettings(next);
      setSettings(saved);
    },

    markNotificationRead: async (notificationId) => {
      const res = await lmsService.markNotificationRead({ notificationId });
      setReadNotificationIds(res.readIds || []);
      setUnreadNotificationCount(res.unreadCount ?? 0);
    },

    markAllNotificationsRead: async () => {
      const res = await lmsService.markNotificationRead({ all: true });
      setReadNotificationIds(res.readIds || []);
      setUnreadNotificationCount(res.unreadCount ?? 0);
    },
  };

  return (
    <LmsContext.Provider
      value={{
        loading,
        hasLoaded,
        error,
        students,
        teachers,
        departments,
        classes,
        subjects,
        courses,
        assignments,
        quizzes,
        quizAttempts,
        attendance,
        results,
        timetable,
        announcements,
        notifications,
        readNotificationIds,
        unreadNotificationCount,
        settings,
        ...actions,
      }}
    >
      {children}
    </LmsContext.Provider>
  );
}

export const useLms = () => {
  const ctx = useContext(LmsContext);
  if (!ctx) throw new Error('useLms must be used inside LmsProvider');
  return ctx;
};
