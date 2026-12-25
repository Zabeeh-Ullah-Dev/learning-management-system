import { Award, BookOpen, TrendingUp } from 'lucide-react';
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
import DataTable from '../../components/common/DataTable';
import StatCard from '../../components/common/StatCard';

export default function StudentResultsPage() {
  const { user } = useAuth();
  const { results } = useLms();

  const myResults = results.filter((r) => r.studentId === user?.id);
  const avgScore =
    myResults.length > 0
      ? Math.round(myResults.reduce((acc, r) => acc + r.total, 0) / myResults.length)
      : 0;
  const sgpa =
    myResults.length > 0
      ? (myResults.reduce((acc, r) => acc + Number(r.gpa), 0) / myResults.length).toFixed(2)
      : '0.00';

  const columns = [
    { key: 'courseCode', label: 'Code', sortable: true },
    { key: 'courseTitle', label: 'Course Title', sortable: true },
    { key: 'midterm', label: 'Midterm (30)', sortable: true },
    { key: 'sessional', label: 'Sessional (20)', sortable: true },
    { key: 'finalExam', label: 'Final (50)', sortable: true },
    {
      key: 'total',
      label: 'Total (100)',
      sortable: true,
      render: (row) => <span className="font-bold text-slate-900">{row.total}</span>,
    },
    {
      key: 'grade',
      label: 'Grade',
      render: (row) => (
        <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
          {row.grade}
        </span>
      ),
    },
    {
      key: 'gpa',
      label: 'GPA',
      sortable: true,
      render: (row) => Number(row.gpa || 0).toFixed(2),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Examination Results</h1>
        <p className="mt-1 text-sm text-slate-500">
          Semester-wise marksheet and Grade Point Average (University of Malakand grading scale)
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Semester GPA (SGPA)"
          value={sgpa}
          subtitle="Fall 2026 Standing"
          icon={Award}
          accent="emerald"
        />
        <StatCard
          title="Average Score"
          value={`${avgScore}%`}
          subtitle={`Across ${myResults.length} ${myResults.length === 1 ? 'course' : 'courses'}`}
          icon={TrendingUp}
          accent="teal"
        />
        <StatCard
          title="Courses Evaluated"
          value={myResults.length}
          subtitle="Official Controller Record"
          icon={BookOpen}
          accent="slate"
        />
      </div>

      {myResults.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
            Subject-wise Marks Breakdown
          </h2>
          <div
            className="h-64 w-full"
            role="img"
            aria-label="Bar chart showing subject-wise total marks"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={myResults} margin={{ top: 10, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="courseCode" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="total" name="Total Marks" fill="#059669" barSize={48} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <DataTable
        title="Official Semester Transcript"
        columns={columns}
        data={myResults}
        searchPlaceholder="Search course..."
        searchKeys={['courseCode', 'courseTitle', 'grade']}
      />
    </div>
  );
}
