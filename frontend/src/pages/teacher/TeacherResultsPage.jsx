import { useState } from 'react';
import { Edit3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';
import { calculateGradeAndGpa } from '../../utils/helpers';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';

export default function TeacherResultsPage() {
  const { results, saveResults } = useLms();
  const [editingRow, setEditingRow] = useState(null);
  const [scores, setScores] = useState({ midterm: 0, sessional: 0, finalExam: 0 });

  const openEdit = (row) => {
    setEditingRow(row);
    setScores({
      midterm: row.midterm,
      sessional: row.sessional,
      finalExam: row.finalExam,
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editingRow) return;

    const total = Number(scores.midterm) + Number(scores.sessional) + Number(scores.finalExam);
    const { grade, gpa } = calculateGradeAndGpa(total);

    const updated = results.map((r) =>
      r.id === editingRow.id
        ? {
            ...r,
            midterm: Number(scores.midterm),
            sessional: Number(scores.sessional),
            finalExam: Number(scores.finalExam),
            total,
            grade,
            gpa,
          }
        : r
    );
    saveResults(updated);
    toast.success(`Updated marks for ${editingRow.studentName} (${grade})`);
    setEditingRow(null);
  };

  const columns = [
    { key: 'registrationId', label: 'Reg. ID', sortable: true },
    { key: 'studentName', label: 'Student', sortable: true },
    { key: 'courseCode', label: 'Course', sortable: true },
    { key: 'midterm', label: 'Mid (/30)' },
    { key: 'sessional', label: 'Sess (/20)' },
    { key: 'finalExam', label: 'Final (/50)' },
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
      key: 'actions',
      label: 'Action',
      render: (row) => (
        <button
          type="button"
          onClick={() => openEdit(row)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
        >
          <Edit3 className="h-3.5 w-3.5" /> Edit
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Manage Examination Results</h1>
        <p className="mt-1 text-sm text-slate-500">
          Update Midterm, Sessional, and Final examination marks with automated GPA calculation
        </p>
      </div>

      <DataTable
        title="Student Examination Marks"
        columns={columns}
        data={results}
        searchPlaceholder="Search student or course..."
        searchKeys={['studentName', 'registrationId', 'courseCode']}
      />

      <Modal
        isOpen={Boolean(editingRow)}
        onClose={() => setEditingRow(null)}
        title={`Edit Marks: ${editingRow?.studentName || ''}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <p className="text-xs text-slate-500">
            {editingRow?.courseCode} — {editingRow?.courseTitle}
          </p>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="m-mid" className="mb-1 block text-xs font-semibold text-slate-700">
                Midterm (/30)
              </label>
              <input
                id="m-mid"
                type="number"
                min={0}
                max={30}
                required
                value={scores.midterm}
                onChange={(e) => setScores({ ...scores, midterm: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="m-ses" className="mb-1 block text-xs font-semibold text-slate-700">
                Sessional (/20)
              </label>
              <input
                id="m-ses"
                type="number"
                min={0}
                max={20}
                required
                value={scores.sessional}
                onChange={(e) => setScores({ ...scores, sessional: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="m-fin" className="mb-1 block text-xs font-semibold text-slate-700">
                Final (/50)
              </label>
              <input
                id="m-fin"
                type="number"
                min={0}
                max={50}
                required
                value={scores.finalExam}
                onChange={(e) => setScores({ ...scores, finalExam: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingRow(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Save Marks
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
