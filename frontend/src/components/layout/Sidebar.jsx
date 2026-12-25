import { NavLink } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  Building2,
  Calendar,
  CheckSquare,
  ClipboardList,
  FileCheck,
  FileText,
  GraduationCap,
  Layers,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Settings,
  ShieldCheck,
  Upload,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV_BY_ROLE = {
  student: [
    { label: 'Dashboard', to: '/student/dashboard', icon: LayoutDashboard },
    { label: 'My Courses', to: '/student/courses', icon: BookOpen },
    { label: 'Study Materials', to: '/student/materials', icon: FileText },
    { label: 'Assignments', to: '/student/assignments', icon: ClipboardList },
    { label: 'Online Quizzes', to: '/student/quizzes', icon: FileCheck },
    { label: 'Examination Results', to: '/student/results', icon: Award },
    { label: 'Attendance', to: '/student/attendance', icon: CheckSquare },
    { label: 'Class Timetable', to: '/student/timetable', icon: Calendar },
    { label: 'Announcements', to: '/student/announcements', icon: Megaphone },
    { label: 'Notifications', to: '/student/notifications', icon: ShieldCheck },
    { label: 'Profile & Settings', to: '/student/profile', icon: UserCircle },
  ],
  teacher: [
    { label: 'Teacher Dashboard', to: '/teacher/dashboard', icon: LayoutDashboard },
    { label: 'My Classes', to: '/teacher/classes', icon: Layers },
    { label: 'My Courses', to: '/teacher/courses', icon: BookOpen },
    { label: 'Student List', to: '/teacher/students', icon: Users },
    { label: 'Upload Materials', to: '/teacher/materials', icon: Upload },
    { label: 'Assignments', to: '/teacher/assignments', icon: ClipboardList },
    { label: 'Create Quizzes', to: '/teacher/quizzes', icon: FileCheck },
    { label: 'Manage Results', to: '/teacher/results', icon: Award },
    { label: 'Attendance', to: '/teacher/attendance', icon: CheckSquare },
    { label: 'Class Timetable', to: '/teacher/timetable', icon: Calendar },
    { label: 'Announcements', to: '/teacher/announcements', icon: Megaphone },
    { label: 'Profile & Settings', to: '/teacher/profile', icon: Settings },
  ],
  admin: [
    { label: 'Admin Dashboard', to: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Students', to: '/admin/students', icon: GraduationCap },
    { label: 'Teachers', to: '/admin/teachers', icon: Users },
    { label: 'Departments', to: '/admin/departments', icon: Building2 },
    { label: 'Classes', to: '/admin/classes', icon: Layers },
    { label: 'Courses & Subjects', to: '/admin/courses', icon: BookOpen },
    { label: 'Enrollments', to: '/admin/enrollments', icon: ClipboardList },
    { label: 'Attendance Overview', to: '/admin/attendance', icon: CheckSquare },
    { label: 'Exams & Results', to: '/admin/results', icon: Award },
    { label: 'Announcements', to: '/admin/announcements', icon: Megaphone },
    { label: 'Reports & Analytics', to: '/admin/reports', icon: BarChart3 },
    { label: 'System Settings', to: '/admin/settings', icon: Settings },
  ],
};

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const navItems = NAV_BY_ROLE[user?.role] || [];

  return (
    <>
      {/* Mobile backdrop */}
      {open && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Institutional Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="leading-tight">
              <p className="font-heading text-sm font-bold text-slate-900">GDC Badraga</p>
              <p className="text-[11px] font-medium text-emerald-700">Malakand LMS</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Role Badge */}
        <div className="shrink-0 border-b border-slate-100 bg-slate-50/70 px-4 py-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 capitalize">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
            {user?.role} Portal
          </span>
        </div>

        {/* Nav Links */}
        <nav aria-label="Primary Sidebar Navigation" className="min-h-0 flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Footer */}
        <div className="shrink-0 border-t border-slate-200 p-2.5">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-1.5 text-[13px] font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
