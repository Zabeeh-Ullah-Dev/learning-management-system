import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FileText, Search, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import { computeCourseProgress } from '../../utils/helpers';
import EmptyState from '../../components/common/EmptyState';

export default function StudentCoursesPage() {
  const { user } = useAuth();
  const { courses, assignments, quizzes, quizAttempts } = useLms();
  const [query, setQuery] = useState('');

  const enrolled = useMemo(() => {
    const mine = courses.filter((c) => c.enrolledStudentIds?.includes(user?.id));
    if (!query.trim()) return mine;
    const q = query.trim().toLowerCase();
    return mine.filter(
      (c) =>
        c.title.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.teacherName.toLowerCase().includes(q)
    );
  }, [courses, user?.id, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">My Enrolled Courses</h1>
          <p className="mt-1 text-sm text-slate-500">
            {user?.program || 'BS Computer Science'} • Semester {user?.semester || 5}
          </p>
        </div>

        <div className="relative sm:w-72">
          <label htmlFor="student-courses-search" className="sr-only">
            Search enrolled courses
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="student-courses-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by course code or title..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      {enrolled.length === 0 ? (
        <EmptyState
          title="No courses found"
          description="No enrolled courses match your search query."
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {enrolled.map((course) => {
            const progress = computeCourseProgress(
              course.id,
              user?.id,
              assignments,
              quizzes,
              quizAttempts
            );
            return (
              <article
                key={course.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs transition hover:border-emerald-300 hover:shadow-md"
              >
                <div className={`bg-gradient-to-br ${course.thumbnailColor || 'from-emerald-700 to-emerald-900'} p-5 text-white`}>
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg bg-white/20 px-2.5 py-1 font-mono text-xs font-bold">
                      {course.code}
                    </span>
                    <span className="text-xs font-medium text-emerald-100">
                      Sem {course.semester} • {course.creditHours} Cr. Hrs
                    </span>
                  </div>
                  <h2 className="font-heading mt-4 text-lg font-bold leading-snug">
                    {course.title}
                  </h2>
                </div>

                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-600">
                      {course.description}
                    </p>
                    <div className="mt-4 flex items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-emerald-700" />
                        {course.teacherName}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-emerald-700" />
                        {course.materials?.length || 0}{' '}
                        {(course.materials?.length || 0) === 1 ? 'Resource' : 'Resources'}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="mb-1.5 flex justify-between text-xs font-semibold text-slate-700">
                      <span>Task Completion</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-600"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <Link
                      to={`/student/courses/${course.id}`}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
                    >
                      <BookOpen className="h-4 w-4" /> Open Course
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
