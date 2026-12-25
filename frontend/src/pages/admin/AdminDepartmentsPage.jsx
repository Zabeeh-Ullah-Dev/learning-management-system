import { useState } from 'react';
import { Building2, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';

export default function AdminDepartmentsPage() {
  const { departments, students, teachers, saveDepartments } = useLms();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', code: '', head: '', building: '' });

  const handleAdd = async (e) => {
    e.preventDefault();
    const created = {
      id: `temp-${Date.now()}`,
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
      head: form.head.trim(),
      building: form.building.trim() || 'Academic Block',
      programs: [`BS ${form.name.trim()}`],
      totalFaculty: 0,
      totalStudents: 0,
    };
    try {
      await saveDepartments([...departments, created]);
      toast.success(`Department of ${created.name} added.`);
      setForm({ name: '', code: '', head: '', building: '' });
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to add department.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Department Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Academic departments and BS degree programs at GDC Badraga
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Add Department
        </button>
      </div>

      {departments.length === 0 ? (
        <EmptyState
          title="No departments yet"
          description="Add your first academic department to get started."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => {
            const facultyCount = teachers.filter((t) => t.department === dept.name).length;
            const studentCount = students.filter((s) => s.department === dept.name).length;
            return (
              <div key={dept.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                      {dept.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        saveDepartments(departments.filter((d) => d.id !== dept.id));
                        toast.success(`Removed ${dept.name}`);
                      }}
                      aria-label={`Delete ${dept.name}`}
                      className="rounded-lg p-1 text-slate-400 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <h2 className="font-heading mt-4 text-lg font-bold text-slate-900">{dept.name}</h2>
                <p className="text-xs text-slate-500">Head: {dept.head}</p>
                <p className="mt-1 text-xs text-slate-500">{dept.building}</p>
                <div className="mt-4 flex justify-between border-t border-slate-100 pt-3 text-xs font-semibold text-slate-700">
                  <span>
                    {facultyCount} {facultyCount === 1 ? 'Faculty Member' : 'Faculty Members'}
                  </span>
                  <span>
                    {studentCount} {studentCount === 1 ? 'Student' : 'Students'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Academic Department">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="d-name" className="mb-1 block text-xs font-semibold text-slate-700">
                Department Name
              </label>
              <input
                id="d-name"
                type="text"
                required
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="d-code" className="mb-1 block text-xs font-semibold text-slate-700">
                Code
              </label>
              <input
                id="d-code"
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="e.g. BOT"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label htmlFor="d-head" className="mb-1 block text-xs font-semibold text-slate-700">
              Head of Department
            </label>
            <input
              id="d-head"
              type="text"
              required
              value={form.head}
              onChange={(e) => setForm({ ...form, head: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="d-bld" className="mb-1 block text-xs font-semibold text-slate-700">
              Building / Wing
            </label>
            <input
              id="d-bld"
              type="text"
              value={form.building}
              onChange={(e) => setForm({ ...form, building: e.target.value })}
              placeholder="Academic Block B"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">
              Add Department
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
