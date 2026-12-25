import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';
import { generateId } from '../../services/storage';
import DataTable from '../../components/common/DataTable';
import Modal from '../../components/common/Modal';

export default function AdminCoursesPage() {
  const { courses, subjects, departments, teachers, saveCourses } = useLms();
  const [tab, setTab] = useState('courses');
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    code: '',
    title: '',
    department: 'Computer Science',
    semester: 5,
    creditHours: 3,
    teacherId: teachers[0]?.id || '',
    description: '',
  });

  const handleAddCourse = (e) => {
    e.preventDefault();
    const teacher = teachers.find((t) => t.id === form.teacherId);
    const created = {
      id: generateId('crs'),
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      department: form.department,
      semester: Number(form.semester),
      creditHours: Number(form.creditHours),
      teacherId: teacher?.id || '',
      teacherName: teacher?.name || 'TBA',
      classId: 'cls-bscs-5',
      enrolledStudentIds: ['stu-1'],
      progress: 0,
      thumbnailColor: 'from-emerald-700 to-emerald-900',
      description: form.description.trim(),
      materials: [],
    };
    saveCourses([created, ...courses]);
    toast.success(`Course ${created.code} added.`);
    setModalOpen(false);
  };

  const courseColumns = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'title', label: 'Course Title', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'semester', label: 'Sem', sortable: true },
    { key: 'teacherName', label: 'Instructor', sortable: true },
    {
      key: 'actions',
      label: 'Action',
      render: (row) => (
        <button
          type="button"
          onClick={() => {
            saveCourses(courses.filter((c) => c.id !== row.id));
            toast.success(`Deleted ${row.code}`);
          }}
          aria-label={`Delete ${row.code}`}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      ),
    },
  ];

  const subjectColumns = [
    { key: 'code', label: 'Subject Code', sortable: true },
    { key: 'title', label: 'Subject Title', sortable: true },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'semester', label: 'Semester', sortable: true },
    { key: 'creditHours', label: 'Credit Hours', sortable: true },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Course & Subject Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure active courses, credit hours, and assigned instructors
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Add Course
        </button>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('courses')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'courses' ? 'bg-emerald-700 text-white' : 'border border-slate-200 bg-white text-slate-600'
          }`}
        >
          Active Courses ({courses.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('subjects')}
          className={`rounded-xl px-4 py-2 text-xs font-semibold ${
            tab === 'subjects' ? 'bg-emerald-700 text-white' : 'border border-slate-200 bg-white text-slate-600'
          }`}
        >
          Subject Catalog ({subjects.length})
        </button>
      </div>

      {tab === 'courses' ? (
        <DataTable
          title="Offered Courses"
          columns={courseColumns}
          data={courses}
          searchPlaceholder="Search course code or title..."
          searchKeys={['code', 'title', 'teacherName', 'department']}
          filterOptions={departments.map((d) => d.name)}
          filterKey="department"
        />
      ) : (
        <DataTable
          title="Curriculum Subjects"
          columns={subjectColumns}
          data={subjects}
          searchPlaceholder="Search subject..."
          searchKeys={['code', 'title', 'department']}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Course">
        <form onSubmit={handleAddCourse} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="crs-code" className="mb-1 block text-xs font-semibold text-slate-700">
                Course Code
              </label>
              <input
                id="crs-code"
                type="text"
                required
                autoFocus
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value })}
                placeholder="CS-401"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label htmlFor="crs-title" className="mb-1 block text-xs font-semibold text-slate-700">
                Course Title
              </label>
              <input
                id="crs-title"
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="crs-dept" className="mb-1 block text-xs font-semibold text-slate-700">
                Department
              </label>
              <select
                id="crs-dept"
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
              <label htmlFor="crs-sem" className="mb-1 block text-xs font-semibold text-slate-700">
                Semester
              </label>
              <input
                id="crs-sem"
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
              <label htmlFor="crs-cr" className="mb-1 block text-xs font-semibold text-slate-700">
                Credit Hrs
              </label>
              <input
                id="crs-cr"
                type="number"
                min={1}
                max={6}
                required
                value={form.creditHours}
                onChange={(e) => setForm({ ...form, creditHours: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="crs-tch" className="mb-1 block text-xs font-semibold text-slate-700">
              Assigned Instructor
            </label>
            <select
              id="crs-tch"
              value={form.teacherId}
              onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            >
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.department})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="crs-desc" className="mb-1 block text-xs font-semibold text-slate-700">
              Description
            </label>
            <textarea
              id="crs-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm">
              Cancel
            </button>
            <button type="submit" className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white">
              Create Course
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
