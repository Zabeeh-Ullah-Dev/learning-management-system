import { useState } from 'react';
import { Calendar, CheckCircle2, ClipboardList, FileUp, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';

export default function StudentAssignmentsPage() {
  const { user } = useAuth();
  const { assignments, courses, submitAssignment } = useLms();
  const [selectedAsg, setSelectedAsg] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [notes, setNotes] = useState('');
  const [filter, setFilter] = useState('All');
  const [submitting, setSubmitting] = useState(false);

  const enrolledCourseIds = courses
    .filter((c) => c.enrolledStudentIds?.includes(user?.id))
    .map((c) => c.id);

  const myAssignments = assignments.filter((a) => enrolledCourseIds.includes(a.courseId));

  const filtered = myAssignments.filter((asg) => {
    const sub = asg.submissions?.find((s) => s.studentId === user?.id);
    if (filter === 'Pending') return !sub;
    if (filter === 'Submitted') return sub && sub.status === 'Submitted';
    if (filter === 'Graded') return sub && sub.status === 'Graded';
    return true;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    if (!selectedFile) {
      toast.error('Please select a file to upload.');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be 10 MB or less.');
      return;
    }

    setSubmitting(true);
    try {
      await submitAssignment(selectedAsg.id, {
        studentId: user.id,
        studentName: user.name,
        registrationId: user.registrationId,
        fileName: selectedFile.name,
        notes: notes.trim(),
      });

      toast.success(`Assignment submitted: ${selectedFile.name}`);
      setSelectedAsg(null);
      setSelectedFile(null);
      setNotes('');
    } catch (err) {
      toast.error(err.message || 'Assignment submission failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Assignments</h1>
          <p className="mt-1 text-sm text-slate-500">
            View instructions, submit work before deadlines, and review teacher feedback
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Pending', 'Submitted', 'Graded'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                filter === tab
                  ? 'bg-emerald-700 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {filtered.map((asg) => {
          const submission = asg.submissions?.find((s) => s.studentId === user?.id);
          const status = submission ? submission.status : 'Pending';

          return (
            <article
              key={asg.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                      {asg.courseCode}
                    </span>
                    <StatusBadge status={status} />
                  </div>
                  <h2 className="font-heading mt-2 text-base font-bold text-slate-900">
                    {asg.title}
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{asg.description}</p>
                </div>

                <div className="shrink-0 text-left sm:text-right">
                  <p className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700">
                    <Calendar className="h-3.5 w-3.5 text-emerald-700" />
                    Due: {asg.dueDate}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">Max Marks: {asg.maxMarks}</p>
                </div>
              </div>

              {submission && (
                <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50/50 p-3.5 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-700" />
                      Submitted File: {submission.fileName}
                    </span>
                    <span className="text-slate-500">Submitted: {submission.submittedAt}</span>
                  </div>
                  {submission.status === 'Graded' && (
                    <div className="mt-2 border-t border-emerald-200/70 pt-2 text-slate-700">
                      <p className="font-bold text-emerald-800">
                        Marks Awarded: {submission.marks} / {asg.maxMarks}
                      </p>
                      {submission.feedback && (
                        <p className="mt-1 inline-flex items-start gap-1.5 text-slate-600">
                          <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                          <span>Feedback: {submission.feedback}</span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => setSelectedAsg(asg)}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800"
                >
                  <FileUp className="h-4 w-4" />
                  {submission ? 'Resubmit Assignment' : 'Submit Assignment'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <Modal
        isOpen={Boolean(selectedAsg)}
        onClose={() => {
          setSelectedAsg(null);
          setSelectedFile(null);
        }}
        title={selectedAsg ? `Submit: ${selectedAsg.title}` : 'Submit Assignment'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600">
            <p className="font-semibold text-slate-800">
              <ClipboardList className="mr-1.5 inline h-4 w-4 text-emerald-700" />
              Course: {selectedAsg?.courseCode} — {selectedAsg?.courseTitle}
            </p>
            <p className="mt-1">Deadline: {selectedAsg?.dueDate}</p>
          </div>

          <div>
            <label htmlFor="asg-file" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Select Assignment File (PDF, DOCX, ZIP)
            </label>
            <input
              id="asg-file"
              type="file"
              required
              accept=".pdf,.doc,.docx,.zip,.txt"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-300 bg-white p-2 text-xs text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-emerald-800 hover:file:bg-emerald-100"
            />
          </div>

          <div>
            <label htmlFor="asg-notes" className="mb-1.5 block text-xs font-semibold text-slate-700">
              Submission Comments (Optional)
            </label>
            <textarea
              id="asg-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add any notes for your instructor..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSelectedAsg(null)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Upload & Submit'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
