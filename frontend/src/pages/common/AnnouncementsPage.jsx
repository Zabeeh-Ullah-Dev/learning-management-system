import { useMemo, useState } from 'react';
import { Calendar, Megaphone, Pin, Plus, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import { generateId } from '../../services/storage';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import EmptyState from '../../components/common/EmptyState';

const CATEGORIES = ['All', 'Examination', 'Academic', 'Administration', 'Event'];

export default function AnnouncementsPage() {
  const { user } = useAuth();
  const { announcements, saveAnnouncements, departments } = useLms();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '',
    content: '',
    category: 'Academic',
    department: 'All Departments',
    pinned: false,
  });

  const canManage = user?.role === 'admin' || user?.role === 'teacher';

  const filtered = useMemo(() => {
    return announcements
      .filter((a) => {
        const catOk = category === 'All' || a.category === category;
        const q = query.trim().toLowerCase();
        const qOk =
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q) ||
          a.author.toLowerCase().includes(q);
        return catOk && qOk;
      })
      .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [announcements, category, query]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const created = {
      id: generateId('ann'),
      title: form.title.trim(),
      content: form.content.trim(),
      category: form.category,
      department: form.department,
      pinned: form.pinned,
      author: user.name,
      role: user.role,
      date: new Date().toISOString().slice(0, 10),
    };
    try {
      await saveAnnouncements([created, ...announcements]);
      toast.success('Announcement published successfully.');
      setForm({ title: '', content: '', category: 'Academic', department: 'All Departments', pinned: false });
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Could not publish announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!deleteId) return;
    saveAnnouncements(announcements.filter((a) => a.id !== deleteId));
    toast.success('Announcement removed.');
    setDeleteId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            College Announcements
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Official academic notices, examination updates, and department circulars
          </p>
        </div>

        {canManage && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" /> Post Announcement
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                category === cat
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative sm:w-64">
          <label htmlFor="ann-search" className="sr-only">
            Search announcements
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="ann-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notices..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-2 pr-3 pl-9 text-sm focus:border-emerald-600 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Announcements List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No announcements found"
          description="There are no notices matching your current filter."
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className={`rounded-xl border bg-white p-5 shadow-xs transition hover:shadow-sm ${
                item.pinned ? 'border-emerald-300 ring-1 ring-emerald-100' : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <Megaphone className="h-4 w-4" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-heading text-base font-bold text-slate-900">
                        {item.title}
                      </h2>
                      {item.pinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-semibold text-white">
                          <Pin className="h-3 w-3" /> Pinned
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500">
                      Posted by <span className="font-medium text-slate-700">{item.author}</span> •{' '}
                      {item.department}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <StatusBadge status={item.category} />
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.date}
                  </span>
                  {(user?.role === 'admin' ||
                    (user?.role === 'teacher' && item.authorId === user?.id)) && (
                    <button
                      type="button"
                      onClick={() => setDeleteId(item.id)}
                      aria-label={`Delete ${item.title}`}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700">{item.content}</p>
            </article>
          ))}
        </div>
      )}

      {/* Create Announcement Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Publish Announcement">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="ann-title" className="mb-1 block text-xs font-semibold text-slate-700">
              Announcement Title
            </label>
            <input
              id="ann-title"
              type="text"
              required
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. BSCS Semester 5 Practical Exam Dates"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ann-cat" className="mb-1 block text-xs font-semibold text-slate-700">
                Category
              </label>
              <select
                id="ann-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              >
                {CATEGORIES.slice(1).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="ann-dept" className="mb-1 block text-xs font-semibold text-slate-700">
                Target Audience
              </label>
              <select
                id="ann-dept"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              >
                <option value="All Departments">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="ann-content" className="mb-1 block text-xs font-semibold text-slate-700">
              Message Details
            </label>
            <textarea
              id="ann-content"
              rows={4}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write the full announcement..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => setForm({ ...form, pinned: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            Pin this announcement to the top
          </label>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Publishing...' : 'Publish Notice'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Announcement"
        message="Are you sure you want to remove this announcement from the college portal?"
      />
    </div>
  );
}
