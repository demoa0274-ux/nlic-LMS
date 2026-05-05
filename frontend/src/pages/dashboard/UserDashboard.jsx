import { useEffect, useMemo, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getDocuments } from "../../api/documentApi";
import { getUsers } from "../../api/userApi";
import { getDepartments } from "../../api/departmentApi";
import SplitSidebarLayout from "../../components/layout/SplitSidebarLayout";

const normaliseRole = (v) =>
  String(v?.name || v || "").trim().toLowerCase().replace(/[\s-]/g, "_");

const isExecutive = (r) => r === "executive" || r === "admin";
const isDeptHead = (r) => r === "dept_head";
const isUnitHead = (r) => r === "unit_head";
const isStaff = (r) => r === "staff";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600;9..40,700&family=Outfit:wght@400;500;600;700;800;900&display=swap');`;

const UD_STYLES = `
  :root {
    --nl-blue:   #0B5CAB;
    --nl-blue2:  #1474F3;
    --nl-red:    #C8202E;
    --nl-green:  #16A34A;
    --nl-purple: #7C3AED;
    --nl-amber:  #D97706;
    --ink:       #0f172a;
    --ink2:      rgba(15,23,42,0.54);
    --ink3:      rgba(15,23,42,0.34);
    --border:    rgba(11,92,171,0.09);
    --shadow:    0 2px 18px rgba(6,18,43,0.07);
  }

  @keyframes udFadeUp {
    from { opacity:0; transform:translateY(18px); }
    to { opacity:1; transform:translateY(0); }
  }

  .ud-fade { animation: udFadeUp .5s ease both; }
  .ud-fade-d1 { animation: udFadeUp .5s .08s ease both; }
  .ud-fade-d2 { animation: udFadeUp .5s .16s ease both; }

  .ud-hero {
    border-radius: 22px;
    padding: 26px 28px;
    margin-bottom: 18px;
    background: linear-gradient(135deg, rgba(11,92,171,0.07) 0%, rgba(255,255,255,0.97) 50%, rgba(200,32,46,0.05) 100%);
    border: 1.5px solid var(--border);
    box-shadow: 0 6px 32px rgba(6,18,43,0.08);
    position: relative;
    overflow: hidden;
  }

  .ud-hero::before {
    content:'';
    position:absolute;
    top:0; left:0; right:0;
    height:4px;
    background:linear-gradient(90deg,var(--nl-blue),var(--nl-blue2),var(--nl-red));
  }

  .ud-hero-glow {
    position:absolute;
    top:-80px; right:-60px;
    width:260px; height:260px;
    border-radius:50%;
    background:radial-gradient(ellipse,rgba(20,116,243,0.10) 0%,transparent 70%);
    pointer-events:none;
  }

  .ud-avatar {
    border-radius: 16px;
    flex-shrink:0;
    display:flex;
    align-items:center;
    justify-content:center;
    font-family:'Syne',sans-serif;
    font-weight:900;
    color:#fff;
    background: linear-gradient(135deg,#0B5CAB,#083d80);
    box-shadow: 0 6px 20px rgba(11,92,171,0.28);
  }

  .ud-chip {
    display:inline-flex;
    align-items:center;
    gap:5px;
    padding:4px 10px;
    border-radius:999px;
    font-size:10px;
    font-weight:800;
    font-family:'Outfit',sans-serif;
    letter-spacing:.05em;
    text-transform:uppercase;
  }

  .ud-stats {
    display:grid;
    grid-template-columns:repeat(auto-fit,minmax(190px,1fr));
    gap:14px;
    margin-bottom:18px;
  }

  .ud-stat {
    background:#fff;
    border:1.5px solid var(--border);
    border-radius:18px;
    padding:18px 16px;
    box-shadow:var(--shadow);
    position:relative;
    overflow:hidden;
  }

  .ud-stat::after {
    content:'';
    position:absolute;
    left:0; right:0; bottom:0;
    height:3px;
    background:var(--c,#0B5CAB);
    opacity:.18;
  }

  .ud-stat-top {
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:10px;
    margin-bottom:10px;
  }

  .ud-stat-icon {
    width:38px;
    height:38px;
    border-radius:12px;
    display:flex;
    align-items:center;
    justify-content:center;
    font-size:18px;
    background:color-mix(in srgb, var(--c,#0B5CAB) 10%, transparent);
  }

  .ud-stat-value {
    font-family:'Syne',sans-serif;
    font-weight:900;
    font-size:28px;
    line-height:1;
    color:var(--ink);
  }

  .ud-stat-label {
    font-size:11px;
    color:var(--ink3);
    font-family:'Outfit',sans-serif;
    font-weight:800;
    letter-spacing:.06em;
    text-transform:uppercase;
  }

  .ud-grid {
    display:grid;
    grid-template-columns:1.08fr .92fr;
    gap:14px;
  }

  .ud-stack {
    display:flex;
    flex-direction:column;
    gap:14px;
  }

  .ud-panel {
    background:#fff;
    border:1.5px solid var(--border);
    border-radius:20px;
    overflow:hidden;
    box-shadow:var(--shadow);
  }

  .ud-panel-head {
    padding:15px 20px;
    border-bottom:1px solid var(--border);
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:12px;
    background:linear-gradient(135deg,rgba(11,92,171,0.03),#fff);
  }

  .ud-panel-title {
    font-family:'Syne',sans-serif;
    font-weight:800;
    font-size:14px;
    color:var(--ink);
  }

  .ud-panel-sub {
    font-size:11px;
    color:var(--ink3);
    font-family:'Outfit',sans-serif;
    margin-top:2px;
  }

  .ud-panel-body {
    padding:18px 20px;
  }

  .ud-profile-row {
    display:flex;
    align-items:center;
    justify-content:space-between;
    gap:12px;
    padding:11px 0;
    border-bottom:1px solid rgba(11,92,171,0.05);
  }

  .ud-profile-row:last-child {
    border-bottom:none;
    padding-bottom:0;
  }

  .ud-k {
    font-family:'Outfit',sans-serif;
    font-size:10px;
    font-weight:800;
    color:var(--ink3);
    letter-spacing:.10em;
    text-transform:uppercase;
  }

  .ud-v {
    font-family:'Outfit',sans-serif;
    font-size:12px;
    font-weight:700;
    color:var(--ink);
    text-align:right;
  }

  .ud-list {
    display:flex;
    flex-direction:column;
    gap:10px;
  }

  .ud-item {
    border:1.5px solid var(--border);
    border-radius:14px;
    padding:12px 13px;
    background:rgba(248,250,255,0.8);
  }

  .ud-item-top {
    display:flex;
    justify-content:space-between;
    gap:10px;
    align-items:flex-start;
  }

  .ud-item-title {
    font-size:13px;
    font-weight:700;
    color:var(--ink);
    line-height:1.4;
    font-family:'DM Sans',sans-serif;
  }

  .ud-item-sub {
    margin-top:4px;
    font-size:11px;
    color:var(--ink3);
    font-family:'Outfit',sans-serif;
  }

  .ud-empty {
    padding:20px 0 6px;
    text-align:center;
    color:var(--ink3);
    font-size:13px;
    font-family:'Outfit',sans-serif;
  }

  .ud-links {
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:10px;
    margin-top:14px;
  }

  .ud-link {
    text-decoration:none;
    border:1.5px solid var(--border);
    border-radius:14px;
    background:rgba(248,250,255,0.8);
    padding:13px 14px;
    transition:.18s ease;
  }

  .ud-link:hover {
    background:#fff;
    border-color:rgba(11,92,171,0.20);
    transform:translateY(-2px);
  }

  .ud-link-title {
    font-family:'Outfit',sans-serif;
    font-size:12.5px;
    font-weight:800;
    color:var(--ink);
  }

  .ud-link-sub {
    margin-top:4px;
    font-size:11px;
    color:var(--ink3);
    font-family:'Outfit',sans-serif;
  }

  .ud-alert {
    background:rgba(217,119,6,.06);
    border:1px solid rgba(217,119,6,.16);
    color:#92400e;
    border-radius:14px;
    padding:12px 14px;
    font-size:12.5px;
    font-family:'Outfit',sans-serif;
    margin-top:14px;
    margin-bottom:14px;
  }

  .ud-loading {
    background:#fff;
    border:1.5px solid var(--border);
    border-radius:18px;
    box-shadow:var(--shadow);
    padding:30px 20px;
    text-align:center;
    color:var(--ink3);
    font-family:'Outfit',sans-serif;
  }

  @media (max-width: 980px) {
    .ud-grid { grid-template-columns:1fr; }
  }

  @media (max-width: 640px) {
    .ud-hero { padding:18px; }
    .ud-links { grid-template-columns:1fr; }
  }
`;

const getDocDept = (doc) =>
  doc?.department?.name || doc?.departmentName || doc?.department_name || "";

const getDocType = (doc) =>
  doc?.document_type || doc?.documentType || "Other";

const getDocDate = (doc) => {
  const raw = doc?.created_at || doc?.createdAt || doc?.updated_at || doc?.updatedAt;
  if (!raw) return null;
  const d = new Date(raw);
  return isNaN(d.getTime()) ? null : d;
};

const getRoleLabel = (role) => {
  if (role === "dept_head") return "Department Head";
  if (role === "unit_head") return "Unit Head";
  if (role === "staff") return "Staff";
  return role || "User";
};

const UserDashboard = () => {
  const { user } = useAuth();

  const [documents, setDocuments] = useState([]);
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  if (!user) return <Navigate to="/login" replace />;

  const role = normaliseRole(user?.role);
  if (isExecutive(role)) return <Navigate to="/admin" replace />;

  const fullName = user?.fullName || user?.full_name || "Team Member";
  const email = user?.email || "";
  const deptName = user?.department?.name || user?.department || "";
  const roleLabel = getRoleLabel(role);

  const initials = fullName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  useEffect(() => {
    const load = async () => {
      try {
        setLoadError("");

        const shouldLoadUsers = isUnitHead(role) || isDeptHead(role);
        const shouldLoadDepartments = isDeptHead(role);

        const [docRes, userRes, deptRes] = await Promise.all([
          getDocuments(),
          shouldLoadUsers ? getUsers() : Promise.resolve([]),
          shouldLoadDepartments ? getDepartments() : Promise.resolve([]),
        ]);

        setDocuments(Array.isArray(docRes) ? docRes : []);
        setUsers(Array.isArray(userRes) ? userRes : []);
        setDepartments(Array.isArray(deptRes) ? deptRes : []);
      } catch (err) {
        setLoadError(err.response?.data?.message || "Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [role]);

  const scopedDocuments = useMemo(() => {
    return documents.filter(
      (doc) =>
        String(getDocDept(doc)).trim().toLowerCase() ===
        String(deptName).trim().toLowerCase()
    );
  }, [documents, deptName]);

  const scopedUsers = useMemo(() => {
    return users.filter(
      (u) =>
        String(u?.department?.name || "").trim().toLowerCase() ===
        String(deptName).trim().toLowerCase()
    );
  }, [users, deptName]);

  const myDocuments = useMemo(() => {
    return scopedDocuments.filter(
      (doc) =>
        String(doc?.uploader_email || doc?.uploaderEmail || "")
          .trim()
          .toLowerCase() === String(email).trim().toLowerCase()
    );
  }, [scopedDocuments, email]);

  const thisWeekDocuments = useMemo(() => {
    const now = Date.now();
    const weekMs = 7 * 24 * 60 * 60 * 1000;

    return scopedDocuments.filter((doc) => {
      const d = getDocDate(doc);
      return d ? now - d.getTime() <= weekMs : false;
    });
  }, [scopedDocuments]);

  const latestDocuments = useMemo(() => {
    return [...scopedDocuments]
      .sort((a, b) => {
        const da = getDocDate(a)?.getTime() || 0;
        const db = getDocDate(b)?.getTime() || 0;
        return db - da;
      })
      .slice(0, 5);
  }, [scopedDocuments]);

  const docTypeSummary = useMemo(() => {
    const map = {};

    scopedDocuments.forEach((doc) => {
      const type = getDocType(doc);
      map[type] = (map[type] || 0) + 1;
    });

    return Object.entries(map)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [scopedDocuments]);

  const roleStats = useMemo(() => {
    if (isDeptHead(role)) {
      return [
        { label: "Department Users", value: scopedUsers.length, icon: "👥", color: "#0B5CAB" },
        { label: "Department Docs", value: scopedDocuments.length, icon: "📄", color: "#16A34A" },
        { label: "This Week", value: thisWeekDocuments.length, icon: "🗓️", color: "#C8202E" },
        { label: "Departments", value: departments.length, icon: "🏢", color: "#7C3AED" },
      ];
    }

    if (isUnitHead(role)) {
      return [
        { label: "Team Users", value: scopedUsers.length, icon: "👥", color: "#0B5CAB" },
        { label: "Dept Docs", value: scopedDocuments.length, icon: "📄", color: "#16A34A" },
        { label: "My Uploads", value: myDocuments.length, icon: "📤", color: "#C8202E" },
        { label: "Top Types", value: docTypeSummary.length, icon: "🏷️", color: "#7C3AED" },
      ];
    }

    return [
      { label: "Department Docs", value: scopedDocuments.length, icon: "📄", color: "#0B5CAB" },
      { label: "Uploaded by Me", value: myDocuments.length, icon: "📤", color: "#16A34A" },
      { label: "This Week", value: thisWeekDocuments.length, icon: "🗓️", color: "#C8202E" },
      { label: "Top Types", value: docTypeSummary.length, icon: "🏷️", color: "#7C3AED" },
    ];
  }, [role, scopedUsers.length, scopedDocuments.length, thisWeekDocuments.length, myDocuments.length, docTypeSummary.length, departments.length]);

  const roleMessage = useMemo(() => {
    if (isDeptHead(role)) {
      return "You can monitor department-level users, document volume, and broader activity in your department scope.";
    }

    if (isUnitHead(role)) {
      return "You can oversee your team scope, department users, and recent document activity more broadly than staff.";
    }

    return "You can view your own profile, your department documents, and your personal upload activity.";
  }, [role]);

  return (
    <>
      <style>{FONTS}{UD_STYLES}</style>

      <SplitSidebarLayout user={user}>
        <div className="ud-hero ud-fade">
          <div className="ud-hero-glow" />
          <div style={{ position: "relative", zIndex: 1 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 16,
                flexWrap: "wrap",
              }}
            >
              <div className="ud-avatar" style={{ width: 60, height: 60, fontSize: 21 }}>
                {initials}
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 4,
                    flexWrap: "wrap",
                  }}
                >
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      letterSpacing: ".10em",
                      textTransform: "uppercase",
                      color: "#0B5CAB",
                      fontFamily: "'Outfit',sans-serif",
                    }}
                  >
                    {roleLabel} Dashboard
                  </span>

                  <span
                    className="ud-chip"
                    style={{
                      background: "rgba(22,163,74,0.09)",
                      border: "1px solid rgba(22,163,74,0.20)",
                      color: "#16A34A",
                    }}
                  >
                    Active
                  </span>
                </div>

                <h2
                  style={{
                    fontFamily: "'Syne',sans-serif",
                    fontWeight: 900,
                    fontSize: "clamp(18px,3vw,26px)",
                    color: "#0f172a",
                    margin: 0,
                    lineHeight: 1.1,
                  }}
                >
                  {greeting}, {fullName.split(" ")[0]} 👋
                </h2>

                <p
                  style={{
                    fontSize: 12.5,
                    color: "rgba(15,23,42,0.46)",
                    margin: "4px 0 0",
                    fontFamily: "'DM Sans',sans-serif",
                  }}
                >
                  {deptName || "Department not assigned"} · {roleLabel}
                </p>
              </div>
            </div>

            <div className="ud-links">
              <Link to="/documents" className="ud-link">
                <div className="ud-link-title">Open Documents</div>
                <div className="ud-link-sub">Browse files in your visible scope</div>
              </Link>

              {(isUnitHead(role) || isDeptHead(role)) && (
                <Link to="/users" className="ud-link">
                  <div className="ud-link-title">Open Users</div>
                  <div className="ud-link-sub">View users visible to your role</div>
                </Link>
              )}

              {isDeptHead(role) && (
                <Link to="/departments" className="ud-link">
                  <div className="ud-link-title">Open Departments</div>
                  <div className="ud-link-sub">Review department records and structure</div>
                </Link>
              )}

              {isStaff(role) && (
                <Link to="/dashboard" className="ud-link">
                  <div className="ud-link-title">Refresh Workspace</div>
                  <div className="ud-link-sub">Return to the latest dashboard summary</div>
                </Link>
              )}
            </div>

            <div className="ud-alert">{roleMessage}</div>
          </div>
        </div>

        {loadError ? <div className="ud-alert ud-fade-d1">⚠️ {loadError}</div> : null}

        {loading ? (
          <div className="ud-loading ud-fade-d1">Loading dashboard data…</div>
        ) : (
          <>
            <div className="ud-stats ud-fade-d1">
              {roleStats.map((item) => (
                <div key={item.label} className="ud-stat" style={{ "--c": item.color }}>
                  <div className="ud-stat-top">
                    <div className="ud-stat-icon">{item.icon}</div>
                    <div className="ud-stat-value" style={{ color: item.color }}>
                      {item.value}
                    </div>
                  </div>
                  <div className="ud-stat-label">{item.label}</div>
                </div>
              ))}
            </div>

            <div className="ud-grid ud-fade-d2">
              <div className="ud-stack">
                <div className="ud-panel">
                  <div className="ud-panel-head">
                    <div>
                      <div className="ud-panel-title">My Profile</div>
                      <div className="ud-panel-sub">Live account data from your session</div>
                    </div>
                  </div>

                  <div className="ud-panel-body">
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                        marginBottom: 16,
                      }}
                    >
                      <div className="ud-avatar" style={{ width: 46, height: 46, fontSize: 15 }}>
                        {initials}
                      </div>

                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontFamily: "'Syne',sans-serif",
                            fontWeight: 800,
                            fontSize: 13,
                            color: "#0f172a",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {fullName}
                        </div>

                        <div
                          style={{
                            fontSize: 11,
                            color: "rgba(15,23,42,0.40)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            marginTop: 2,
                          }}
                        >
                          {email}
                        </div>
                      </div>
                    </div>

                    {[
                      { label: "Role", value: roleLabel },
                      { label: "Department", value: deptName || "—" },
                      { label: "Email", value: email || "—" },
                      { label: "Status", value: "Active" },
                    ].map(({ label, value }) => (
                      <div key={label} className="ud-profile-row">
                        <span className="ud-k">{label}</span>
                        <span className="ud-v">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="ud-panel">
                  <div className="ud-panel-head">
                    <div>
                      <div className="ud-panel-title">
                        {isDeptHead(role)
                          ? "Department Users"
                          : isUnitHead(role)
                          ? "Visible Team Members"
                          : "My Recent Documents"}
                      </div>
                      <div className="ud-panel-sub">
                        {isDeptHead(role) || isUnitHead(role)
                          ? "Users available in your visible department scope"
                          : "Latest documents connected to your work scope"}
                      </div>
                    </div>
                  </div>

                  <div className="ud-panel-body">
                    {isDeptHead(role) || isUnitHead(role) ? (
                      scopedUsers.length === 0 ? (
                        <div className="ud-empty">No visible users found.</div>
                      ) : (
                        <div className="ud-list">
                          {scopedUsers.slice(0, 6).map((u) => (
                            <div key={u.id} className="ud-item">
                              <div className="ud-item-top">
                                <div style={{ minWidth: 0, flex: 1 }}>
                                  <div className="ud-item-title">
                                    {u.full_name || u.fullName || "Unnamed User"}
                                  </div>
                                  <div className="ud-item-sub">
                                    {u.email || "—"} · {u.role?.name || u.role || "—"}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    ) : myDocuments.length === 0 ? (
                      <div className="ud-empty">You have not uploaded any documents yet.</div>
                    ) : (
                      <div className="ud-list">
                        {myDocuments.slice(0, 5).map((doc) => {
                          const d = getDocDate(doc);
                          return (
                            <div key={doc.id} className="ud-item">
                              <div className="ud-item-top">
                                <div style={{ minWidth: 0, flex: 1 }}>
                                  <div className="ud-item-title">{doc.title || "Untitled Document"}</div>
                                  <div className="ud-item-sub">
                                    {getDocType(doc)} · {d ? d.toLocaleDateString("en-NP") : "No date"}
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="ud-stack">
                <div className="ud-panel">
                  <div className="ud-panel-head">
                    <div>
                      <div className="ud-panel-title">Recent Department Documents</div>
                      <div className="ud-panel-sub">Latest real records from your visible scope</div>
                    </div>
                  </div>

                  <div className="ud-panel-body">
                    {latestDocuments.length === 0 ? (
                      <div className="ud-empty">No documents found in your scope.</div>
                    ) : (
                      <div className="ud-list">
                        {latestDocuments.map((doc) => {
                          const d = getDocDate(doc);
                          return (
                            <div key={doc.id} className="ud-item">
                              <div className="ud-item-top">
                                <div style={{ minWidth: 0, flex: 1 }}>
                                  <div className="ud-item-title">{doc.title || "Untitled Document"}</div>
                                  <div className="ud-item-sub">
                                    {getDocType(doc)} · {d ? d.toLocaleDateString("en-NP") : "No date"}
                                  </div>
                                </div>

                                <span
                                  className="ud-chip"
                                  style={{
                                    background: "rgba(11,92,171,0.09)",
                                    border: "1px solid rgba(11,92,171,0.14)",
                                    color: "#0B5CAB",
                                  }}
                                >
                                  {getDocDept(doc) || "Dept"}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="ud-panel">
                  <div className="ud-panel-head">
                    <div>
                      <div className="ud-panel-title">Document Type Summary</div>
                      <div className="ud-panel-sub">Based on real document metadata</div>
                    </div>
                  </div>

                  <div className="ud-panel-body">
                    {docTypeSummary.length === 0 ? (
                      <div className="ud-empty">No document type data available yet.</div>
                    ) : (
                      <div className="ud-list">
                        {docTypeSummary.map((item) => (
                          <div key={item.label} className="ud-item">
                            <div className="ud-item-top">
                              <div className="ud-item-title">{item.label}</div>
                              <span
                                className="ud-chip"
                                style={{
                                  background: "rgba(124,58,237,0.10)",
                                  border: "1px solid rgba(124,58,237,0.16)",
                                  color: "#7C3AED",
                                }}
                              >
                                {item.value}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </SplitSidebarLayout>
    </>
  );
};

export default UserDashboard;