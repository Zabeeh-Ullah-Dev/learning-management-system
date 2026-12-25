import { useState } from 'react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';

export default function AdminEnrollmentsPage() {
  const { courses, students, saveCourses } = useLms();
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || '');

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);
  const enrolledIds = selectedCourse?.enrolledStudentIds || [];

  const toggleEnrollment = (studentId) => {
    const nextCourses = courses.map((c) => {
      if (c.id !== selectedCourseId) return c;
      const exists = (c.enrolledStudentIds || []).includes(studentId);
      const updatedIds = exists
        ? c.enrolledStudentIds.filter((id) => id !== studentId)
        : [...(c.enrolledStudentIds || []), studentId];
      return { ...c, enrolledStudentIds: updatedIds };
    });
    saveCourses(nextCourses);
    toast.success('Course enrollment updated.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Enrollment Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Assign or remove students from Fall 2026 semester courses
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <label htmlFor="enr-course" className="mb-2 block text-xs font-semibold text-slate-700">
          Select Course
        </label>
        <select
          id="enr-course"
          value={selectedCourseId}
          onChange={(e) => setSelectedCourseId(e.target.value)}
          className="w-full max-w-md rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
        >
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} — {c.title} ({c.enrolledStudentIds?.length || 0} enrolled)
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-bold text-slate-700">
          Student Enrollment Roster — {selectedCourse?.code}
        </div>
        <div className="divide-y divide-slate-100">
          {students.map((stu) => {
            const isEnrolled = enrolledIds.includes(stu.id);
            return (
              <div
                key={stu.id}
                className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{stu.name}</p>
                  <p className="text-xs text-slate-500">
                    {stu.registrationId} • {stu.department} • Sem {stu.semester}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleEnrollment(stu.id)}
                  className={`inline-flex items-center gap-1.5 self-start rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:self-center ${
                    isEnrolled
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-red-50 hover:text-red-700 hover:border-red-200'
                      : 'bg-emerald-700 text-white hover:bg-emerald-800'
                  }`}
                >
                  {isEnrolled ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" /> Enrolled (Click to Remove)
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" /> Enroll Student
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
