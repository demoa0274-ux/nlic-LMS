// pages/departments/DepartmentDashboard.jsx
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Footer from "../../components/common/Footer";
import {
  normaliseRole, canControlDepartment, ROLE_LABELS, ROLE_COLORS, ROLES, hasMinRole,
} from "../../constants/roles";
import { createDepartment, getDepartments } from "../../api/departmentApi";
import { getUsers } from "../../api/userApi";
import DepartmentForm from "../../components/departments/DepartmentForm";
import DepartmentTable from "../../components/departments/DepartmentTable";
import SplitSidebarLayout from "../../components/layout/SplitSidebarLayout";

/* ─── Design System ─────────────────────────────────────────────── */
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&display=swap');`;

const CSS = `
  :root {
    --navy: #0A2342; --blue: #0B5CAB; --blue2: #1474F3;
    --red: #C8202E; --green: #16A34A; --amber: #D97706; --viol: #5B21B6;
    --bg: #F2F5FB; --sur: #FFFFFF; --bdr: rgba(10,35,66,0.08);
    --ink: #0A2342; --muted: #5A6A7E;
  }
  @keyframes dd-up   { from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)} }
  @keyframes dd-spin { to{transform:rotate(360deg)} }
  @keyframes dd-blink{ 0%,100%{opacity:1}50%{opacity:.2} }

  .dd-root { background:var(--bg); padding:10px 10px; display:flex; flex-direction:column; gap:20px; font-family:'DM Sans',sans-serif; }

  /* ── Hero ── */
  .dd-hero {
    background:var(--navy); border-radius:20px; padding:26px 30px; color:#fff;
    position:relative; overflow:hidden;
    box-shadow:0 8px 36px rgba(10,35,66,0.22);
    animation:dd-up .45s ease both;
  }
  .dd-hero::before {
    content:''; position:absolute; top:0; left:0; right:0; height:3px;
    background:linear-gradient(90deg,var(--viol),var(--blue),var(--blue2),var(--green));
  }
  .dd-hero-orb {
    position:absolute; right:-70px; top:-70px; width:280px; height:280px;
    border-radius:50%; pointer-events:none;
    background:radial-gradient(circle,rgba(91,33,182,0.14),transparent 70%);
  }
  .dd-hero-inner { position:relative; z-index:1; }
  .dd-hero-tag {
    display:inline-flex; align-items:center; gap:7px; margin-bottom:12px;
    padding:4px 13px; border-radius:99px;
    background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.12);
    font-size:10.5px; font-weight:700; letter-spacing:.10em; text-transform:uppercase;
    color:rgba(255,255,255,0.55); font-family:'Bricolage Grotesque',sans-serif;
  }
  .dd-hero h1 {
    font-family:'Bricolage Grotesque',sans-serif; font-weight:800;
    font-size:clamp(20px,3vw,30px); color:#fff; margin-bottom:7px; letter-spacing:-.02em;
  }
  .dd-hero p { font-size:13.5px; color:rgba(255,255,255,0.50); line-height:1.6; max-width:480px; }
  .dd-hero-chips { display:flex; gap:8px; flex-wrap:wrap; margin-top:16px; }
  .dd-hero-chip {
    padding:5px 13px; border-radius:99px; font-size:12px; font-weight:600;
    background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.11);
    color:rgba(255,255,255,0.75);
  }
  .dd-blink { width:6px; height:6px; border-radius:50%; background:#22c55e; animation:dd-blink 2s ease infinite; display:inline-block; }

  /* ── Stats ── */
  .dd-stats {
    margin-right:10px; margin-left:10px;
    display:grid; gap:14px;
    grid-template-columns:repeat(auto-fill, minmax(min(100%,150px),1fr));
    animation:dd-up .45s .06s ease both;
  }
  .dd-stat {
    background:var(--sur);
    border:1.5px solid var(--bdr); border-radius:18px;
    padding:18px 16px; position:relative; overflow:hidden;
    box-shadow:0 2px 10px rgba(10,35,66,0.05);
    transition:transform .22s ease, box-shadow .22s ease;
    cursor:default; display:flex; flex-direction:column; gap:10px;
  }
    .dd-stat:nth-child(1) { background: #670df9b4; }
    .dd-stat:nth-child(2) { background: #0b5babd3; }  
    .dd-stat:nth-child(3) { background: #16a34adb; }
    .dd-stat:nth-child(4) { background: #d97706d4; }
    
  .dd-stat:hover { transform:translateY(-4px); box-shadow:0 10px 28px rgba(10,35,66,0.09); }
  .dd-stat::after {
    content:''; position:absolute; bottom:0; left:0; right:0; height:2px;
    background:var(--c,var(--viol)); opacity:.22; transition:opacity .2s;
  }
  .dd-stat:hover::after { opacity:.8; }
  .dd-stat-icon {
    width:38px; height:38px; border-radius:10px; font-size:16px;
    display:flex; align-items:center; justify-content:center;
    background:color-mix(in srgb, var(--c,var(--viol)) 10%, rgba(255,255,255,0.7));
  }
  .dd-stat-val { font-family:'Bricolage Grotesque',sans-serif; font-weight:800; font-size:clamp(22px,3vw,30px); color:var(--navy); line-height:1; }
  .dd-stat-lbl { font-size:11.5px; font-weight:500; color:var(--muted2); }

  /* ── Alerts ── */
  .dd-alert {
    display:flex; align-items:center; gap:10px; border-radius:13px; padding:12px 18px;
    font-size:13.5px; font-weight:500;
  }
  .dd-alert-error   { background:rgba(220,38,38,0.05); border:1px solid rgba(220,38,38,0.16); color:#b91c1c; }
  .dd-alert-success { background:rgba(22,163,74,0.05);  border:1px solid rgba(22,163,74,0.16);  color:#15803d; }
  .dd-alert-info    { background:rgba(217,119,6,0.05);  border:1px solid rgba(217,119,6,0.16);  color:#92400e; }

  /* ── Panels ── */
  .dd-two-col { display:grid; gap:18px; grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr)); }
  .dd-panel {
    background:var(--sur); border:1.5px solid var(--bdr); border-radius:20px;
    overflow:hidden; box-shadow:0 2px 14px rgba(10,35,66,0.05);
    animation:dd-up .45s .10s ease both;
  }
  .dd-panel-head {
    display:flex; align-items:center; gap:14px; padding:18px 22px;
    border-bottom:1.5px solid var(--bdr); background:rgba(242,245,251,0.6);
  }
  .dd-panel-icon {
    width:42px; height:42px; border-radius:12px; font-size:17px;
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }
  .dd-panel-title { font-family:'Bricolage Grotesque',sans-serif; font-weight:700; font-size:14px; color:var(--navy); }
  .dd-panel-sub   { font-size:12px; color:var(--muted); margin-top:2px; }
  .dd-panel-body  { padding:22px; }

  .dd-count-badge {
    padding:3px 11px; border-radius:99px;
    background:rgba(91,33,182,0.09); color:var(--viol);
    font-family:'Bricolage Grotesque',sans-serif; font-weight:800; font-size:11px;
    margin-left:auto;
  }

  /* ── Dept Cards Grid ── */
  .dd-grid { display:grid; gap:10px; grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr)); }
  .dd-dept-card {
    background:rgba(242,245,251,1); border:1.5px solid rgba(91,33,182,0.09);
    border-radius:13px; padding:13px 15px; display:flex; align-items:center; gap:11px;
    transition:all .2s ease; position:relative; overflow:hidden; cursor:default;
  }
  .dd-dept-card::before {
    content:''; position:absolute; top:0; left:0; right:0; height:2px;
    background:linear-gradient(90deg,var(--viol),var(--blue));
    transform:scaleX(0); transform-origin:left; transition:transform .2s;
  }
  .dd-dept-card:hover { border-color:rgba(91,33,182,0.22); background:#fff; transform:translateY(-2px); box-shadow:0 6px 20px rgba(10,35,66,0.08); }
  .dd-dept-card:hover::before { transform:scaleX(1); }
  .dd-dept-avatar {
    width:38px; height:38px; border-radius:10px; flex-shrink:0;
    background:linear-gradient(135deg,rgba(91,33,182,0.13),rgba(11,92,171,0.13));
    display:flex; align-items:center; justify-content:center;
    font-family:'Bricolage Grotesque',sans-serif; font-weight:800; font-size:12px;
    color:var(--viol); border:1.5px solid rgba(91,33,182,0.18);
  }
  .dd-dept-name { font-family:'Bricolage Grotesque',sans-serif; font-weight:700; font-size:13px; color:var(--navy); white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
  .dd-dept-meta { display:flex; gap:6px; align-items:center; margin-top:3px; }
  .dd-dept-code { font-size:10px; font-weight:800; padding:1px 6px; border-radius:99px; background:rgba(91,33,182,0.09); color:var(--viol); }
  .dd-dept-staff { font-size:11px; color:var(--muted); }

  /* ── Access denied panel ── */
  .dd-access-msg { padding:16px; border-radius:13px; background:rgba(217,119,6,0.05); border:1px solid rgba(217,119,6,0.14); color:#92400e; font-size:13px; line-height:1.6; }
  .dd-role-pill  { display:inline-flex; align-items:center; gap:5px; padding:4px 12px; border-radius:99px; font-size:11px; font-weight:700; margin-top:10px; }
  .dd-access-level { font-family:'Bricolage Grotesque',sans-serif; font-weight:800; font-size:10.5px; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); margin-bottom:6px; }

  /* ── Spinner / Empty ── */
  .dd-spin { width:28px; height:28px; border-radius:50%; border:2.5px solid rgba(91,33,182,0.10); border-top-color:var(--viol); animation:dd-spin .9s linear infinite; margin:0 auto 10px; }
  .dd-empty { padding:36px; text-align:center; }
  .dd-empty-icon { font-size:34px; margin-bottom:10px; }
  .dd-empty-title { font-family:'Bricolage Grotesque',sans-serif; font-weight:800; font-size:15px; color:var(--navy); margin-bottom:4px; }
  .dd-empty-sub   { font-size:12.5px; color:var(--muted); }

  @media (max-width:600px) { .dd-panel-body,.dd-panel-head { padding:14px 16px; } .dd-hero { padding:20px 18px; } }
`;

const getNavItems = (role) => {
  const base = [{ path: "/departments", label: "Departments" }];
  if (canControlDepartment(role)) base.unshift({ path: "/admin", label: "Admin Panel" });
  base.push({ path: "/documents", label: "Documents" });
  if (hasMinRole(role, ROLES.UNIT_HEAD)) base.push({ path: "/users", label: "Users" });
  base.push({ path: "/memos", label: "Memos" });
  return base;
};

const DepartmentDashboard = () => {
  const { user } = useAuth();
  const role     = normaliseRole(user?.role);
  const canCreate  = canControlDepartment(role);
  const canViewAll = canControlDepartment(role);

  const [departments,  setDepartments]  = useState([]);
  const [users,        setUsers]        = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [pageLoading,  setPageLoading]  = useState(true);
  const [error,        setError]        = useState("");
  const [success,      setSuccess]      = useState("");

  if (!user) return <Navigate to="/login" replace />;

  const loadPageData = async () => {
    try {
      setError("");
      const [depts, userData] = await Promise.all([getDepartments(), getUsers()]);
      setDepartments(Array.isArray(depts) ? depts : []);
      setUsers(Array.isArray(userData) ? userData : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load department data");
    } finally { setPageLoading(false); }
  };

  useEffect(() => { loadPageData(); }, []);

  const handleCreate = async (payload) => {
    if (!canCreate) { setError("You don't have permission to create departments."); return; }
    try {
      setLoading(true); setError(""); setSuccess("");
      await createDepartment(payload);
      setSuccess("Department created successfully.");
      await loadPageData();
    } catch (err) { setError(err.response?.data?.message || "Failed to create department"); }
    finally { setLoading(false); }
  };

  const visibleDepts = useMemo(() => {
    if (canViewAll) return departments;
    const myDept = user?.department?.name || "";
    return departments.filter((d) => String(d.name).toLowerCase() === String(myDept).toLowerCase());
  }, [departments, canViewAll, user]);

  const deptUserMap = useMemo(() => {
    const map = {};
    users.forEach((u) => {
      const k = String(u?.department?.name || "").trim().toLowerCase();
      if (k) map[k] = (map[k] || 0) + 1;
    });
    return map;
  }, [users]);

  const deptsWithCounts = useMemo(() =>
    visibleDepts.map((d) => ({ ...d, computedUserCount: deptUserMap[String(d.name || "").trim().toLowerCase()] || 0 })),
    [visibleDepts, deptUserMap]
  );

  const totalStaff = deptsWithCounts.reduce((s, d) => s + d.computedUserCount, 0);

  const roleColor = ROLE_COLORS?.[role] || {};
  const roleLabel = ROLE_LABELS[role] || "Staff";

  const STATS = [
    { label: "Departments", value: deptsWithCounts.length, icon: "🏢" },
    { label: "Total Staff",  value: totalStaff,             icon: "👥" },
    { label: "Active",       value: deptsWithCounts.filter((d) => d.is_active !== false).length, icon: "✅"},
    { label: "Regions",      value: Math.min(deptsWithCounts.length, 7), icon: "🗺️"},
  ];

  return (
    <>
      <style>{FONTS}{CSS}</style>
      <SplitSidebarLayout
        navItems={getNavItems(role)}
        user={user}
        brand={{ initials: "NL", name: "Nepal Life", subtext: "Portal" }}
      >
        <div className="dd-root">

          {/* Hero */}
          <div className="dd-hero">
            <div className="dd-hero-orb" />
            <div className="dd-hero-inner">
              <div className="dd-hero-tag">🏢 Department Registry</div>
              <h1>{canCreate ? "Manage All Departments" : "My Department"}</h1>
              <p>
                {deptsWithCounts.length} department{deptsWithCounts.length !== 1 ? "s" : ""} in your scope across Nepal Life's branch network.
              </p>
              <div className="dd-hero-chips">
                <span className="dd-hero-chip">
                  <span className="dd-blink" style={{ marginRight: 5 }} />
                  {roleLabel}
                </span>
                <span className="dd-hero-chip">🏢 {deptsWithCounts.length} depts</span>
                <span className="dd-hero-chip">👥 {totalStaff} staff</span>
                {!canCreate && <span className="dd-hero-chip" style={{ borderColor: "rgba(251,191,36,.3)", color: "rgba(251,191,36,.85)" }}>👁️ Read-only</span>}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="dd-stats">
            {STATS.map(({ label, value, icon, c }) => (
              <div key={label} className="dd-stat" style={{ "--c": c }}>
                <div className="dd-stat-icon">{icon}</div>
                <div className="dd-stat-val">{value}</div>
                <div className="dd-stat-lbl">{label}</div>
              </div>
            ))}
          </div>

          {/* Alerts */}
          {error   && <div className="dd-alert dd-alert-error">⚠️ {error}</div>}
          {success && <div className="dd-alert dd-alert-success">✅ {success}</div>}
          {!canCreate && (
            <div className="dd-alert dd-alert-info">
              👁️ Your role (<strong>{roleLabel}</strong>) has read-only department access. Contact a Dept Head or Executive to make changes.
            </div>
          )}

          {/* Two-col: Form + Overview */}
          <div className="dd-two-col">
            <div className="dd-panel">
              <div className="dd-panel-head">
                <div className="dd-panel-icon" style={{ background: canCreate ? "linear-gradient(135deg,var(--viol),#4C1D95)" : "rgba(100,116,139,.10)" }}>
                  {canCreate ? "🏢" : "🔒"}
                </div>
                <div>
                  <div className="dd-panel-title">{canCreate ? "Create Department" : "Department Access"}</div>
                  <div className="dd-panel-sub">{canCreate ? "Add a new department to the registry" : `${roleLabel} — view only`}</div>
                </div>
              </div>
              <div className="dd-panel-body">
                {canCreate ? (
                  <DepartmentForm onSubmit={handleCreate} loading={loading} />
                ) : (
                  <div>
                    <div className="dd-access-msg">
                      Department creation requires <strong>Dept Head</strong> or <strong>Executive</strong> access. You have read-only visibility into your scoped department(s).
                    </div>
                    <div style={{ marginTop: 14 }}>
                      <div className="dd-access-level">Your Access Level</div>
                      <span
                        className="dd-role-pill"
                        style={{ background: roleColor.bg, color: roleColor.text, border: `1px solid ${roleColor.border}` }}
                      >
                        {roleLabel}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="dd-panel">
              <div className="dd-panel-head">
                <div className="dd-panel-icon" style={{ background: "rgba(11,92,171,0.10)" }}>📋</div>
                <div style={{ flex: 1 }}>
                  <div className="dd-panel-title">Quick Overview</div>
                  <div className="dd-panel-sub">Departments in your scope</div>
                </div>
                <span className="dd-count-badge">{deptsWithCounts.length}</span>
              </div>
              <div className="dd-panel-body">
                {pageLoading ? (
                  <div className="dd-empty"><div className="dd-spin" /><div className="dd-empty-sub">Loading departments…</div></div>
                ) : deptsWithCounts.length === 0 ? (
                  <div className="dd-empty">
                    <div className="dd-empty-icon">🏢</div>
                    <div className="dd-empty-title">No departments found</div>
                    <div className="dd-empty-sub">{canCreate ? "Create your first department using the form." : "No departments are visible in your scope."}</div>
                  </div>
                ) : (
                  <div className="dd-grid">
                    {deptsWithCounts.slice(0, 6).map((dept) => {
                      const initials = (dept.name || dept.code || "D").slice(0, 2).toUpperCase();
                      return (
                        <div key={dept.id} className="dd-dept-card">
                          <div className="dd-dept-avatar">{initials}</div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="dd-dept-name">{dept.name}</div>
                            <div className="dd-dept-meta">
                              {dept.code && <span className="dd-dept-code">{dept.code}</span>}
                              <span className="dd-dept-staff">{dept.computedUserCount} staff</span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {deptsWithCounts.length > 6 && (
                      <div style={{ padding: 14, textAlign: "center", fontSize: 12, color: "var(--muted)", fontWeight: 600 }}>
                        +{deptsWithCounts.length - 6} more below ↓
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Full Table */}
          {!pageLoading && deptsWithCounts.length > 0 && (
            <div className="dd-panel" style={{ animation: "dd-up .45s .16s ease both" }}>
              <div className="dd-panel-head">
                <div className="dd-panel-icon" style={{ background: "linear-gradient(135deg,var(--viol),#4C1D95)", boxShadow: "0 4px 14px rgba(91,33,182,0.25)" }}>📊</div>
                <div style={{ flex: 1 }}>
                  <div className="dd-panel-title">All Departments</div>
                  <div className="dd-panel-sub">{deptsWithCounts.length} records in your scope</div>
                </div>
              </div>
              <DepartmentTable departments={deptsWithCounts} />
            </div>
          )}

        </div>
      </SplitSidebarLayout>
      <Footer />
    </>
  );
};

export default DepartmentDashboard;