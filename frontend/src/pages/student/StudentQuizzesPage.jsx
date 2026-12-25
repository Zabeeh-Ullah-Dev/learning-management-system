import { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Play,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import { formatTimer } from '../../utils/helpers';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';

export default function StudentQuizzesPage() {
  const { user } = useAuth();
  const { quizzes, quizAttempts, saveQuizAttempt } = useLms();

  const [phase, setPhase] = useState('list'); // 'list' | 'instructions' | 'active' | 'result'
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [markedReview, setMarkedReview] = useState({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false);
  const [lastResult, setLastResult] = useState(null);

  const submitExam = (auto = false) => {
    if (!activeQuiz) return;
    const perQuestionMarks = activeQuiz.totalMarks / activeQuiz.questions.length;
    let correctCount = 0;
    activeQuiz.questions.forEach((q) => {
      if (answers[q.id] === q.correctIndex) {
        correctCount += 1;
      }
    });
    const score = Math.round(correctCount * perQuestionMarks);
    const percentage = Math.round((score / activeQuiz.totalMarks) * 100);

    const attempt = {
      quizId: activeQuiz.id,
      studentId: user.id,
      score,
      totalMarks: activeQuiz.totalMarks,
      correctCount,
      totalQuestions: activeQuiz.questions.length,
      percentage,
    };

    saveQuizAttempt(attempt);
    setLastResult({ ...attempt, quiz: activeQuiz, answers: { ...answers } });
    setPhase('result');
    setConfirmSubmitOpen(false);
    toast.success(
      auto
        ? 'Time expired! Your examination has been submitted automatically.'
        : `Examination submitted! You scored ${score}/${activeQuiz.totalMarks}.`
    );
  };

  useEffect(() => {
    if (phase !== 'active') return undefined;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          submitExam(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, activeQuiz]);

  const startInstructions = (quiz) => {
    setActiveQuiz(quiz);
    setPhase('instructions');
  };

  const beginQuiz = () => {
    setAnswers({});
    setMarkedReview({});
    setCurrentIndex(0);
    setSecondsLeft(activeQuiz.durationMinutes * 60);
    setPhase('active');
  };

  if (phase === 'instructions' && activeQuiz) {
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-800">
          {activeQuiz.courseCode} • Online Examination
        </span>
        <h1 className="font-heading mt-3 text-2xl font-bold text-slate-900">
          {activeQuiz.title}
        </h1>

        <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs">
          <div>
            <p className="text-slate-500">Questions</p>
            <p className="mt-1 font-heading text-lg font-bold text-slate-900">
              {activeQuiz.questions.length}
            </p>
          </div>
          <div>
            <p className="text-slate-500">Duration</p>
            <p className="mt-1 font-heading text-lg font-bold text-slate-900">
              {activeQuiz.durationMinutes} Mins
            </p>
          </div>
          <div>
            <p className="text-slate-500">Total Marks</p>
            <p className="mt-1 font-heading text-lg font-bold text-slate-900">
              {activeQuiz.totalMarks}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-sm font-bold text-slate-900">Examination Instructions</h2>
          <ul className="mt-2.5 list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-600">
            {activeQuiz.instructions.map((inst, i) => (
              <li key={i}>{inst}</li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={() => setPhase('list')}
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Back to Quizzes
          </button>
          <button
            type="button"
            onClick={beginQuiz}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800"
          >
            <Play className="h-4 w-4" /> Start Examination
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'active' && activeQuiz) {
    const q = activeQuiz.questions[currentIndex];
    const isMarked = Boolean(markedReview[q.id]);

    return (
      <div className="space-y-6">
        {/* Top Timer Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
          <div>
            <p className="text-xs font-semibold text-emerald-700">{activeQuiz.courseCode}</p>
            <h1 className="font-heading text-base font-bold text-slate-900">{activeQuiz.title}</h1>
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-sm font-bold ${
              secondsLeft <= 60 ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-800'
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatTimer(secondsLeft)}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
          {/* Question Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs lg:col-span-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <span className="text-xs font-bold text-slate-500">
                Question {currentIndex + 1} of {activeQuiz.questions.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setMarkedReview((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
                }
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isMarked
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {isMarked ? 'Marked for Review' : 'Mark for Review'}
              </button>
            </div>

            <h2 className="mt-5 text-base font-semibold leading-relaxed text-slate-900">
              {q.question}
            </h2>

            <div className="mt-5 space-y-3">
              {q.options.map((opt, idx) => {
                const selected = answers[q.id] === idx;
                return (
                  <label
                    key={idx}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition ${
                      selected
                        ? 'border-emerald-600 bg-emerald-50/70 font-medium text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      checked={selected}
                      onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                      className="h-4 w-4 text-emerald-700 focus:ring-emerald-600"
                    />
                    <span>{opt}</span>
                  </label>
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" /> Previous
              </button>

              {currentIndex < activeQuiz.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Next <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmSubmitOpen(true)}
                  className="rounded-xl bg-emerald-700 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Submit Examination
                </button>
              )}
            </div>
          </div>

          {/* Question Navigator */}
          <aside className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h3 className="font-heading text-sm font-bold text-slate-900">Question Palette</h3>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {activeQuiz.questions.map((item, idx) => {
                const answered = answers[item.id] !== undefined;
                const flagged = Boolean(markedReview[item.id]);
                const active = idx === currentIndex;

                let style = 'border-slate-200 bg-slate-50 text-slate-600';
                if (flagged) style = 'border-amber-400 bg-amber-100 text-amber-900';
                else if (answered) style = 'border-emerald-600 bg-emerald-600 text-white';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`flex h-9 w-full items-center justify-center rounded-lg border text-xs font-bold transition ${style} ${
                      active ? 'ring-2 ring-emerald-700 ring-offset-1' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-1.5 border-t border-slate-100 pt-4 text-[11px] text-slate-600">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-emerald-600" /> Answered
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-amber-200 border border-amber-400" /> Marked for Review
              </div>
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 rounded bg-slate-100 border border-slate-300" /> Unanswered
              </div>
            </div>

            <button
              type="button"
              onClick={() => setConfirmSubmitOpen(true)}
              className="mt-6 w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Finish & Submit
            </button>
          </aside>
        </div>

        <ConfirmDialog
          isOpen={confirmSubmitOpen}
          onClose={() => setConfirmSubmitOpen(false)}
          onConfirm={() => submitExam(false)}
          title="Submit Online Examination?"
          message={`You have answered ${Object.keys(answers).length} of ${activeQuiz.questions.length} questions. Are you sure you want to submit?`}
          confirmLabel="Submit Now"
          cancelLabel="Keep Reviewing"
        />
      </div>
    );
  }

  if (phase === 'result' && lastResult) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-xs sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
            <Award className="h-8 w-8" />
          </div>
          <h1 className="font-heading mt-4 text-2xl font-bold text-slate-900">
            Examination Result
          </h1>
          <p className="mt-1 text-sm text-slate-500">{lastResult.quiz.title}</p>

          <div className="mt-6 grid grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div>
              <p className="text-xs text-slate-500">Score Obtained</p>
              <p className="font-heading mt-1 text-2xl font-bold text-emerald-700">
                {lastResult.score} / {lastResult.totalMarks}
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Percentage</p>
              <p className="font-heading mt-1 text-2xl font-bold text-slate-900">
                {lastResult.percentage}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Correct Answers</p>
              <p className="font-heading mt-1 text-2xl font-bold text-slate-900">
                {lastResult.correctCount} / {lastResult.totalQuestions}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhase('list')}
            className="mt-6 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            Back to Quizzes List
          </button>
        </div>

        <div className="space-y-3">
          {lastResult.quiz.questions.map((q, idx) => {
            const chosen = lastResult.answers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-4 text-xs">
                <p className="font-semibold text-slate-900">
                  {idx + 1}. {q.question}
                </p>
                <p className={`mt-2 font-medium ${isCorrect ? 'text-emerald-700' : 'text-red-600'}`}>
                  Your answer: {chosen !== undefined ? q.options[chosen] : 'Not answered'}
                </p>
                {!isCorrect && (
                  <p className="mt-1 font-medium text-emerald-700">
                    Correct answer: {q.options[q.correctIndex]}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Online Quizzes & Exams</h1>
        <p className="mt-1 text-sm text-slate-500">
          Attempt scheduled MCQ quizzes and view your automated evaluation scores
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {quizzes.map((quiz) => {
          const pastAttempt = quizAttempts.find(
            (a) => a.quizId === quiz.id && a.studentId === user?.id
          );

          return (
            <article
              key={quiz.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-800">
                    {quiz.courseCode}
                  </span>
                  <StatusBadge status={pastAttempt ? 'Completed' : 'Pending'} />
                </div>
                <h2 className="font-heading mt-3 text-base font-bold text-slate-900">
                  {quiz.title}
                </h2>
                <p className="mt-1 text-xs text-slate-500">{quiz.courseTitle}</p>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                  <span>{quiz.questions.length} MCQs</span>
                  <span>• {quiz.durationMinutes} Minutes</span>
                  <span>• {quiz.totalMarks} Marks</span>
                  <span>• Due {quiz.dueDate}</span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                {pastAttempt ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Last Score: {pastAttempt.score}/{pastAttempt.totalMarks} ({pastAttempt.percentage}%)
                  </span>
                ) : (
                  <span className="text-xs text-slate-500">Not attempted yet</span>
                )}
                <button
                  type="button"
                  onClick={() => startInstructions(quiz)}
                  className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  {pastAttempt ? 'Retake Quiz' : 'Start Quiz'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
