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
  designation: 'Lecturer',
  qualification: 'MS / MPhil',
  phone: '',
  status: 'Active',
};

export default function AdminTeachersPage() {
  const { teachers, departments, addTeacher, updateTeacher, deleteTeacher } = useLms();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      name: t.name,
      email: t.email,
      registrationId: t.registrationId,
      department: t.department,
      designation: t.designation || 'Lecturer',
      qualification: t.qualification || '',
      phone: t.phone || '',
      status: t.status || 'Active',
    });
    setModalOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = { ...form, avatarInitials: getInitials(form.name) };
    if (editing) {
      updateTeacher(editing.id, payload);
      toast.success('Faculty record updated.');
    } else {
      addTeacher(payload);
      toast.success('New faculty member added.');
    }
    setModalOpen(false);
  };

  const columns = [
    { key: 'registrationId', label: 'Emp. ID', sortable: true },
    { key: 'name', label: 'Faculty Name', sortable: true },
    { key: 'designation', label: 'Designation', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'qualification', label: 'Qualification' },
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
          <h1 className="font-heading text-2xl font-bold text-slate-900">Teacher Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage faculty members, designations, and departmental assignments
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Add Faculty Member
        </button>
      </div>

      <DataTable
        title="Faculty Directory"
        columns={columns}
        data={teachers}
        searchPlaceholder="Search teacher name or ID..."
        searchKeys={['name', 'email', 'registrationId', 'department']}
        filterOptions={departments.map((d) => d.name)}
        filterKey="department"
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Faculty Member' : 'Add Faculty Member'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="t-name" className="mb-1 block text-xs font-semibold text-slate-700">
                Full Name
              </label>
              <input
                id="t-name"
                type="text"
                required
                autoFocus
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="t-id" className="mb-1 block text-xs font-semibold text-slate-700">
                Employee ID
              </label>
              <input
                id="t-id"
                type="text"
                required
                value={form.registrationId}
                onChange={(e) => setForm({ ...form, registrationId: e.target.value })}
                placeholder="EMP-GDCB-125"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="t-email" className="mb-1 block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                id="t-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="t-dept" className="mb-1 block text-xs font-semibold text-slate-700">
                Department
              </label>
              <select
                id="t-dept"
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
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="t-desig" className="mb-1 block text-xs font-semibold text-slate-700">
                Designation
              </label>
              <input
                id="t-desig"
                type="text"
                required
                value={form.designation}
                onChange={(e) => setForm({ ...form, designation: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="t-qual" className="mb-1 block text-xs font-semibold text-slate-700">
                Qualification
              </label>
              <input
                id="t-qual"
                type="text"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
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
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              {editing ? 'Update Faculty' : 'Add Faculty'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          deleteTeacher(deleteTarget.id);
          toast.success(`Removed ${deleteTarget.name}`);
          setDeleteTarget(null);
        }}
        title="Remove Faculty Member?"
        message={`Are you sure you want to remove ${deleteTarget?.name} from the faculty list?`}
      />
    </div>
  );
}
