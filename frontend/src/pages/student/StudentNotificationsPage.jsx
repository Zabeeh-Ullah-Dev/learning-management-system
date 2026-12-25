import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, ClipboardList, FileCheck, Megaphone } from 'lucide-react';
import toast from 'react-hot-toast';
import { useLms } from '../../context/LmsContext';
import EmptyState from '../../components/common/EmptyState';

const ICON_BY_TYPE = {
  announcement: Megaphone,
  assignment: ClipboardList,
  quiz: FileCheck,
};

export default function StudentNotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    readNotificationIds,
    markNotificationRead,
    markAllNotificationsRead,
  } = useLms();

  const handleNotificationClick = async (item) => {
    try {
      if (!readNotificationIds.includes(item.id)) {
        await markNotificationRead(item.id);
      }
    } catch {
      // still navigate if read-sync fails
    }
    navigate(item.link);
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      toast.success('All notifications marked as read.');
    } catch (err) {
      toast.error(err.message || 'Could not mark notifications as read.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">
            Stay updated with assignment deadlines, quiz alerts, and college circulars
          </p>
        </div>
        {notifications.length > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
          >
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You are all caught up. New assignments, quizzes, and notices will appear here."
        />
      ) : (
        <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {notifications.map((item) => {
            const Icon = ICON_BY_TYPE[item.type] || Bell;
            const isRead = readNotificationIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNotificationClick(item)}
                className={`flex w-full items-start justify-between gap-4 p-4 text-left transition hover:bg-slate-50 ${
                  isRead ? 'opacity-70' : 'bg-emerald-50/25'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                    <p className="mt-0.5 text-xs text-slate-500">{item.detail}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {!isRead && <span className="h-2 w-2 rounded-full bg-emerald-600" />}
                  <span className="text-xs text-slate-400">{item.date}</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
