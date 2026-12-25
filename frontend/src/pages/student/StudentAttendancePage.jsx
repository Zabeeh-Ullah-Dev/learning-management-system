import { CheckCircle2, Clock, XCircle } from 'lucide-react';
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
import { computeStudentAttendance } from '../../utils/helpers';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import DataTable from '../../components/common/DataTable';

export default function StudentAttendancePage() {
  const { user } = useAuth();
  const { attendance, courses } = useLms();

  const overall = computeStudentAttendance(attendance, user?.id);
  const enrolled = courses.filter((c) => c.enrolledStudentIds?.includes(user?.id));

  const subjectWise = enrolled.map((course) => {
    const sessions = attendance.filter((s) => s.courseId === course.id);
    const stats = computeStudentAttendance(sessions, user?.id);
    return {
      code: course.code,
      title: course.title,
      sessions: sessions.length,
      percentage: stats.percentage,
    };
  });

  const chartData = subjectWise.filter((item) => item.percentage !== null);

  const historyRows = attendance
    .filter((s) => s.records && s.records[user?.id])
    .map((s) => ({
      id: s.id,
      date: s.date,
      courseCode: s.courseCode,
      courseTitle: s.courseTitle,
      status: s.records[user?.id],
    }));

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'courseCode', label: 'Course Code', sortable: true },
    { key: 'courseTitle', label: 'Subject', sortable: true },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Attendance Record</h1>
        <p className="mt-1 text-sm text-slate-500">
          Minimum 75% attendance is required to sit in University of Malakand semester examinations
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Overall Attendance"
          value={overall.total > 0 ? `${overall.percentage}%` : 'N/A'}
          subtitle={overall.total > 0 ? `${overall.total} total classes recorded` : 'No classes recorded yet.'}
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="Classes Present"
          value={overall.present}
          subtitle={`${overall.late} Late arrivals`}
          icon={Clock}
          accent="teal"
        />
        <StatCard
          title="Classes Absent"
          value={overall.absent}
          subtitle="Keep absences minimal"
          icon={XCircle}
          accent="amber"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Subject-wise Attendance (%)
          </h2>
          {chartData.length === 0 ? (
            <div className="flex h-60 items-center justify-center text-xs text-slate-500">
              No classes recorded yet.
            </div>
          ) : (
            <div
              className="h-60 w-full"
              role="img"
              aria-label="Bar chart showing subject-wise attendance percentage"
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="code" tick={{ fontSize: 11, fill: '#475569' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#475569' }} />
                  <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                  <Bar dataKey="percentage" name="Attendance %" fill="#059669" barSize={44} radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Course Attendance Summary
          </h2>
          <div className="space-y-3">
            {subjectWise.map((item) => (
              <div key={item.code} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>
                    {item.code} — {item.title}
                  </span>
                  <span className="text-emerald-700">
                    {item.percentage !== null ? `${item.percentage}%` : 'No classes recorded yet'}
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-600"
                    style={{ width: `${item.percentage ?? 0}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <DataTable
        title="Attendance History"
        columns={columns}
        data={historyRows}
        searchPlaceholder="Search by course or date..."
        searchKeys={['date', 'courseCode', 'courseTitle', 'status']}
        filterOptions={['Present', 'Late', 'Absent']}
        filterKey="status"
      />
    </div>
  );
}
