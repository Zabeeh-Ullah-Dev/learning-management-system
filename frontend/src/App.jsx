import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LmsProvider } from './context/LmsContext';
import ProtectedRoute from './routes/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';

// Common pages
import TimetablePage from './pages/common/TimetablePage';
import AnnouncementsPage from './pages/common/AnnouncementsPage';
import ProfileSettingsPage from './pages/common/ProfileSettingsPage';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import StudentCoursesPage from './pages/student/StudentCoursesPage';
import StudentCourseDetailPage from './pages/student/StudentCourseDetailPage';
import StudentMaterialsPage from './pages/student/StudentMaterialsPage';
import StudentAssignmentsPage from './pages/student/StudentAssignmentsPage';
import StudentQuizzesPage from './pages/student/StudentQuizzesPage';
import StudentResultsPage from './pages/student/StudentResultsPage';
import StudentAttendancePage from './pages/student/StudentAttendancePage';
import StudentNotificationsPage from './pages/student/StudentNotificationsPage';

// Teacher pages
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import TeacherClassesPage from './pages/teacher/TeacherClassesPage';
import TeacherCoursesPage from './pages/teacher/TeacherCoursesPage';
import TeacherStudentsPage from './pages/teacher/TeacherStudentsPage';
import TeacherMaterialsPage from './pages/teacher/TeacherMaterialsPage';
import TeacherAssignmentsPage from './pages/teacher/TeacherAssignmentsPage';
import TeacherQuizzesPage from './pages/teacher/TeacherQuizzesPage';
import TeacherResultsPage from './pages/teacher/TeacherResultsPage';
import TeacherAttendancePage from './pages/teacher/TeacherAttendancePage';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminStudentsPage from './pages/admin/AdminStudentsPage';
import AdminTeachersPage from './pages/admin/AdminTeachersPage';
import AdminDepartmentsPage from './pages/admin/AdminDepartmentsPage';
import AdminClassesPage from './pages/admin/AdminClassesPage';
import AdminCoursesPage from './pages/admin/AdminCoursesPage';
import AdminEnrollmentsPage from './pages/admin/AdminEnrollmentsPage';
import AdminAttendancePage from './pages/admin/AdminAttendancePage';
import AdminResultsPage from './pages/admin/AdminResultsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminSettingsPage from './pages/admin/AdminSettingsPage';

function RootRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}/dashboard`} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <LmsProvider>
        <HashRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3200,
              style: { fontSize: '13px', borderRadius: '12px' },
            }}
          />
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Student Portal */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route path="/student" element={<DashboardLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="courses" element={<StudentCoursesPage />} />
                <Route path="courses/:courseId" element={<StudentCourseDetailPage />} />
                <Route path="materials" element={<StudentMaterialsPage />} />
                <Route path="assignments" element={<StudentAssignmentsPage />} />
                <Route path="quizzes" element={<StudentQuizzesPage />} />
                <Route path="results" element={<StudentResultsPage />} />
                <Route path="attendance" element={<StudentAttendancePage />} />
                <Route path="timetable" element={<TimetablePage />} />
                <Route path="announcements" element={<AnnouncementsPage />} />
                <Route path="notifications" element={<StudentNotificationsPage />} />
                <Route path="profile" element={<ProfileSettingsPage />} />
              </Route>
            </Route>

            {/* Teacher Portal */}
            <Route element={<ProtectedRoute allowedRoles={['teacher']} />}>
              <Route path="/teacher" element={<DashboardLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<TeacherDashboard />} />
                <Route path="classes" element={<TeacherClassesPage />} />
                <Route path="courses" element={<TeacherCoursesPage />} />
                <Route path="students" element={<TeacherStudentsPage />} />
                <Route path="materials" element={<TeacherMaterialsPage />} />
                <Route path="assignments" element={<TeacherAssignmentsPage />} />
                <Route path="quizzes" element={<TeacherQuizzesPage />} />
                <Route path="results" element={<TeacherResultsPage />} />
                <Route path="attendance" element={<TeacherAttendancePage />} />
                <Route path="timetable" element={<TimetablePage />} />
                <Route path="announcements" element={<AnnouncementsPage />} />
                <Route path="profile" element={<ProfileSettingsPage />} />
              </Route>
            </Route>

            {/* Administrator Portal */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin" element={<DashboardLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="students" element={<AdminStudentsPage />} />
                <Route path="teachers" element={<AdminTeachersPage />} />
                <Route path="departments" element={<AdminDepartmentsPage />} />
                <Route path="classes" element={<AdminClassesPage />} />
                <Route path="courses" element={<AdminCoursesPage />} />
                <Route path="enrollments" element={<AdminEnrollmentsPage />} />
                <Route path="attendance" element={<AdminAttendancePage />} />
                <Route path="results" element={<AdminResultsPage />} />
                <Route path="announcements" element={<AnnouncementsPage />} />
                <Route path="reports" element={<AdminReportsPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </HashRouter>
      </LmsProvider>
    </AuthProvider>
  );
}
