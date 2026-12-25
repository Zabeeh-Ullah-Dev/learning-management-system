import { Bell, LogOut, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLms } from '../../context/LmsContext';
import { getInitials } from '../../utils/helpers';

export default function Header({ onOpenSidebar }) {
  const { user, logout } = useAuth();
  const { announcements, unreadNotificationCount, settings, loading, hasLoaded } = useLms();

  const profileRoute =
    user?.role === 'admin' ? '/admin/settings' : `/${user?.role}/profile`;

  const notifRoute =
    user?.role === 'student'
      ? '/student/notifications'
      : `/${user?.role}/announcements`;

  const badgeCount =
    user?.role === 'student' ? unreadNotificationCount : announcements.length;
  const showBadge = !(loading && !hasLoaded) && badgeCount > 0;

  return (
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 py-2 backdrop-blur-xs sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="shrink-0 rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="font-heading text-sm leading-snug font-bold whitespace-normal text-slate-900 sm:text-base">
            {settings.collegeName}
          </p>
          <p className="hidden text-xs text-slate-500 sm:block">
            Academic Session: {settings.academicSession} • Malakand, KP
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
        <Link
          to={notifRoute}
          aria-label={
            loading && !hasLoaded
              ? 'View notifications'
              : `View notifications (${badgeCount} unread)`
          }
          className="relative rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
        >
          <Bell className="h-4 w-4" />
          {showBadge && (
            <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white">
              {Math.min(badgeCount, 9)}
            </span>
          )}
        </Link>

        <Link
          to={profileRoute}
          className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 transition hover:border-emerald-200 hover:bg-emerald-50/60"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-700 text-xs font-bold text-white">
            {user?.avatarInitials || getInitials(user?.name)}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold text-slate-900">{user?.name}</p>
            <p className="text-[11px] text-slate-500">{user?.registrationId}</p>
          </div>
        </Link>

        <button
          type="button"
          onClick={logout}
          title="Sign Out"
          aria-label="Sign Out"
          className="hidden rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 sm:inline-flex"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
