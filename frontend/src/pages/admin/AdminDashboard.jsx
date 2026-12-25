import { Link } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  CheckSquare,
  GraduationCap,
  Layers,
  Megaphone,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLms } from '../../context/LmsContext';
import StatCard from '../../components/common/StatCard';

export default function AdminDashboard() {
  const { students, teachers, departments, courses, classes, announcements, assignments, results } = useLms();

  // Compute real student count per department
  const enrollmentAnalytics = departments.map((d) => ({
    code: d.code,
    students: students.filter((s) => s.department === d.name).length,
  }));

  // Compute real average score per semester from results
  const semesterMap = {};
  results.forEach((r) => {
    const sem = `Sem ${r.semester}`;
    if (!semesterMap[sem]) semesterMap[sem] = { total: 0, count: 0 };
    semesterMap[sem].total += Number(r.total || 0);
    semesterMap[sem].count += 1;
  });
  const performanceData = Object.entries(semesterMap).map(([semester, val]) => ({
    semester,
    avgScore: Math.round(val.total / val.count),
  }));

  // Derive real recent activities
  const recentActivities = [
    ...announcements.slice(0, 2).map((a) => ({
      id: `act-ann-${a.id}`,
      text: `Announcement posted: "${a.title}" by ${a.author}`,
      time: a.date,
    })),
    ...assignments.slice(0, 2).map((asg) => ({
      id: `act-asg-${asg.id}`,
      text: `Assignment created in ${asg.courseCode}: "${asg.title}"`,
      time: asg.dueDate ? `Due ${asg.dueDate}` : 'Recent',
    })),
  ].slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Admin Hero */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-900 to-emerald-700 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-200 uppercase">
              Institutional Administration • GDC Badraga
            </p>
            <h1 className="font-heading mt-1 text-2xl font-bold sm:text-3xl">
              Administrator Control Center
            </h1>
            <p className="mt-1 text-sm text-emerald-100">
              Malakand, Khyber Pakhtunkhwa • Fall 2026 Academic Operations
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              to="/admin/students"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-emerald-900 shadow-xs hover:bg-emerald-50"
            >
              <UserPlus className="h-4 w-4" /> Manage Students
            </Link>
            <Link
              to="/admin/reports"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/30 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
            >
              View Reports
            </Link>
          </div>
        </div>
      </section>

      {/* KPIs */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard title="Total Students" value={students.length} subtitle="Registered records" icon={GraduationCap} accent="emerald" />
        <StatCard title="Total Teachers" value={teachers.length} subtitle="Active faculty" icon={Users} accent="teal" />
        <StatCard title="Departments" value={departments.length} subtitle="Academic units" icon={Building2} accent="slate" />
        <StatCard title="Total Courses" value={courses.length} subtitle="Fall 2026 catalog" icon={BookOpen} accent="emerald" />
        <StatCard title="Active Classes" value={classes.length} subtitle="BS Degree cohorts" icon={Layers} accent="amber" />
      </section>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Department Enrollment Analytics
          </h2>
          {enrollmentAnalytics.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-500">
              No departments configured yet.
            </div>
          ) : (
            <div
              className="h-64 w-full"
              role="img"
              aria-label="Bar chart showing registered students per department"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={enrollmentAnalytics} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                  <Bar dataKey="students" name="Registered Students" fill="#059669" barSize={44} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Semester Average Score Trend
          </h2>
          {performanceData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-xs text-slate-500">
              No examination results recorded yet.
            </div>
          ) : (
            <div
              className="h-64 w-full"
              role="img"
              aria-label="Area chart showing average examination score by semester"
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={performanceData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="semester" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                  <Area
                    type="monotone"
                    dataKey="avgScore"
                    name="Average Score %"
                    stroke="#059669"
                    fill="#d1fae5"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions & Recent Activities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Quick Management Actions
          </h2>
          <div className="grid grid-cols-1 gap-2.5">
            <Link to="/admin/students" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50">
              <GraduationCap className="h-4 w-4 text-emerald-700" /> Add / Manage Students
            </Link>
            <Link to="/admin/teachers" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50">
              <Users className="h-4 w-4 text-emerald-700" /> Add / Manage Faculty
            </Link>
            <Link to="/admin/enrollments" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50">
              <CheckSquare className="h-4 w-4 text-emerald-700" /> Course Enrollments
            </Link>
            <Link to="/admin/announcements" className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:bg-emerald-50">
              <Megaphone className="h-4 w-4 text-emerald-700" /> Publish College Circular ({announcements.length})
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-2">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Recent Institutional Activities
          </h2>
          {recentActivities.length === 0 ? (
            <p className="text-xs text-slate-500">No recent institutional activities recorded.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentActivities.map((act) => (
                <div key={act.id} className="flex items-center justify-between py-3 text-xs">
                  <span className="font-medium text-slate-800">{act.text}</span>
                  <span className="text-slate-400">{act.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
