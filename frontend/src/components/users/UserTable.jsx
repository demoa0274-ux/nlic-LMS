import { useMemo, useState } from "react";

const roleStyles = {
  executive: { bg: "rgba(200,32,46,.10)", color: "#C8202E", icon: "🛡️" },
  dept_head: { bg: "rgba(124,58,237,.10)", color: "#7C3AED", icon: "🏢" },
  unit_head: { bg: "rgba(217,119,6,.10)", color: "#D97706", icon: "🔑" },
  staff: { bg: "rgba(11,92,171,.10)", color: "#0B5CAB", icon: "👤" },
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

const normalizeRole = (value) =>
  String(value?.name || value || "staff").trim().toLowerCase();

const roleLabel = (role) =>
  String(role || "staff")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());

const UserTable = ({
  users = [],
  onView,
  onEdit,
  onDelete,
  deletingId = null,
  canManage = false,
}) => {
  const [search, setSearch] = useState("");

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;

    return users.filter((user) => {
      const name = String(user.full_name || user.fullName || "").toLowerCase();
      const email = String(user.email || "").toLowerCase();
      const role = normalizeRole(user.role);
      const dept = String(user.department?.name || "").toLowerCase();

      return (
        name.includes(q) ||
        email.includes(q) ||
        role.includes(q) ||
        dept.includes(q)
      );
    });
  }, [users, search]);

  if (!users.length) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="text-4xl">👥</div>
        <h3 className="mt-3 text-lg font-bold text-slate-800">No users found</h3>
        <p className="mt-1 text-sm text-slate-500">
          There are no users available in your current scope.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">User List</h3>
          <p className="text-sm text-slate-500">
            Search, view, and manage users in your visible scope.
          </p>
        </div>

        <div className="w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search users..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-72"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th className="px-4 py-3 text-left font-semibold">Name</th>
              <th className="px-4 py-3 text-left font-semibold">Email</th>
              <th className="px-4 py-3 text-left font-semibold">Role</th>
              <th className="px-4 py-3 text-left font-semibold">Department</th>
              <th className="px-4 py-3 text-left font-semibold">Status</th>
              <th className="px-4 py-3 text-left font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.map((user) => {
              const role = normalizeRole(user.role);
              const roleUi = roleStyles[role] || roleStyles.staff;
              const active = user.is_active !== false;

              return (
                <tr
                  key={user.id}
                  className="border-t border-slate-100 transition hover:bg-slate-50/80"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-blue-500 text-xs font-black text-white">
                        {getInitials(user.full_name || user.fullName || "")}
                      </div>
                      <div className="font-medium text-slate-900">
                        {user.full_name || user.fullName}
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3 text-slate-600">{user.email}</td>

                  <td className="px-4 py-3">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold"
                      style={{
                        background: roleUi.bg,
                        color: roleUi.color,
                      }}
                    >
                      <span>{roleUi.icon}</span>
                      <span>{roleLabel(role)}</span>
                    </span>
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {user.department?.name || "—"}
                  </td>

                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                        active
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {active ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => onView?.(user)}
                        className="rounded-lg bg-slate-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                      >
                        View
                      </button>

                      {canManage && (
                        <>
                          <button
                            onClick={() => onEdit?.(user)}
                            className="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-600"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => onDelete?.(user.id)}
                            disabled={deletingId === user.id}
                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {deletingId === user.id ? "Deleting..." : "Delete"}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UserTable;