import { useEffect, useMemo, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useNotifications } from "../../context/NotificationContext";
import {
  HiOutlinePencilAlt,
  HiOutlineHome,
  HiOutlineClipboardCheck,
  HiOutlineDocumentText,
  HiOutlineMenuAlt3,
  HiOutlineX,
  HiOutlineChevronDown,
  HiOutlineLogin,
  HiOutlineUserAdd,
  HiOutlineLogout,
  HiOutlineShieldCheck,
  HiOutlineBell,
  HiOutlineUserCircle,
} from "react-icons/hi";

const NL_BLUE = "#0B5CAB";
const NL_BLUE_DARK = "#06223B";
const NL_RED = "#C8202E";

const normalizeRole = (value) =>
  String(value?.name || value || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]/g, "_");

const getRoleLabel = (role) => {
  if (role === "executive" || role === "admin") return "Executive";
  if (role === "dept_head") return "Dept Head";
  if (role === "unit_head") return "Unit Head";
  return "Staff";
};

const getQuickNav = (user) => {
  if (!user) {
    return [{ to: "/", label: "Home", icon: HiOutlineHome }];
  }

  const role = normalizeRole(user?.role);

  if (role === "executive" || role === "admin") {
    return [
      { to: "/admin", label: "Admin", icon: HiOutlineShieldCheck },
      { to: "/documents", label: "Documents", icon: HiOutlineDocumentText },
      { to: "/memos", label: "Memos", icon: HiOutlineClipboardCheck },
      { to: "/departments", label: "Departments", icon: HiOutlineDocumentText },
      { to: "/users", label: "Users", icon: HiOutlineUserAdd },
    ];
  }

  if (role === "dept_head" || role === "unit_head") {
    return [
      { to: "/dashboard", label: "Dashboard", icon: HiOutlineHome },
      { to: "/documents", label: "Documents", icon: HiOutlineDocumentText },
      { to: "/memos", label: "Memos", icon: HiOutlineClipboardCheck },
      { to: "/departments", label: "Departments", icon: HiOutlineDocumentText },
      { to: "/users", label: "Users", icon: HiOutlineUserAdd },
    ];
  }

  return [
    { to: "/dashboard", label: "Dashboard", icon: HiOutlineHome },
    { to: "/documents", label: "Documents", icon: HiOutlineDocumentText },
    { to: "/memos", label: "Memos", icon: HiOutlineClipboardCheck },
  ];
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const effectiveUser = user?.user ?? user;
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const dropRef = useRef(null);
  const notificationRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (dropRef.current && !dropRef.current.contains(e.target)) {
        setDropOpen(false);
      }

      if (
        notificationRef.current &&
        !notificationRef.current.contains(e.target)
      ) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const navItems = useMemo(() => getQuickNav(effectiveUser), [effectiveUser]);

  const handleLogout = () => {
    logout();
    setDropOpen(false);
    setMenuOpen(false);
    navigate("/");
  };

  const handleNotificationClick = async (item) => {
    if (!item.isRead) {
      await markAsRead(item.id);
    }

    setNotificationOpen(false);

    if (item.actionUrl) {
      navigate(item.actionUrl);
    } else {
      navigate("/notifications");
    }
  };

  const displayName =
    effectiveUser?.fullName || effectiveUser?.full_name || "User";

  const displayEmail = effectiveUser?.email || "";
  const role = normalizeRole(effectiveUser?.role);
  const displayRole = getRoleLabel(role);

  const initials = displayName
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const desktopLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? "bg-white text-slate-900 shadow-sm"
        : "text-white/80 hover:bg-white/10 hover:text-white"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
      isActive
        ? "bg-white text-slate-900 shadow-sm"
        : "text-white/90 hover:bg-white/10 hover:text-white"
    }`;

  return (
    <nav
      className="sticky top-0 z-[1200] w-full border-b border-white/10 shadow-lg"
      style={{
        background: `linear-gradient(90deg, #0b4d8ff0  1%, #04438140 68%, #185797ca 100%)`,
      }}
    >
      <div className="w-full px-2 sm:px-6 lg:px-8">
        <div className="flex h-[72px] items-center justify-between">
          <div className="flex min-w-0 shrink-0 items-center">
            <Link to="/" className="flex border border-white/10 p-1 bg-black/10 rounded-xl items-center gap-3">
              <img
                src="https://play-lh.googleusercontent.com/zW5KMgLpmTvg0TA4xYIztb5HedXa6mqbAflXHBnNWix5kKetiqtR1ZOqNghuBtleiJkN"
                alt="Logo"
                className="h-11 w-11 rounded-xl border border-white/10 object-cover shadow-md"
              />
              <div className="min-w-0">
                <p className="text-[15px] font-black leading-none tracking-wide">
                  <span className=" font-bold text-xl text-blue-600">NEPAL<b className="font-bold bold" style={{ color: NL_RED }}>LIFE</b></span>
                </p>
                <p className="mt-1 hidden text-[10px] font-medium uppercase tracking-[0.22em] text-white/65 sm:block">
                  Internal Portal
                </p>
              </div>
            </Link>
          </div>

          <div className="hidden flex-1 items-center justify-end gap-3 lg:flex">
            <div className="flex items-center gap-1 rounded-2xl p-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    className={desktopLinkClass}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </div>

            {effectiveUser ? (
              <div className="flex items-center gap-3">
                <div className="relative" ref={notificationRef}>
                  <button
                    onClick={() => setNotificationOpen((prev) => !prev)}
                    className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/10 text-white transition hover:bg-white/15"
                    aria-label="Notifications"
                  >
                    <HiOutlineBell className="h-5 w-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -right-1 -top-1 inline-flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </button>

                  {notificationOpen && (
                    <div className="absolute right-0 top-14 z-[1300] w-96 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                      <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">
                            Notifications
                          </p>
                          <p className="text-xs text-slate-500">
                            {unreadCount} unread
                          </p>
                        </div>

                        <button
                          onClick={() => {
                            setNotificationOpen(false);
                            navigate("/notifications");
                          }}
                          className="text-xs font-semibold text-blue-600 hover:text-blue-700"
                        >
                          View all
                        </button>
                      </div>

                      <div className="max-h-[380px] overflow-y-auto p-2">
                        {notifications.length === 0 ? (
                          <div className="px-4 py-8 text-center text-sm text-slate-500">
                            No notifications yet.
                          </div>
                        ) : (
                          notifications.slice(0, 5).map((item) => (
                            <button
                              key={item.id}
                              onClick={() => handleNotificationClick(item)}
                              className={`mb-2 block w-full rounded-xl px-3 py-3 text-left transition ${
                                item.isRead
                                  ? "bg-white hover:bg-slate-50"
                                  : "bg-blue-50 hover:bg-blue-100/70"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div>
                                  <p className="text-sm font-semibold text-slate-900">
                                    {item.title}
                                  </p>
                                  <p className="mt-1 text-xs text-slate-600">
                                    {item.message}
                                  </p>
                                  <p className="mt-2 text-[11px] text-slate-400">
                                    {item.createdAt
                                      ? new Date(item.createdAt).toLocaleString()
                                      : ""}
                                  </p>
                                </div>

                                {!item.isRead && (
                                  <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                                )}
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="relative" ref={dropRef}>
                  <button
                    onClick={() => setDropOpen((prev) => !prev)}
                    className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-2 py-1.5 text-white transition hover:bg-white/15"
                  >
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 text-xs font-bold text-white"
                      style={{
                        background: `linear-gradient(135deg, ${NL_RED}, ${NL_BLUE})`,
                      }}
                    >
                      {initials}
                    </div>

                    <div className="text-left">
                      <p className="max-w-[140px] truncate text-sm font-semibold text-white">
                        {displayName}
                      </p>
                      <p className="text-[11px] text-white/65">{displayRole}</p>
                    </div>

                    <HiOutlineChevronDown
                      className={`h-4 w-4 text-white/70 transition-transform ${
                        dropOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {dropOpen && (
                    <div className="absolute right-0 top-14 z-[1300] w-72 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                      <div className="border-b border-slate-100 bg-slate-50 px-4 py-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">
                          {displayRole}
                        </p>
                        <p className="mt-1 truncate text-sm font-semibold text-slate-900">
                          {displayName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {displayEmail}
                        </p>
                        {effectiveUser?.department && (
                          <p className="mt-1 truncate text-xs text-slate-500">
                            Dept:{" "}
                            {effectiveUser.department?.name ||
                              effectiveUser.department}
                          </p>
                        )}
                      </div>

                      <div className="p-2">
                        <Link
                          to="/profile"
                          onClick={() => setDropOpen(false)}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          <HiOutlineUserCircle className="h-4 w-4" />
                          Profile
                        </Link>

                        <Link
                          to="/logout"
                          onClick={() => setDropOpen(false)}
                          className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          <HiOutlineLogout className="h-4 w-4" />
                          Logout
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10"
                >
                  <HiOutlineLogin className="h-4 w-4" />
                  Login
                </Link>

                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
                >
                  <HiOutlineUserAdd className="h-4 w-4" />
                  Register
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            {effectiveUser && (
              <button
                onClick={() => navigate("/notifications")}
                className="relative inline-flex rounded-xl border border-white/10 bg-white/10 p-2.5 text-white transition hover:bg-white/15"
                aria-label="Notifications"
              >
                <HiOutlineBell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 inline-flex min-h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>
            )}

            {effectiveUser && (
              <button
                onClick={() => setDropOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-2 py-1.5 text-white"
              >
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
                  style={{
                    background: `linear-gradient(135deg, ${NL_RED}, ${NL_BLUE})`,
                  }}
                >
                  {initials}
                </div>
              </button>
            )}

            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="inline-flex rounded-xl border border-white/10 bg-white/10 p-2.5 text-white transition hover:bg-white/15"
              aria-label="Toggle menu"
            >
              {menuOpen ? (
                <HiOutlineX className="h-5 w-5" />
              ) : (
                <HiOutlineMenuAlt3 className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-white/10 py-4 lg:hidden">
            <div className="space-y-2 rounded-2xl border border-white/10 bg-white/5 p-3 backdrop-blur-sm">
              {navItems.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setMenuOpen(false)}
                    className={mobileLinkClass}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              {effectiveUser && (
                <>
                  <NavLink
                    to="/notifications"
                    onClick={() => setMenuOpen(false)}
                    className={mobileLinkClass}
                  >
                    <HiOutlineBell className="h-5 w-5" />
                    <span>Notifications</span>
                    {unreadCount > 0 && (
                      <span className="ml-auto inline-flex min-h-[20px] min-w-[20px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </NavLink>

                  <NavLink
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className={mobileLinkClass}
                  >
                    <HiOutlineUserCircle className="h-5 w-5" />
                    <span>Profile</span>
                  </NavLink>
                </>
              )}

              {!effectiveUser ? (
                <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                  >
                    <HiOutlineLogin className="h-4 w-4" />
                    Login
                  </Link>

                  <Link
                    to="/register"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                  >
                    <HiOutlineUserAdd className="h-4 w-4" />
                    Register
                  </Link>
                </div>
              ) : (
                <button
                  onClick={handleLogout}
                  className="mt-2 flex w-full items-center gap-2 rounded-xl bg-red-500/10 px-4 py-3 text-left text-sm font-semibold text-red-200 transition hover:bg-red-500/20"
                >
                  <HiOutlineLogout className="h-4 w-4" />
                  Logout
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;