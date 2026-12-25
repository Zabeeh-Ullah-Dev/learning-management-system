import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLms } from '../../context/LmsContext';

export default function AdminReportsPage() {
  const { departments, students, teachers, courses } = useLms();

  const deptChartData = departments.map((d) => ({
    name: d.code,
    students: students.filter((s) => s.department === d.name).length,
    faculty: teachers.filter((t) => t.department === d.name).length,
  }));

  const downloadSummary = () => {
    const content = [
      'Government Degree College Badraga — Institutional LMS Report (Fall 2026)',
      `Total Students: ${students.length}`,
      `Total Teachers: ${teachers.length}`,
      `Total Departments: ${departments.length}`,
      `Total Courses: ${courses.length}`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'GDC_Badraga_LMS_Report.txt';
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Institutional summary report downloaded.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Reports & Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">
            Institutional enrollment distribution, faculty counts, and academic metrics
          </p>
        </div>
        <button
          type="button"
          onClick={downloadSummary}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Download className="h-4 w-4" /> Download Report
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
          Department Students & Faculty Comparison
        </h2>
        <div
          className="h-72 w-full"
          role="img"
          aria-label="Bar chart comparing student and faculty counts across departments"
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptChartData} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
              <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
              <Legend />
              <Bar dataKey="students" name="Students" fill="#059669" barSize={36} radius={[6, 6, 0, 0]} />
              <Bar dataKey="faculty" name="Faculty Members" fill="#0d9488" barSize={36} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
