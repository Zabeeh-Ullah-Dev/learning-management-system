import { useMemo, useState } from 'react';
import { Download, FileText, PlayCircle, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import EmptyState from '../../components/common/EmptyState';

export default function StudentMaterialsPage() {
  const { user } = useAuth();
  const { courses } = useLms();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');

  const materials = useMemo(() => {
    const enrolled = courses.filter((c) => c.enrolledStudentIds?.includes(user?.id));
    const flattened = enrolled.flatMap((c) =>
      (c.materials || []).map((m) => ({
        ...m,
        courseCode: c.code,
        courseTitle: c.title,
        teacherName: c.teacherName,
      }))
    );

    return flattened.filter((item) => {
      const typeOk = typeFilter === 'All' || item.type === typeFilter;
      const q = query.trim().toLowerCase();
      const qOk =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.courseCode.toLowerCase().includes(q) ||
        item.courseTitle.toLowerCase().includes(q);
      return typeOk && qOk;
    });
  }, [courses, user?.id, query, typeFilter]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Study Materials Library</h1>
        <p className="mt-1 text-sm text-slate-500">
          Lecture notes, PDF handouts, and recorded lectures for your enrolled courses
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', 'PDF', 'Notes', 'Video'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                typeFilter === t
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <label htmlFor="student-materials-search" className="sr-only">
            Search study materials
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="student-materials-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search materials..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pr-3 pl-9 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {materials.length === 0 ? (
        <EmptyState title="No study materials found" description="Try changing your search or resource type filter." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {materials.map((mat) => (
            <div
              key={mat.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  {mat.type === 'Video' ? <PlayCircle className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                </div>
                <div>
                  <span className="rounded bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-800">
                    {mat.courseCode}
                  </span>
                  <h2 className="mt-1.5 text-sm font-bold text-slate-900">{mat.title}</h2>
                  <p className="mt-1 text-xs text-slate-500">{mat.description}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <span className="text-slate-400">
                  {mat.type} • {mat.size || mat.duration} • {mat.uploadedAt}
                </span>
                <button
                  type="button"
                  onClick={() => toast.success(`Downloading "${mat.title}"`)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 font-semibold text-white hover:bg-emerald-800"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
