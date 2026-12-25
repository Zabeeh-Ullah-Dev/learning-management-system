import { useState } from 'react';
import { Edit2, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';
import { getInitials } from '../../utils/helpers';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import ConfirmDialog from '../../components/common/ConfirmDialog';

const EMPTY_FORM = {
  name: '',
  email: '',
  registrationId: '',
  department: 'Computer Science',
  program: 'BS Computer Science',
  semester: 5,
  phone: '',
  cgpa: '3.50',
  status: 'Active',
};

export default function AdminStudentsPage() {
  const { students, departments, addStudent, updateStudent, deleteStudent } = useLms();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (stu) => {
    setEditing(stu);
    setForm({
      name: stu.name,
      email: stu.email,
      registrationId: stu.registrationId,
      department: stu.department,
      program: stu.program || `BS ${stu.department}`,
      semester: stu.semester || 5,
      phone: stu.phone || '',
      cgpa: stu.cgpa || '3.50',
      status: stu.status || 'Active',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    const payload = {
      ...form,
      semester: Number(form.semester),
      avatarInitials: getInitials(form.name),
    };
    try {
      if (editing) {
        await updateStudent(editing.id, payload);
        toast.success('Student record updated.');
      } else {
        await addStudent(payload);
        toast.success('New student enrolled.');
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(err.message || 'Could not save student record.');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    { key: 'registrationId', label: 'Reg. ID', sortable: true },
    { key: 'name', label: 'Full Name', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'semester', label: 'Sem', sortable: true },
    { key: 'cgpa', label: 'CGPA', sortable: true },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status || 'Active'} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(row)}
            aria-label={`Edit ${row.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(row)}
            aria-label={`Delete ${row.name}`}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Student Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Add, edit, filter, and manage student admissions across all departments
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Add Student
        </button>
      </div>

      <DataTable
        title="Registered Students"
        columns={columns}
        data={students}
        searchPlaceholder="Search name, email, or reg ID..."
        searchKeys={['name', 'email', 'registrationId', 'department']}
        filterOptions={departments.map((d) => d.name)}
        filterKey="department"
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Student Record' : 'Register New Student'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="s-name" className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="s-name"
                type="text"
                required
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="s-reg" className="mb-1 block text-xs font-semibold text-slate-700">
                Registration ID
              </label>
              <input
                id="s-reg"
                type="text"
                required
                value={form.registrationId}
                onChange={(e) => setForm({ ...form, registrationId: e.target.value })}
                placeholder="GDCB-CS-2026-045"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="s-email" className="mb-1 block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                id="s-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="s-phone" className="mb-1 block text-xs font-semibold text-slate-700">
                Contact Number
              </label>
              <input
                id="s-phone"
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="s-dept" className="mb-1 block text-xs font-semibold text-slate-700">
                Department
              </label>
              <select
                id="s-dept"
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
              <label htmlFor="s-sem" className="mb-1 block text-xs font-semibold text-slate-700">
                Semester
              </label>
              <input
                id="s-sem"
                type="number"
                min={1}
                max={8}
                required
                value={form.semester}
                onChange={(e) => setForm({ ...form, semester: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="s-status" className="mb-1 block text-xs font-semibold text-slate-700">
                Status
              </label>
              <select
                id="s-status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editing ? 'Update Student' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteStudent(deleteTarget.id);
          toast.success(`Removed ${deleteTarget.name}`);
          setDeleteTarget(null);
        }}
        title="Remove Student?"
        message={`Are you sure you want to remove ${deleteTarget?.name} from the LMS directory?`}
      />
    </div>
  );
}
