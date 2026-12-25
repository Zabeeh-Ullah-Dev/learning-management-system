import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  ClipboardList,
  Download,
  FileCheck,
  FileText,
  Megaphone,
  PlayCircle,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import { computeCourseProgress } from '../../utils/helpers';
import Modal from '../../components/common/Modal';
import StatusBadge from '../../components/common/StatusBadge';
import EmptyState from '../../components/common/EmptyState';

export default function StudentCourseDetailPage() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const { courses, assignments, quizzes, quizAttempts, announcements } = useLms();
  const [activeTab, setActiveTab] = useState('materials');
  const [previewMaterial, setPreviewMaterial] = useState(null);

  const course = courses.find((c) => c.id === courseId);
  if (!course) {
    return (
      <EmptyState
        title="Course not found"
        description="The requested course could not be found."
        action={
          <Link
            to="/student/courses"
            className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
          >
            Back to My Courses
          </Link>
        }
      />
    );
  }

  const courseAssignments = assignments.filter((a) => a.courseId === course.id);
  const courseQuizzes = quizzes.filter((q) => q.courseId === course.id);
  const courseAnnouncements = announcements.filter(
    (a) => a.department === course.department || a.department === 'All Departments'
  );

  const tabs = [
    { id: 'materials', label: 'Course Materials', count: course.materials?.length || 0 },
    { id: 'assignments', label: 'Assignments', count: courseAssignments.length },
    { id: 'quizzes', label: 'Online Quizzes', count: courseQuizzes.length },
    { id: 'announcements', label: 'Announcements', count: courseAnnouncements.length },
  ];

  return (
    <div className="space-y-6">
      <Link
        to="/student/courses"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> Back to My Courses
      </Link>

      {/* Course Hero */}
      <div className={`rounded-2xl bg-gradient-to-r ${course.thumbnailColor || 'from-emerald-800 to-emerald-900'} p-6 text-white shadow-sm`}>
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-emerald-100">
          <span className="rounded-md bg-white/20 px-2.5 py-1 font-mono text-white">
            {course.code}
          </span>
          <span>• {course.department}</span>
          <span>• Semester {course.semester}</span>
          <span>• {course.creditHours} Credit Hours</span>
        </div>
        <h1 className="font-heading mt-3 text-2xl font-bold sm:text-3xl">{course.title}</h1>
        <p className="mt-2 max-w-3xl text-sm text-emerald-100">{course.description}</p>
        <div className="mt-4 flex flex-wrap items-center gap-6 text-xs">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-4 w-4 text-emerald-200" /> Instructor: {course.teacherName}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <BookOpen className="h-4 w-4 text-emerald-200" /> Completion:{' '}
            {computeCourseProgress(course.id, user?.id, assignments, quizzes, quizAttempts)}%
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === tab.id
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-600 hover:bg-emerald-50'
            }`}
          >
            {tab.label}
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] ${
                activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'materials' && (
        <div className="space-y-3">
          {(course.materials || []).length === 0 ? (
            <EmptyState title="No materials uploaded yet" description="Check back later for lecture notes and PDFs." />
          ) : (
            course.materials.map((mat) => (
              <div
                key={mat.id}
                className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    {mat.type === 'Video' ? (
                      <PlayCircle className="h-5 w-5" />
                    ) : (
                      <FileText className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{mat.title}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">{mat.description}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {mat.type} • {mat.size || mat.duration} • Uploaded {mat.uploadedAt}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewMaterial(mat)}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.success(`Downloading "${mat.title}"...`)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'assignments' && (
        <div className="space-y-3">
          {courseAssignments.length === 0 ? (
            <EmptyState title="No assignments" description="No assignments have been posted for this course." />
          ) : (
            courseAssignments.map((asg) => (
              <div key={asg.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <ClipboardList className="mt-0.5 h-5 w-5 text-emerald-700" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{asg.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Due: {asg.dueDate} • Max Marks: {asg.maxMarks}
                    </p>
                  </div>
                </div>
                <Link
                  to="/student/assignments"
                  className="inline-flex items-center justify-center rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Open Assignments
                </Link>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'quizzes' && (
        <div className="space-y-3">
          {courseQuizzes.length === 0 ? (
            <EmptyState title="No quizzes available" description="No online quizzes are scheduled for this course." />
          ) : (
            courseQuizzes.map((quiz) => (
              <div key={quiz.id} className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <FileCheck className="mt-0.5 h-5 w-5 text-emerald-700" />
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">{quiz.title}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {quiz.questions.length} Questions • {quiz.durationMinutes} Minutes • {quiz.totalMarks} Marks
                    </p>
                  </div>
                </div>
                <Link
                  to="/student/quizzes"
                  className="inline-flex items-center justify-center rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Go to Quiz Portal
                </Link>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'announcements' && (
        <div className="space-y-3">
          {courseAnnouncements.map((ann) => (
            <div key={ann.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800">
                  <Megaphone className="h-4 w-4" /> {ann.title}
                </span>
                <StatusBadge status={ann.category} />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">{ann.content}</p>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(previewMaterial)}
        onClose={() => setPreviewMaterial(null)}
        title={previewMaterial?.title || 'Resource Preview'}
      >
        {previewMaterial && (
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
              {previewMaterial.type === 'Video' ? (
                <div className="space-y-2">
                  <PlayCircle className="mx-auto h-12 w-12 text-emerald-700" />
                  <p className="text-sm font-semibold text-slate-800">
                    Recorded Lecture Video ({previewMaterial.duration})
                  </p>
                  <p className="text-xs text-slate-500">
                    Classroom video stream placeholder for {course.code}.
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <FileText className="mx-auto h-12 w-12 text-emerald-700" />
                  <p className="text-sm font-semibold text-slate-800">
                    {previewMaterial.type} Document ({previewMaterial.size})
                  </p>
                  <p className="text-xs text-slate-500">{previewMaterial.description}</p>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewMaterial(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  toast.success(`Downloaded ${previewMaterial.title}`);
                  setPreviewMaterial(null);
                }}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white"
              >
                Download File
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
