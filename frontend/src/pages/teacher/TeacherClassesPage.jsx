import { Layers, MapPin, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import EmptyState from '../../components/common/EmptyState';

export default function TeacherClassesPage() {
  const { user } = useAuth();
  const { classes, courses } = useLms();

  const myCourses = courses.filter((c) => c.teacherId === user?.id || c.teacherName === user?.name);
  const myClassIds = [...new Set(myCourses.map((c) => c.classId).filter(Boolean))];

  const myClasses = classes.filter(
    (cls) =>
      myClassIds.includes(cls.id) ||
      myCourses.some((c) => c.department === cls.department && c.semester === cls.semester)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">My Classes</h1>
        <p className="mt-1 text-sm text-slate-500">
          Assigned academic sections and degree cohorts for Fall 2026
        </p>
      </div>

      {myClasses.length === 0 ? (
        <EmptyState
          title="No classes assigned yet"
          description="Once an administrator assigns a class cohort to your courses, it will appear here."
          action={
            <Link
              to="/teacher/courses"
              className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              View My Courses
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {myClasses.map((cls) => (
            <div key={cls.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <Layers className="h-5 w-5" />
                </div>
                <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                  Semester {cls.semester}
                </span>
              </div>
              <h2 className="font-heading mt-4 text-lg font-bold text-slate-900">{cls.name}</h2>
              <p className="text-xs text-slate-500">{cls.department} • Section {cls.section}</p>

              <div className="mt-4 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <p className="flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-emerald-700" /> {cls.studentCount}{' '}
                  {cls.studentCount === 1 ? 'Enrolled Student' : 'Enrolled Students'}
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 text-emerald-700" /> Primary Room: {cls.room}
                </p>
              </div>

              <div className="mt-4 flex gap-2">
                <Link
                  to="/teacher/attendance"
                  className="flex-1 rounded-xl bg-emerald-700 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  Attendance
                </Link>
                <Link
                  to="/teacher/students"
                  className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Student List
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
