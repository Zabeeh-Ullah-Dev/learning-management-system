import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckSquare,
  ClipboardList,
  Clock,
  FilePlus2,
  Megaphone,
  Upload,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { courses, assignments, students, timetable, attendance, results } = useLms();

  const myCourses = courses.filter((c) => c.teacherId === user?.id || c.teacherName === user?.name);
  const myCourseIds = myCourses.map((c) => c.id);
  const myStudents = students.filter((s) =>
    myCourses.some((c) => c.enrolledStudentIds?.includes(s.id))
  );

  const myAssignments = assignments.filter((a) => myCourseIds.includes(a.courseId));
  const allSubmissions = myAssignments.flatMap((a) =>
    (a.submissions || []).map((s) => ({
      ...s,
      assignmentTitle: a.title,
      courseCode: a.courseCode,
      maxMarks: a.maxMarks,
    }))
  );
  const pendingSubmissions = allSubmissions.filter((s) => s.status !== 'Graded');

  const upcomingClasses = timetable
    .filter((t) => t.teacher === user?.name)
    .slice(0, 4);

  const performanceData = myCourses
    .map((c) => {
      const courseResults = results.filter((r) => r.courseId === c.id);
      const avgScore =
        courseResults.length > 0
          ? Math.round(courseResults.reduce((acc, r) => acc + Number(r.total || 0), 0) / courseResults.length)
          : null;

      const courseSessions = attendance.filter((a) => a.courseId === c.id);
      let attRate = null;
      if (courseSessions.length > 0) {
        let present = 0;
        let total = 0;
        courseSessions.forEach((s) => {
          Object.values(s.records || {}).forEach((st) => {
            total += 1;
            if (st === 'Present') present += 1;
            else if (st === 'Late') present += 0.5;
          });
        });
        attRate = total > 0 ? Math.round((present / total) * 100) : null;
      }

      if (avgScore === null && attRate === null) return null;
      return {
        code: c.code,
        avgScore: avgScore ?? 0,
        attendance: attRate ?? 0,
      };
    })
    .filter(Boolean);

  const recentAttendanceSessions = attendance
    .filter((a) => myCourseIds.includes(a.courseId))
    .slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-200 uppercase">
              Faculty Portal • {user?.department}
            </p>
            <h1 className="font-heading mt-1 text-2xl font-bold sm:text-3xl">
              Welcome, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              {user?.designation || 'Faculty Member'} • Employee ID: {user?.registrationId}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/teacher/attendance"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-xs hover:bg-emerald-50"
            >
              <CheckSquare className="h-4 w-4" /> Mark Attendance
            </Link>
            <Link
              to="/teacher/assignments"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              <FilePlus2 className="h-4 w-4" /> Create Assignment
            </Link>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Assigned Courses"
          value={myCourses.length}
          subtitle="Fall 2026 Semester"
          icon={BookOpen}
          accent="emerald"
        />
        <StatCard
          title="Total Students"
          value={myStudents.length}
          subtitle="Across assigned classes"
          icon={Users}
          accent="teal"
        />
        <StatCard
          title="Pending Submissions"
          value={pendingSubmissions.length}
          subtitle="Awaiting grading"
          icon={ClipboardList}
          accent="amber"
        />
        <StatCard
          title="Upcoming Classes"
          value={upcomingClasses.length}
          subtitle="Weekly schedule slots"
          icon={Clock}
          accent="slate"
        />
      </section>

      {/* Analytics & Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Course Performance & Attendance Analytics
          </h2>
          {performanceData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-500">
              No exam results or attendance sessions recorded for your courses yet.
            </div>
          ) : (
            <div
              className="h-64 w-full"
              role="img"
              aria-label="Bar chart showing course average scores and attendance rates"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={performanceData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                  <Bar dataKey="avgScore" name="Avg Score %" fill="#059669" barSize={36} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="attendance" name="Attendance %" fill="#0d9488" barSize={36} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">Quick Actions</h2>
          <div className="space-y-2.5">
            <Link
              to="/teacher/materials"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              <Upload className="h-4 w-4 text-emerald-700" /> Upload Study Materials
            </Link>
            <Link
              to="/teacher/assignments"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              <ClipboardList className="h-4 w-4 text-emerald-700" /> Grade Student Submissions
            </Link>
            <Link
              to="/teacher/quizzes"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              <FilePlus2 className="h-4 w-4 text-emerald-700" /> Create Online Quiz
            </Link>
            <Link
              to="/teacher/announcements"
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
            >
              <Megaphone className="h-4 w-4 text-emerald-700" /> Post Class Announcement
            </Link>
          </div>
        </div>
      </div>

      {/* Recent Submissions & Attendance Overview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-slate-900">
              Recent Student Submissions
            </h2>
            <Link to="/teacher/assignments" className="text-xs font-semibold text-emerald-700 hover:underline">
              Manage All
            </Link>
          </div>
          <div className="space-y-3">
            {allSubmissions.slice(0, 4).map((sub) => (
              <div
                key={sub.id}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3"
              >
                <div>
                  <p className="text-xs font-bold text-slate-900">{sub.studentName}</p>
                  <p className="text-[11px] text-slate-500">
                    {sub.courseCode} • {sub.fileName}
                  </p>
                </div>
                <StatusBadge status={sub.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-slate-900">
              Recent Attendance Sessions
            </h2>
            <Link to="/teacher/attendance" className="text-xs font-semibold text-emerald-700 hover:underline">
              Take Attendance
            </Link>
          </div>
          <div className="space-y-3">
            {recentAttendanceSessions.map((session) => {
              const values = Object.values(session.records || {});
              const presentCount = values.filter((v) => v === 'Present').length;
              return (
                <div
                  key={session.id}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {session.courseCode} — {session.courseTitle}
                    </p>
                    <p className="text-[11px] text-slate-500">Date: {session.date}</p>
                  </div>
                  <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-800">
                    {presentCount}/{values.length} Present
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
