const VARIANT_MAP = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Present: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Graded: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Submitted: 'bg-teal-50 text-teal-700 border-teal-200',
  Late: 'bg-amber-50 text-amber-700 border-amber-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Absent: 'bg-red-50 text-red-700 border-red-200',
  Inactive: 'bg-slate-100 text-slate-600 border-slate-200',
  Exam: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Examination: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Academic: 'bg-teal-50 text-teal-700 border-teal-200',
  Administration: 'bg-slate-100 text-slate-700 border-slate-200',
  Event: 'bg-amber-50 text-amber-700 border-amber-200',
  Quiz: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function StatusBadge({ status }) {
  const classes = VARIANT_MAP[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${classes}`}>
      {status}
    </span>
  );
}
