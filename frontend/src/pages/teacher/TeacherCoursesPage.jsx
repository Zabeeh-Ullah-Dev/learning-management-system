import { Link } from 'react-router-dom';
import { BookOpen, FileText, Upload, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';

export default function TeacherCoursesPage() {
  const { user } = useAuth();
  const { courses } = useLms();

  const myCourses = courses.filter((c) => c.teacherId === user?.id || c.teacherName === user?.name);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">My Assigned Courses</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage course materials, assignments, and assessments
          </p>
        </div>
        <Link
          to="/teacher/materials"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Upload className="h-4 w-4" /> Upload Material
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {myCourses.map((course) => (
          <article key={course.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-800">
                {course.code}
              </span>
              <span className="text-xs font-medium text-slate-500">
                Semester {course.semester} • {course.creditHours} Cr. Hrs
              </span>
            </div>
            <h2 className="font-heading mt-3 text-lg font-bold text-slate-900">{course.title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{course.description}</p>

            <div className="mt-4 flex flex-wrap gap-4 border-t border-slate-100 pt-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-emerald-700" />
                {course.enrolledStudentIds?.length || 0}{' '}
                {(course.enrolledStudentIds?.length || 0) === 1 ? 'Student' : 'Students'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileText className="h-4 w-4 text-emerald-700" />
                {course.materials?.length || 0}{' '}
                {(course.materials?.length || 0) === 1 ? 'Material' : 'Materials'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="h-4 w-4 text-emerald-700" />
                Semester {course.semester}
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
