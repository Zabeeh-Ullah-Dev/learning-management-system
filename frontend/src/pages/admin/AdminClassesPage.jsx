import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';
import { generateId } from '../../services/storage';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';

export default function AdminClassesPage() {
  const { classes, departments, saveClasses } = useLms();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    department: 'Computer Science',
    semester: 1,
    section: 'A',
    room: '',
    advisor: '',
    studentCount: 40,
  });

  const handleAdd = (e) => {
    e.preventDefault();
    const created = {
      ...form,
      id: generateId('cls'),
      semester: Number(form.semester),
      studentCount: Number(form.studentCount),
    };
    saveClasses([created, ...classes]);
    toast.success(`Class "${created.name}" created.`);
    setModalOpen(false);
  };

  const columns = [
    { key: 'name', label: 'Class Name', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'semester', label: 'Semester', sortable: true },
    { key: 'section', label: 'Sec' },
    { key: 'room', label: 'Room' },
    { key: 'advisor', label: 'Class Advisor' },
    { key: 'studentCount', label: 'Students', sortable: true },
    {
      key: 'actions',
      label: 'Action',
      render: (row) => (
        <button
          type="button"
          onClick={() => {
            saveClasses(classes.filter((c) => c.id !== row.id));
            toast.success(`Deleted ${row.name}`);
          }}
          aria-label={`Delete ${row.name}`}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Class Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage semester cohorts, room allocations, and class advisors
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Add Class
        </button>
      </div>

      <DataTable
        title="Active Classes"
        columns={columns}
        data={classes}
        searchPlaceholder="Search class or advisor..."
        searchKeys={['name', 'department', 'advisor', 'room']}
      />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Class Cohort">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label htmlFor="c-name" className="mb-1 block text-xs font-semibold text-slate-700">
              Class Name
            </label>
            <input
              id="c-name"
              type="text"
              required
              autoFocus
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. BSCS Semester 1"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="c-dept" className="mb-1 block text-xs font-semibold text-slate-700">
                Department
              </label>
              <select
                id="c-dept"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="c-sem" className="mb-1 block text-xs font-semibold text-slate-700">
                Semester
              </label>
              <input
                id="c-sem"
                type="number"
                min={1}
                max={8}
                required
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="c-room" className="mb-1 block text-xs font-semibold text-slate-700">
                Room
              </label>
              <input
                id="c-room"
                type="text"
                required
                value={form.room}
                onChange={(e) => setForm({ ...form, room: e.target.value })}
                placeholder="CS-101"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="c-adv" className="mb-1 block text-xs font-semibold text-slate-700">
                Advisor
              </label>
              <input
                id="c-adv"
                type="text"
                required
                value={form.advisor}
                onChange={(e) => setForm({ ...form, advisor: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">
              Create Class
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
