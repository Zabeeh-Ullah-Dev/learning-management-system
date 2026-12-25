import { Award, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';
import DataTable from '../../components/common/DataTable';

export default function AdminResultsPage() {
  const { results, quizzes } = useLms();

  const handleExport = () => {
    const csvHeader = 'RegID,Student,Course,Midterm,Sessional,Final,Total,Grade,GPA\n';
    const csvBody = results
      .map(
        (r) =>
          `${r.registrationId},"${r.studentName}",${r.courseCode},${r.midterm},${r.sessional},${r.finalExam},${r.total},${r.grade},${r.gpa}`
      )
      .join('\n');
    const blob = new Blob([csvHeader + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'GDC_Badraga_Results_Fall2026.csv';
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Examination results exported as CSV.');
  };

  const columns = [
    { key: 'registrationId', label: 'Reg. ID', sortable: true },
    { key: 'studentName', label: 'Student Name', sortable: true },
    { key: 'courseCode', label: 'Course', sortable: true },
    { key: 'midterm', label: 'Midterm' },
    { key: 'sessional', label: 'Sessional' },
    { key: 'finalExam', label: 'Final' },
    {
      key: 'total',
      label: 'Total',
      sortable: true,
      render: (row) => <span className="font-bold text-slate-900">{row.total}</span>,
    },
    {
      key: 'grade',
      label: 'Grade',
      render: (row) => (
        <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-bold text-emerald-800">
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Examinations & Results Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Active online examinations ({quizzes.length}) and semester gradebook records
          </p>
        </div>
        <button
          type="button"
          onClick={handleExport}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Download className="h-4 w-4" /> Export CSV Gazette
        </button>
      </div>

      <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs text-emerald-900">
        <Award className="mr-1.5 inline h-4 w-4 text-emerald-700" />
        Currently tracking <strong>{quizzes.length}</strong> online{' '}
        {quizzes.length === 1 ? 'quiz' : 'quizzes'} and <strong>{results.length}</strong>{' '}
        evaluated course {results.length === 1 ? 'record' : 'records'}.
      </div>

      <DataTable
        title="Controller of Examinations — Results Gazette"
        columns={columns}
        data={results}
        searchPlaceholder="Search student, reg ID, or course..."
        searchKeys={['studentName', 'registrationId', 'courseCode', 'grade']}
      />
    </div>
  );
}
