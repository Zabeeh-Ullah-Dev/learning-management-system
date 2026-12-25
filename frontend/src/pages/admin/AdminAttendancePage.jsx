import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useLms } from '../../context/LmsContext';
import DataTable from '../../components/common/DataTable';

export default function AdminAttendancePage() {
  const { attendance } = useLms();

  const rows = attendance.map((s) => {
    const values = Object.values(s.records || {});
    const present = values.filter((v) => v === 'Present').length;
    const late = values.filter((v) => v === 'Late').length;
    const absent = values.filter((v) => v === 'Absent').length;
    const rate = values.length > 0 ? Math.round(((present + late * 0.5) / values.length) * 100) : 100;
    return {
      id: s.id,
      date: s.date,
      courseCode: s.courseCode,
      courseTitle: s.courseTitle,
      present,
      late,
      absent,
      rate: `${rate}%`,
      rateNum: rate,
    };
  });

  const columns = [
    { key: 'date', label: 'Date', sortable: true },
    { key: 'courseCode', label: 'Course', sortable: true },
    { key: 'courseTitle', label: 'Title', sortable: true },
    { key: 'present', label: 'Present' },
    { key: 'late', label: 'Late' },
    { key: 'absent', label: 'Absent' },
    { key: 'rate', label: 'Attendance Rate', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">
          College Attendance Overview
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor session-by-session attendance statistics across departments
        </p>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="font-heading mb-4 text-base font-bold text-slate-900">
          Attendance Rate by Recorded Session (%)
        </h2>
        {rows.length === 0 ? (
          <div className="flex h-60 items-center justify-center text-xs text-slate-500">
            No attendance sessions recorded yet.
          </div>
        ) : (
          <div
            className="h-60 w-full"
            role="img"
            aria-label="Bar chart showing attendance rate per recorded session"
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rows} margin={{ top: 8, right: 16, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="courseCode" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} />
                <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px' }} />
                <Bar dataKey="rateNum" name="Attendance %" fill="#059669" barSize={44} radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      <DataTable
        title="Recorded Attendance Sessions"
        columns={columns}
        data={rows}
        searchPlaceholder="Search by course or date..."
        searchKeys={['date', 'courseCode', 'courseTitle']}
      />
    </div>
  );
}
