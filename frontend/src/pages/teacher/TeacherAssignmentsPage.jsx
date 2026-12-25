import { useState } from 'react';
import { Award, Calendar, Plus, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';

export default function TeacherAssignmentsPage() {
  const { user } = useAuth();
  const { courses, assignments, createAssignment, gradeSubmission } = useLms();

  const myCourses = courses.filter((c) => c.teacherId === user?.id || c.teacherName === user?.name);
  const myCourseIds = myCourses.map((c) => c.id);
  const myAssignments = assignments.filter((a) => myCourseIds.includes(a.courseId));

  const [createOpen, setCreateOpen] = useState(false);
  const [gradingTarget, setGradingTarget] = useState(null); // { assignment, submission }
  const [marks, setMarks] = useState('');
  const [feedback, setFeedback] = useState('');

  const [form, setForm] = useState({
    courseId: myCourses[0]?.id || '',
    title: '',
    description: '',
    dueDate: '2026-12-10',
    maxMarks: 20,
  });

  const handleCreate = (e) => {
    e.preventDefault();
    const course = courses.find((c) => c.id === form.courseId);
    if (!course) return;
    createAssignment({
      courseId: course.id,
      courseCode: course.code,
      courseTitle: course.title,
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate,
      maxMarks: Number(form.maxMarks),
      createdBy: user.name,
    });
    toast.success('Assignment created and assigned to students!');
    setForm({ ...form, title: '', description: '' });
    setCreateOpen(false);
  };

  const handleGrade = (e) => {
    e.preventDefault();
    if (!gradingTarget) return;
    gradeSubmission(
      gradingTarget.assignment.id,
      gradingTarget.submission.id,
      marks,
      feedback.trim()
    );
    toast.success(`Graded ${gradingTarget.submission.studentName}'s submission.`);
    setGradingTarget(null);
    setMarks('');
    setFeedback('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">
            Assignments & Submissions
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create coursework tasks, review student uploads, and assign marks
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Create Assignment
        </button>
      </div>

      <div className="space-y-5">
        {myAssignments.map((asg) => (
          <section key={asg.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                  {asg.courseCode}
                </span>
                <h2 className="font-heading mt-2 text-base font-bold text-slate-900">
                  {asg.title}
                </h2>
                <p className="mt-1 text-xs text-slate-600">{asg.description}</p>
              </div>
              <div className="shrink-0 text-xs text-slate-500 sm:text-right">
                <p className="inline-flex items-center gap-1 font-semibold text-slate-700">
                  <Calendar className="h-3.5 w-3.5 text-emerald-700" /> Due: {asg.dueDate}
                </p>
                <p className="mt-1">Max Marks: {asg.maxMarks}</p>
                <p className="mt-1 inline-flex items-center gap-1 text-emerald-700 font-semibold">
                  <Users className="h-3.5 w-3.5" /> {asg.submissions?.length || 0} Submissions
                </p>
              </div>
            </div>

            {/* Submissions List */}
            <div className="mt-4 space-y-2.5">
              {(asg.submissions || []).length === 0 ? (
                <p className="text-xs text-slate-400">No student submissions yet.</p>
              ) : (
                asg.submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-bold text-slate-900">{sub.studentName}</p>
                        <span className="text-[11px] text-slate-500">({sub.registrationId})</span>
                        <StatusBadge status={sub.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-600">
                        File: <span className="font-medium">{sub.fileName}</span> • {sub.submittedAt}
                      </p>
                      {sub.status === 'Graded' && (
                        <p className="mt-1 text-xs font-semibold text-emerald-800">
                          Marks: {sub.marks}/{asg.maxMarks} — {sub.feedback}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setGradingTarget({ assignment: asg, submission: sub });
                        setMarks(sub.marks ?? '');
                        setFeedback(sub.feedback ?? '');
                      }}
                      className="inline-flex items-center gap-1.5 self-start rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 sm:self-center"
                    >
                      <Award className="h-3.5 w-3.5" />
                      {sub.status === 'Graded' ? 'Update Grade' : 'Grade Submission'}
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        ))}
      </div>

      {/* Create Assignment Modal */}
      <Modal isOpen={createOpen} onClose={() => setCreateOpen(false)} title="Create New Assignment">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label htmlFor="t-asg-course" className="mb-1 block text-xs font-semibold text-slate-700">
              Course
            </label>
            <select
              id="t-asg-course"
              value={form.courseId}
              onChange={(e) => setForm({ ...form, courseId: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            >
              {myCourses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="t-asg-title" className="mb-1 block text-xs font-semibold text-slate-700">
              Assignment Title
            </label>
            <input
              id="t-asg-title"
              type="text"
              required
              autoFocus
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Lab Task 4: Graph Shortest Path"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="t-asg-due" className="mb-1 block text-xs font-semibold text-slate-700">
                Due Date
              </label>
              <input
                id="t-asg-due"
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="t-asg-marks" className="mb-1 block text-xs font-semibold text-slate-700">
                Max Marks
              </label>
              <input
                id="t-asg-marks"
                type="number"
                min={1}
                max={100}
                required
                value={form.maxMarks}
                onChange={(e) => setForm({ ...form, maxMarks: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label htmlFor="t-asg-desc" className="mb-1 block text-xs font-semibold text-slate-700">
              Instructions & Description
            </label>
            <textarea
              id="t-asg-desc"
              rows={3}
              required
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Create Assignment
            </button>
          </div>
        </form>
      </Modal>

      {/* Grade Submission Modal */}
      <Modal
        isOpen={Boolean(gradingTarget)}
        onClose={() => setGradingTarget(null)}
        title={`Grade: ${gradingTarget?.submission?.studentName || ''}`}
      >
        <form onSubmit={handleGrade} className="space-y-4">
          <p className="text-xs text-slate-600">
            Submitted File: <span className="font-semibold">{gradingTarget?.submission?.fileName}</span>
          </p>
          <div>
            <label htmlFor="grade-marks" className="mb-1 block text-xs font-semibold text-slate-700">
              Marks (out of {gradingTarget?.assignment?.maxMarks})
            </label>
            <input
              id="grade-marks"
              type="number"
              min={0}
              max={gradingTarget?.assignment?.maxMarks || 100}
              required
              autoFocus
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="grade-fb" className="mb-1 block text-xs font-semibold text-slate-700">
              Instructor Feedback
            </label>
            <textarea
              id="grade-fb"
              rows={3}
              required
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Write constructive feedback..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGradingTarget(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              Save Grade
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
