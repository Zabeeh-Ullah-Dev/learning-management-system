import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  GraduationCap,
  Megaphone,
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
import { computeCourseProgress, computeStudentAttendance } from '../../utils/helpers';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { courses, assignments, attendance, timetable, announcements, quizzes, quizAttempts } = useLms();

  const enrolledCourses = courses.filter((c) => c.enrolledStudentIds?.includes(user?.id));
  const pendingAssignments = assignments.filter(
    (a) =>
      enrolledCourses.some((c) => c.id === a.courseId) &&
      !a.submissions?.some((s) => s.studentId === user?.id)
  );

  const attStats = computeStudentAttendance(attendance, user?.id);

  // Subject-wise attendance chart data (only courses with recorded sessions)
  const attendanceChartData = enrolledCourses.slice(0, 5).map((course) => {
    const courseSessions = attendance.filter((s) => s.courseId === course.id);
    const stats = computeStudentAttendance(courseSessions, user?.id);
    return {
      code: course.code,
      percentage: stats.percentage ?? 0,
    };
  });

  // Today's timetable
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todaysSlots = timetable.filter((t) => t.day === todayName).slice(0, 3);

  // Real derived recent activity
  const derivedActivity = [
    ...assignments.flatMap((a) =>
      (a.submissions || [])
        .filter((s) => s.studentId === user?.id)
        .map((s) => ({
          id: `act-sub-${s.id}`,
          text: `Submitted "${a.title}" (${a.courseCode})`,
          time: s.submittedAt,
        }))
    ),
    ...quizAttempts
      .filter((qa) => qa.studentId === user?.id)
      .map((qa) => ({
        id: `act-qa-${qa.id}`,
        text: `Completed quiz (${qa.score}/${qa.totalMarks} — ${qa.percentage}%)`,
        time: qa.submittedAt,
      })),
  ].slice(0, 4);

  // Real upcoming events from assignments & quizzes due today or later
  const todayIso = new Date().toISOString().slice(0, 10);
  const upcomingEvents = [
    ...assignments
      .filter((a) => a.dueDate >= todayIso)
      .map((a) => ({
        id: `evt-asg-${a.id}`,
        title: `${a.courseCode}: ${a.title}`,
        date: a.dueDate,
        type: 'Academic',
      })),
    ...quizzes
      .filter((q) => q.dueDate >= todayIso)
      .map((q) => ({
        id: `evt-qz-${q.id}`,
        title: `${q.courseCode}: ${q.title}`,
        date: q.dueDate,
        type: 'Quiz',
      })),
  ]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-800 to-emerald-700 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-50">
              <GraduationCap className="h-3.5 w-3.5" />
              {user?.program || 'BS Computer Science'} • Semester {user?.semester || 5}
            </span>
            <h1 className="font-heading mt-3 text-2xl font-bold sm:text-3xl">
              Assalam-o-Alaikum, {user?.name}
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              Registration ID: <span className="font-semibold text-white">{user?.registrationId}</span> • Department of {user?.department}
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/student/courses"
              className="rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-800 shadow-xs transition hover:bg-emerald-50"
            >
              Explore My Courses
            </Link>
            <Link
              to="/student/quizzes"
              className="rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
            >
              Attempt Quizzes
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Enrolled Courses"
          value={enrolledCourses.length}
          subtitle="Fall 2026 Semester"
          icon={BookOpen}
          accent="emerald"
        />
        <StatCard
          title="Pending Assignments"
          value={pendingAssignments.length}
          subtitle={pendingAssignments.length === 1 ? '1 task awaiting submission' : 'Tasks awaiting submission'}
          icon={ClipboardList}
          accent="amber"
        />
        <StatCard
          title="Overall Attendance"
          value={attStats.total > 0 ? `${attStats.percentage}%` : 'N/A'}
          subtitle={
            attStats.total > 0
              ? `${attStats.present} Present • ${attStats.absent} Absent`
              : 'No classes recorded yet.'
          }
          icon={CheckCircle2}
          accent="teal"
          trend={
            attStats.total === 0
              ? undefined
              : attStats.percentage >= 75
              ? 'Above 75% college threshold'
              : 'Action needed'
          }
        />
        <StatCard
          title="Available Quizzes"
          value={quizzes.length}
          subtitle="Online assessments"
          icon={Calendar}
          accent="slate"
        />
      </section>

      {/* Enrolled Courses + Attendance Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-slate-900">Enrolled Courses</h2>
            <Link
              to="/student/courses"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {enrolledCourses.slice(0, 4).map((course) => {
              const progress = computeCourseProgress(
                course.id,
                user?.id,
                assignments,
                quizzes,
                quizAttempts
              );
              return (
                <Link
                  key={course.id}
                  to={`/student/courses/${course.id}`}
                  className="group rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-emerald-300 hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-800">
                      {course.code}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {course.creditHours} Cr. Hrs
                    </span>
                  </div>
                  <h3 className="mt-3 font-heading text-sm font-bold text-slate-900 group-hover:text-emerald-700">
                    {course.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{course.teacherName}</p>
                  <div className="mt-4">
                    <div className="mb-1 flex justify-between text-[11px] font-medium text-slate-600">
                      <span>Task Completion</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Attendance Overview Chart */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-base font-bold text-slate-900">
                Attendance Overview
              </h2>
              <p className="text-xs text-slate-500">Subject-wise percentage</p>
            </div>
            <Link to="/student/attendance" className="text-xs font-semibold text-emerald-700 hover:underline">
              Details
            </Link>
          </div>
          {attStats.total === 0 ? (
            <div className="flex h-56 items-center justify-center text-center text-xs text-slate-500">
              No attendance sessions recorded yet.
            </div>
          ) : (
            <div
              className="h-56 w-full"
              role="img"
              aria-label="Bar chart showing subject-wise attendance percentage"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={attendanceChartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ borderRadius: '10px', borderColor: '#cbd5e1', fontSize: '12px' }}
                  />
                  <Bar dataKey="percentage" name="Attendance %" fill="#059669" barSize={44} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Upcoming Assignments, Timetable, Announcements */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Upcoming Assignments */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-slate-900">
              Upcoming Assignments
            </h2>
            <Link to="/student/assignments" className="text-xs font-semibold text-emerald-700 hover:underline">
              All Tasks
            </Link>
          </div>
          <div className="space-y-3">
            {pendingAssignments.length === 0 ? (
              <p className="text-xs text-slate-500">All caught up! No pending assignments.</p>
            ) : (
              pendingAssignments.slice(0, 3).map((asg) => (
                <Link
                  key={asg.id}
                  to="/student/assignments"
                  className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition hover:border-emerald-200 hover:bg-emerald-50/50"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-emerald-700">{asg.courseCode}</span>
                    <StatusBadge status="Pending" />
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-900">{asg.title}</p>
                  <p className="mt-1 text-[11px] text-slate-500">Due: {asg.dueDate}</p>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Today's Timetable */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-slate-900">
              Today&apos;s Timetable ({todayName})
            </h2>
            <Link to="/student/timetable" className="text-xs font-semibold text-emerald-700 hover:underline">
              Full Week
            </Link>
          </div>
          <div className="space-y-3">
            {todaysSlots.length === 0 ? (
              <p className="text-xs text-slate-500">No classes scheduled for {todayName}.</p>
            ) : (
              todaysSlots.map((slot) => (
                <div key={slot.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-800">{slot.code}</span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Clock className="h-3 w-3" /> {slot.time}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-slate-900">{slot.subject}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {slot.teacher} • Room {slot.room}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Announcements */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-slate-900">
              Recent Announcements
            </h2>
            <Link to="/student/announcements" className="text-xs font-semibold text-emerald-700 hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {announcements.length === 0 ? (
              <p className="text-xs text-slate-500">No announcements posted yet.</p>
            ) : (
              announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge status={ann.category} />
                    <span className="text-[11px] text-slate-400">{ann.date}</span>
                  </div>
                  <p className="mt-1.5 flex items-start gap-1.5 text-xs font-semibold text-slate-900">
                    <Megaphone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                    <span>{ann.title}</span>
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Activity & Upcoming Deadlines */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">Recent Activity</h2>
          {derivedActivity.length === 0 ? (
            <p className="text-xs text-slate-500">No recent submissions or quiz attempts yet.</p>
          ) : (
            <ul className="space-y-3">
              {derivedActivity.map((act) => (
                <li key={act.id} className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                  <span className="text-xs font-medium text-slate-700">{act.text}</span>
                  <span className="text-[11px] text-slate-400">{act.time}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Upcoming Deadlines & Quizzes
          </h2>
          {upcomingEvents.length === 0 ? (
            <p className="text-xs text-slate-500">No upcoming deadlines scheduled.</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((evt) => (
                <div key={evt.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-slate-900">{evt.title}</p>
                    <p className="text-[11px] text-slate-500">Due: {evt.date}</p>
                  </div>
                  <StatusBadge status={evt.type} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
