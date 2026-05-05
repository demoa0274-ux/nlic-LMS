// pages/admin/AdminDashboard.jsx

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import api from "../../api/axios";
import SplitSidebarLayout from "../../components/layout/SplitSidebarLayout";

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";

import {
  getMyPendingMemos,
  getMyCreatedMemos,
  getReturnedToMakerMemos,
  getExecutiveApprovedMemos,
} from "../../api/memoService";

/* ── Helpers ── */
const getRoleName = (value) =>
  String(value?.name || value || "user").toLowerCase();

const initials = (name = "") =>
  name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();

const avatarColor = (name = "") => {
  const colors = ["#2563eb","#7c3aed","#0ea5e9","#10b981","#ef4444"];
  return colors[(name.charCodeAt(0) || 0) % colors.length];
};

const COLORS = ["#6366f1","#14b8a6","#f59e0b","#3b82f6"];

/* ── Component ── */
const AdminDashboard = () => {
  const { user, role } = useAuth();
  const resolvedRole = getRoleName(role || user?.role);

  const allowedRoles = ["executive", "dept_head", "unit_head"];
  const isAuthorized = allowedRoles.includes(resolvedRole);

  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);

  // ✅ REAL MEMO STATE (FIXED)
  const [memoStats, setMemoStats] = useState({
    pending: 0,
    created: 0,
    returned: 0,
    approved: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isAuthorized || !user?.id) return;

    (async () => {
      try {
        setLoading(true);

        const [u, d, pending, created, returned, approved] =
          await Promise.all([
            api.get("/users"),
            api.get("/departments"),
            getMyPendingMemos(user.id),
            getMyCreatedMemos(user.id),
            getReturnedToMakerMemos(user.id),
            getExecutiveApprovedMemos(),
          ]);

        setUsers(u.data || []);
        setDepartments(d.data || []);

        // ✅ FIXED MEMO STATS
        setMemoStats({
          pending: pending.length,
          created: created.length,
          returned: returned.length,
          approved: approved.length,
        });

      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setLoading(false);
      }
    })();
  }, [isAuthorized, user?.id]);

  /* ── USER STATS ── */
  const stats = useMemo(() => ({
    totalUsers: users.length,
    activeUsers: users.filter(u => u.isActive !== false).length,
    inactiveUsers: users.filter(u => u.isActive === false).length,

    executives: users.filter(u => getRoleName(u.role) === "executive").length,
    deptHeads: users.filter(u => getRoleName(u.role) === "dept_head").length,
    unitHeads: users.filter(u => getRoleName(u.role) === "unit_head").length,
    staffUsers: users.filter(u => getRoleName(u.role) === "staff").length,

    departments: departments.length,
  }), [users, departments]);

  /* ── CHART DATA ── */

  const roleChartData = [
    { name: "Executive", value: stats.executives },
    { name: "Dept Head", value: stats.deptHeads },
    { name: "Unit Head", value: stats.unitHeads },
    { name: "Staff", value: stats.staffUsers },
  ];

  const deptChartData = departments.map((d) => ({
    name: d.name,
    users: users.filter(
      (u) => u.department?.id === d.id || u.department_id === d.id
    ).length,
  }));

  // ✅ REAL MEMO CHART
  const memoChartData = [
    { name: "Pending", value: memoStats.pending },
    { name: "Created", value: memoStats.created },
    { name: "Returned", value: memoStats.returned },
    { name: "Approved", value: memoStats.approved },
  ];

  if (!isAuthorized) {
    return (
      <SplitSidebarLayout user={user}>
        <div style={{ padding: 20 }}>🔒 Not authorized</div>
      </SplitSidebarLayout>
    );
  }

  return (
    <SplitSidebarLayout user={user}>
      <style>{CSS}</style>

      <div className="pd-wrap">

        {/* HEADER */}
        <div className="pd-header">
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.fullName}</p>
        </div>

        {/* USER STATS */}
        <div className="pd-stats">
          <StatCard title="Total Users" value={stats.totalUsers} color="blue" />
          <StatCard title="Active Users" value={stats.activeUsers} color="green" />
          <StatCard title="Inactive Users" value={stats.inactiveUsers} color="gray" />
          <StatCard title="Executives" value={stats.executives} color="purple" />
          <StatCard title="Dept Heads" value={stats.deptHeads} color="teal" />
          <StatCard title="Unit Heads" value={stats.unitHeads} color="orange" />
          <StatCard title="Staff" value={stats.staffUsers} color="blue" />
          <StatCard title="Departments" value={stats.departments} color="indigo" />
        </div>

        {/* CHARTS */}
        <div className="pd-grid">

          <div className="pd-card">
            <h3>User Roles</h3>
            {loading ? <p>Loading...</p> : (
              <ResponsiveContainer width="100%" height={250}>
                <PieChart>
                  <Pie data={roleChartData} dataKey="value" outerRadius={80}>
                    {roleChartData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="pd-card">
            <h3>Users by Department</h3>
            {loading ? <p>Loading...</p> : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={deptChartData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="users" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

        </div>

        {/* MEMO CHART */}
        <div className="pd-card">
          <h3>Memo Workflow</h3>
          {loading ? <p>Loading...</p> : (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={memoChartData} dataKey="value" outerRadius={80}>
                  <Cell fill="#f59e0b" />
                  <Cell fill="#3b82f6" />
                  <Cell fill="#ef4444" />
                  <Cell fill="#10b981" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* USERS TABLE */}
        <div className="pd-card">
          <div className="pd-card-head">
            <h3>Recent Users</h3>
            <Link to="/users">View all →</Link>
          </div>

          <table className="pd-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {users.slice(0, 6).map((u) => (
                <tr key={u.id}>
                  <td>
                    <div className="pd-user">
                      <div className="pd-avatar" style={{ background: avatarColor(u.full_name) }}>
                        {initials(u.full_name)}
                      </div>
                      {u.full_name}
                    </div>
                  </td>
                  <td>{u.email}</td>
                  <td>{getRoleName(u.role)}</td>
                  <td>{u.isActive !== false ? "Active" : "Inactive"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </SplitSidebarLayout>
  );
};

/* CARD */
const StatCard = ({ title, value, color }) => (
  <div className={`stat ${color}`}>
    <h2>{value}</h2>
    <p>{title}</p>
  </div>
);

/* CSS */
const CSS = `
.pd-wrap { padding:20px; background:#f1f5f9; min-height:100vh; }
.pd-header h1 { font-size:28px; font-weight:700; }
.pd-header p { color:#64748b; }

.pd-stats {
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(140px,1fr));
  gap:14px;
  margin:20px 0;
}

.stat { padding:18px; border-radius:14px; color:white; }

.stat.blue { background:linear-gradient(135deg,#3b82f6,#1d4ed8); }
.stat.green { background:linear-gradient(135deg,#10b981,#047857); }
.stat.gray { background:linear-gradient(135deg,#64748b,#334155); }
.stat.purple { background:linear-gradient(135deg,#8b5cf6,#5b21b6); }
.stat.teal { background:linear-gradient(135deg,#14b8a6,#0f766e); }
.stat.orange { background:linear-gradient(135deg,#f59e0b,#b45309); }
.stat.indigo { background:linear-gradient(135deg,#6366f1,#3730a3); }

.pd-grid {
  display:grid;
  grid-template-columns:repeat(auto-fit,minmax(320px,1fr));
  gap:16px;
}

.pd-card {
  background:white;
  border-radius:14px;
  padding:20px;
  box-shadow:0 6px 16px rgba(0,0,0,0.06);
}

.pd-table { width:100%; border-collapse:collapse; }
.pd-table th { font-size:11px; color:#94a3b8; text-align:left; }
.pd-table td { padding:10px 0; border-bottom:1px solid #f1f5f9; }

.pd-user { display:flex; align-items:center; gap:10px; }
.pd-avatar {
  width:32px; height:32px;
  border-radius:8px;
  color:white;
  display:flex;
  align-items:center;
  justify-content:center;
}
`;

export default AdminDashboard;