import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { HiOutlineBell, HiOutlineCheckCircle } from "react-icons/hi";
import { useNotifications } from "../../context/NotificationContext";

const formatDate = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString();
  } catch {
    return value;
  }
};

const NotificationPage = () => {
  const navigate = useNavigate();
  const { notifications, unreadCount, markAsRead, markAllAsRead } =
    useNotifications();

  const sortedNotifications = useMemo(() => {
    return [...notifications].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [notifications]);

  const handleOpen = async (item) => {
    if (!item.isRead) {
      await markAsRead(item.id);
    }

    if (item.actionUrl) {
      navigate(item.actionUrl);
    }
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold text-slate-900">
            <HiOutlineBell className="h-7 w-7 text-blue-600" />
            Notifications
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            You have{" "}
            <span className="font-semibold text-slate-900">{unreadCount}</span>{" "}
            unread notification(s).
          </p>
        </div>

        <button
          onClick={markAllAsRead}
          className="inline-flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          <HiOutlineCheckCircle className="h-5 w-5" />
          Mark all as read
        </button>
      </div>

      <div className="space-y-4">
        {sortedNotifications.length === 0 ? (
          <div className="rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <HiOutlineBell className="h-7 w-7 text-slate-400" />
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              No notifications yet
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              When a document is uploaded, notifications will appear here.
            </p>
          </div>
        ) : (
          sortedNotifications.map((item) => (
            <button
              key={item.id}
              onClick={() => handleOpen(item)}
              className={`block w-full rounded-3xl border p-5 text-left shadow-sm transition hover:shadow-md ${
                item.isRead
                  ? "border-slate-200 bg-white"
                  : "border-blue-200 bg-blue-50/70"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    {!item.isRead && (
                      <span className="rounded-full bg-blue-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                        New
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-sm text-slate-600">{item.message}</p>
                  <p className="mt-3 text-xs text-slate-400">
                    {formatDate(item.createdAt)}
                  </p>
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
};

export default NotificationPage;