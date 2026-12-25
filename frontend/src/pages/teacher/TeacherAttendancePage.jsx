import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';

const STATUSES = ['Present', 'Absent', 'Late'];

export default function TeacherAttendancePage() {
  const { user } = useAuth();
  const { courses, classes, students, attendance, saveAttendanceSession } = useLms();

  const myCourses = courses.filter((c) => c.teacherId === user?.id || c.teacherName === user?.name);
  const [courseId, setCourseId] = useState(myCourses[0]?.id || courses[0]?.id || '');
  const [classId, setClassId] = useState(classes[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [records, setRecords] = useState({});

  const selectedCourse = courses.find((c) => c.id === courseId);
  const enrolledStudents = students.filter((s) =>
    selectedCourse?.enrolledStudentIds?.includes(s.id)
  );

  useEffect(() => {
    const existing = attendance.find(
      (a) => a.courseId === courseId && a.date === date
    );
    if (existing) {
      setRecords(existing.records);
    } else {
      const defaults = {};
      enrolledStudents.forEach((s) => {
        defaults[s.id] = 'Present';
      });
      setRecords(defaults);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, date]);

  const setAllStatus = (status) => {
    const next = {};
    enrolledStudents.forEach((s) => {
      next[s.id] = status;
    });
    setRecords(next);
  };

  const handleSave = () => {
    if (!selectedCourse) return;
    saveAttendanceSession({
      date,
      courseId: selectedCourse.id,
      courseCode: selectedCourse.code,
      courseTitle: selectedCourse.title,
      classId,
      records,
    });
    toast.success(`Attendance saved for ${selectedCourse.code} (${date}).`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Attendance Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Select course, class, and date to mark Present, Absent, or Late
          </p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white shadow-xs hover:bg-emerald-800"
        >
          <Save className="h-4 w-4" /> Save Attendance
        </button>
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-3">
        <div>
          <label htmlFor="att-course" className="mb-1 block text-xs font-semibold text-slate-700">
            Course
          </label>
          <select
            id="att-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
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
          <label htmlFor="att-class" className="mb-1 block text-xs font-semibold text-slate-700">
            Class / Section
          </label>
          <select
            id="att-class"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="att-date" className="mb-1 block text-xs font-semibold text-slate-700">
            Session Date
          </label>
          <input
            id="att-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-emerald-600 focus:outline-none"
          />
        </div>
      </div>

      {/* Student Roster */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3">
          <p className="text-xs font-bold text-slate-700">
            Enrolled Students ({enrolledStudents.length})
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAllStatus('Present')}
              className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
            >
              Mark All Present
            </button>
            <button
              type="button"
              onClick={() => setAllStatus('Absent')}
              className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Mark All Absent
            </button>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {enrolledStudents.map((stu) => {
            const currentStatus = records[stu.id] || 'Present';
            return (
              <div
                key={stu.id}
                className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">{stu.name}</p>
                  <p className="text-xs text-slate-500">{stu.registrationId}</p>
                </div>

                <div className="flex items-center gap-2">
                  {STATUSES.map((st) => {
                    const active = currentStatus === st;
                    const activeClasses =
                      st === 'Present'
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : st === 'Late'
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-red-600 text-white border-red-600';

                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setRecords((prev) => ({ ...prev, [stu.id]: st }))}
                        className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                          active
                            ? activeClasses
                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
