import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';

export default function TeacherStudentsPage() {
  const { user } = useAuth();
  const { courses, students } = useLms();

  const myCourses = courses.filter((c) => c.teacherId === user?.id || c.teacherName === user?.name);
  const myStudents = students.filter((s) =>
    myCourses.some((c) => c.enrolledStudentIds?.includes(s.id))
  );

  const columns = [
    { key: 'registrationId', label: 'Reg. ID', sortable: true },
    { key: 'name', label: 'Student Name', sortable: true },
    { key: 'email', label: 'Email' },
    { key: 'department', label: 'Department', sortable: true },
    { key: 'semester', label: 'Semester', sortable: true },
    { key: 'cgpa', label: 'CGPA', sortable: true },
    {
      key: 'status',
      label: 'Status',
      render: (row) => <StatusBadge status={row.status || 'Active'} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Enrolled Students</h1>
        <p className="mt-1 text-sm text-slate-500">
          Directory of students enrolled in your assigned courses
        </p>
      </div>

      <DataTable
        title="Student Roster"
        columns={columns}
        data={myStudents}
        searchPlaceholder="Search student name or ID..."
        searchKeys={['name', 'registrationId', 'email']}
      />
    </div>
  );
}
