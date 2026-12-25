import { useState } from 'react';
import { FileCheck, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import { generateId } from '../../services/storage';
import Modal from '../../components/common/Modal';

export default function TeacherQuizzesPage() {
  const { user } = useAuth();
  const { courses, quizzes, saveQuizzes } = useLms();

  const myCourses = courses.filter((c) => c.teacherId === user?.id || c.teacherName === user?.name);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    courseId: myCourses[0]?.id || '',
    title: '',
    durationMinutes: 10,
    dueDate: '2026-12-08',
  });

  const [questions, setQuestions] = useState([
    {
      question: '',
      options: ['', '', '', ''],
      correctIndex: 0,
    },
  ]);

  const addQuestionSlot = () => {
    setQuestions((prev) => [
      ...prev,
      { question: '', options: ['', '', '', ''], correctIndex: 0 },
    ]);
  };

  const updateQuestion = (idx, field, val) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, [field]: val } : q))
    );
  };

  const updateOption = (qIdx, oIdx, val) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options];
        nextOpts[oIdx] = val;
        return { ...q, options: nextOpts };
      })
    );
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const course = courses.find((c) => c.id === form.courseId);
    if (!course) return;

    const newQuiz = {
      id: generateId('quiz'),
      courseId: course.id,
      courseCode: course.code,
      courseTitle: course.title,
      title: form.title.trim(),
      durationMinutes: Number(form.durationMinutes),
      totalMarks: questions.length * 2,
      dueDate: form.dueDate,
      instructions: [
        'Each multiple-choice question carries 2 marks.',
        'Submit before the countdown timer expires.',
      ],
      questions: questions.map((q) => ({
        id: generateId('q'),
        question: q.question.trim(),
        options: q.options.map((o) => o.trim()),
        correctIndex: Number(q.correctIndex),
      })),
    };

    saveQuizzes([newQuiz, ...quizzes]);
    toast.success('Online quiz created and published to students!');
    setModalOpen(false);
    setForm({ ...form, title: '' });
    setQuestions([{ question: '', options: ['', '', '', ''], correctIndex: 0 }]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Online Quizzes</h1>
          <p className="mt-1 text-sm text-slate-500">
            Create MCQ examinations with automated grading for your courses
          </p>
        </div>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" /> Create Quiz
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {quizzes.map((quiz) => (
          <article key={quiz.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                {quiz.courseCode}
              </span>
              <span className="text-xs text-slate-500">Due: {quiz.dueDate}</span>
            </div>
            <h2 className="font-heading mt-3 text-base font-bold text-slate-900">{quiz.title}</h2>
            <p className="mt-1 text-xs text-slate-500">{quiz.courseTitle}</p>
            <div className="mt-4 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1">
                <FileCheck className="h-4 w-4 text-emerald-700" />
                {quiz.questions.length} Questions
              </span>
              <span>{quiz.durationMinutes} Mins</span>
              <span>{quiz.totalMarks} Marks</span>
            </div>
          </article>
        ))}
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Online MCQ Quiz"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="qz-course" className="mb-1 block text-xs font-semibold text-slate-700">
                Course
              </label>
              <select
                id="qz-course"
                value={form.courseId}
                onChange={(e) => setForm({ ...form, courseId: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              >
                {myCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="qz-title" className="mb-1 block text-xs font-semibold text-slate-700">
                Quiz Title
              </label>
              <input
                id="qz-title"
                type="text"
                required
                autoFocus
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Quiz 3: Dynamic Programming"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="qz-dur" className="mb-1 block text-xs font-semibold text-slate-700">
                Duration (Minutes)
              </label>
              <input
                id="qz-dur"
                type="number"
                min={2}
                max={120}
                required
                value={form.durationMinutes}
                onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="qz-due" className="mb-1 block text-xs font-semibold text-slate-700">
                Due Date
              </label>
              <input
                id="qz-due"
                type="date"
                required
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
                Questions ({questions.length})
              </h3>
              <button
                type="button"
                onClick={addQuestionSlot}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
              >
                <Plus className="h-3.5 w-3.5" /> Add Question
              </button>
            </div>

            {questions.map((q, qIdx) => (
              <div key={qIdx} className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Question {qIdx + 1}</span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQuestions((prev) => prev.filter((_, i) => i !== qIdx))}
                      className="text-xs text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  value={q.question}
                  onChange={(e) => updateQuestion(qIdx, 'question', e.target.value)}
                  placeholder="Enter MCQ question..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-emerald-600 focus:outline-none"
                />
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => (
                    <input
                      key={oIdx}
                      type="text"
                      required
                      value={opt}
                      onChange={(e) => updateOption(qIdx, oIdx, e.target.value)}
                      placeholder={`Option ${oIdx + 1}`}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs focus:border-emerald-600 focus:outline-none"
                    />
                  ))}
                </div>
                <div>
                  <label className="mr-2 text-xs font-semibold text-slate-600">Correct Option:</label>
                  <select
                    value={q.correctIndex}
                    onChange={(e) => updateQuestion(qIdx, 'correctIndex', Number(e.target.value))}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs"
                  >
                    <option value={0}>Option 1</option>
                    <option value={1}>Option 2</option>
                    <option value={2}>Option 3</option>
                    <option value={3}>Option 4</option>
                  </select>
                </div>
              </div>
            ))}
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
              Publish Quiz
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
