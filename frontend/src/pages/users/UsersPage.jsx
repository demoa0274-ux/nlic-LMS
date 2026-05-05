// pages/users/UsersPage.jsx
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Footer from "../../components/common/Footer";
import {
  normaliseRole,
  canManageUsers,
  canControlDepartment,
  ROLE_LABELS,
} from "../../constants/roles";
import {
  createUser,
  deleteUser,
  getUsers,
  resetUserPassword,
  updateUser,
} from "../../api/userApi";
import UserForm from "../../components/users/UserForm";
import UserTable from "../../components/users/UserTable";
import SplitSidebarLayout from "../../components/layout/SplitSidebarLayout";

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@400;500;600;700;800&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700&display=swap');`;

const CSS = `
  :root {
    --navy: #0A2342; --blue: #0B5CAB; --blue2: #1474F3;
    --red: #C8202E; --green: #16A34A; --amber: #D97706; --viol: #5B21B6;
    --bg: #F2F5FB; --sur: #FFFFFF; --bdr: rgba(10,35,66,0.08);
    --ink: #0A2342; --muted: #5A6A7E; --muted2: #000000;
  }

  @keyframes up-rise { from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)} }
  @keyframes up-spin  { to{transform:rotate(360deg)} }
  @keyframes up-blink { 0%,100%{opacity:1}50%{opacity:.2} }

  .up-root { background:var(--bg); padding: 10px 20px; display:flex; flex-direction:column; gap:20px; font-family:'DM Sans',sans-serif; }

  .up-hero {
    background:var(--navy); border-radius:20px; padding:26px 30px; color:#fff;
    position:relative; overflow:hidden;
    box-shadow:0 8px 36px rgba(10,35,66,0.22);
    animation:up-rise .45s ease both;
  }

  .up-hero::before {
    content:''; position:absolute; top:0; left:0; right:0; height:3px;
    background:linear-gradient(90deg,var(--blue),var(--blue2),var(--green),var(--viol));
  }

  .up-hero-orb {
    position:absolute; right:-60px; top:-60px; width:260px; height:260px;
    border-radius:50%; pointer-events:none;
    background:radial-gradient(circle,rgba(20,116,243,0.13),transparent 70%);
  }

  .up-hero-inner { position:relative; z-index:1; }

  .up-hero h1 {
    font-family:'Bricolage Grotesque',sans-serif; font-weight:800;
    font-size:clamp(20px,3vw,28px); color:#fff; margin-bottom:7px; letter-spacing:-.02em;
  }

  .up-hero p { font-size:13.5px; color:rgba(255,255,255,0.50); line-height:1.6; }

  .up-hero-chips { display:flex; gap:8px; flex-wrap:wrap; margin-top:16px; }

  .up-chip {
    padding:5px 13px; border-radius:99px; font-size:12px; font-weight:600;
    background:rgba(255,255,255,0.07); border:1px solid rgba(255,255,255,0.11);
    color:rgba(255,255,255,0.75);
  }

  .up-blink {
    width:6px; height:6px; border-radius:50%; background:#22c55e;
    animation:up-blink 2s ease infinite; display:inline-block; margin-right:5px;
  }

  .up-stats {
    display:grid; gap:14px;
    grid-template-columns:repeat(auto-fill, minmax(min(100%,150px),1fr));
    animation:up-rise .45s .06s ease both;
  }

  .up-stat {
    border:1.5px solid var(--bdr); border-radius:18px;
    padding:18px 16px; position:relative; overflow:hidden;
    box-shadow:0 2px 10px rgba(10,35,66,0.05);
    display:flex; flex-direction:column; gap:10px;
    transition:transform .22s ease, box-shadow .22s ease;
  }
  .up-stat:nth-child(1) { background:rgba(18, 115, 212, 0.8); border-color:rgba(11,92,171,0.15); }
  .up-stat:nth-child(2) { background:rgba(192, 33, 33, 0.8); border-color:rgba(11,92,171,0.15); }
  .up-stat:nth-child(3) { background:rgba(22, 163, 74, 0.8); border-color:rgba(11,92,171,0.15); }
  .up-stat:nth-child(4) { background:rgba(219, 119, 6, 0.8); border-color:rgba(11,92,171,0.15); }

  .up-stat:hover { transform:translateY(-4px); box-shadow:0 10px 28px rgba(10,35,66,0.09); }

  .up-stat::after {
    content:''; position:absolute; bottom:0; left:0; right:0; height:2px;
    background:var(--c,var(--blue)); opacity:.22;
  }

  .up-stat-icon {
    width:38px; height:38px; border-radius:10px; font-size:16px;
    display:flex; align-items:center; justify-content:center;
    background:color-mix(in srgb, var(--c,var(--blue)) 10%, rgba(65, 63, 63, 0.57));
  }

  .up-stat-val {
    font-family:'Bricolage Grotesque',sans-serif; font-weight:800;
    font-size:clamp(22px,3vw,30px); color:var(--navy); line-height:1;
  }

  .up-stat-lbl { font-size:13px; font-weight:500; color:var(--muted2); }

  .up-alert {
    display:flex; align-items:center; gap:10px; border-radius:13px;
    padding:12px 18px; font-size:13.5px; font-weight:500;
  }

  .up-alert-error   { background:rgba(220,38,38,0.05); border:1px solid rgba(220,38,38,0.16); color:#b91c1c; }
  .up-alert-success { background:rgba(22,163,74,0.05); border:1px solid rgba(22,163,74,0.16); color:#15803d; }
  .up-alert-info    { background:rgba(217,119,6,0.05); border:1px solid rgba(217,119,6,0.16); color:#92400e; }

  .up-card {
    background:var(--sur); border:1.5px solid var(--bdr); border-radius:20px;
    overflow:hidden; box-shadow:0 2px 14px rgba(10,35,66,0.05);
    animation:up-rise .45s .10s ease both;
  }

  .up-card-head {
    display:flex; align-items:center; gap:14px; padding:18px 22px;
    border-bottom:1.5px solid var(--bdr); background:rgba(242,245,251,0.6); flex-wrap:wrap;
  }

  .up-card-icon {
    width:42px; height:42px; border-radius:12px; font-size:17px;
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }

  .up-card-title {
    font-family:'Bricolage Grotesque',sans-serif;
    font-weight:700; font-size:14px; color:var(--navy);
  }

  .up-card-sub { font-size:12px; color:var(--muted); margin-top:2px; }

  .up-card-body { padding:22px; }

  .up-new-btn {
    display:inline-flex; align-items:center; gap:7px; padding:8px 18px; border-radius:11px;
    background:linear-gradient(135deg,var(--blue),var(--blue2));
    border:none; color:#fff; font-family:'Bricolage Grotesque',sans-serif;
    font-weight:700; font-size:13px; cursor:pointer; margin-left:auto;
    box-shadow:0 4px 14px rgba(11,92,171,0.25);
    transition:all .2s ease;
  }

  .up-new-btn:hover { transform:translateY(-2px); box-shadow:0 6px 20px rgba(11,92,171,0.32); }

  .up-new-btn.hide {
    background:transparent; color:var(--muted); border:1.5px solid var(--bdr); box-shadow:none;
  }

  .up-new-btn.hide:hover { background:rgba(10,35,66,0.04); }

  .up-viewer {
    background:var(--sur); border:1.5px solid var(--bdr); border-radius:20px;
    overflow:hidden; box-shadow:0 2px 14px rgba(10,35,66,0.05);
    animation:up-rise .3s ease both;
  }

  .up-viewer-head {
    display:flex; align-items:center; justify-content:space-between; gap:12px;
    padding:18px 22px; border-bottom:1.5px solid var(--bdr); background:rgba(242,245,251,0.6);
  }

  .up-viewer-title {
    font-family:'Bricolage Grotesque',sans-serif;
    font-weight:700; font-size:14px; color:var(--navy);
  }

  .up-viewer-close {
    padding:7px 16px; border-radius:10px; border:1.5px solid var(--bdr);
    background:transparent; font-size:12px; font-weight:600; color:var(--muted); cursor:pointer;
    transition:all .15s;
  }

  .up-viewer-close:hover { background:rgba(10,35,66,0.04); color:var(--navy); }

  .up-viewer-body { padding:22px; }

  .up-viewer-grid {
    display:grid; gap:16px; grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));
  }

  .up-viewer-field label {
    display:block; font-family:'Bricolage Grotesque',sans-serif; font-size:10.5px;
    font-weight:800; letter-spacing:.08em; text-transform:uppercase; color:var(--muted); margin-bottom:4px;
  }

  .up-viewer-field span { font-size:13.5px; color:var(--navy); font-weight:500; }

  .up-reset-box {
    margin-top:20px;
    border-top:1.5px solid var(--bdr);
    padding-top:18px;
    display:flex;
    gap:12px;
    flex-wrap:wrap;
    align-items:flex-end;
  }

  .up-reset-field {
    flex:1;
    min-width:220px;
  }

  .up-reset-field label {
    display:block;
    font-size:11px;
    font-weight:800;
    color:var(--muted);
    text-transform:uppercase;
    letter-spacing:.08em;
    margin-bottom:6px;
  }

  .up-reset-field input {
    width:100%;
    border:1.5px solid var(--bdr);
    border-radius:12px;
    padding:10px 12px;
    outline:none;
    font:inherit;
  }

  .up-reset-field input:focus {
    border-color:rgba(11,92,171,0.35);
    box-shadow:0 0 0 4px rgba(11,92,171,0.08);
  }

  .up-reset-btn {
    border:0;
    border-radius:12px;
    padding:10px 16px;
    background:var(--red);
    color:white;
    font-weight:800;
    cursor:pointer;
  }

  .up-reset-btn:disabled {
    opacity:.65;
    cursor:not-allowed;
  }

  .up-spinner {
    width:28px; height:28px; border-radius:50%;
    border:2.5px solid rgba(11,92,171,0.10);
    border-top-color:var(--blue);
    animation:up-spin .9s linear infinite;
    margin:0 auto 10px;
  }

  @media (max-width:600px) {
    .up-card-body,.up-card-head { padding:14px 16px; }
    .up-hero { padding:20px 18px; }
  }
`;

const getRoleText = (role) =>
  String(role || "staff")
    .replaceAll("_", " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());

const UsersPage = () => {
  const { user } = useAuth();

  const effectiveUser = user?.user ?? user;
  const role = normaliseRole(effectiveUser?.role);
  const canManage = canManageUsers(role);
  const canSeeAll = canControlDepartment(role);
  const roleLabel = ROLE_LABELS[role] || "Staff";

  const [users, setUsers] = useState([]);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [resetting, setResetting] = useState(false);
  const [resetPassword, setResetPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);

  const loadUsers = async () => {
    try {
      setError("");
      const data = await getUsers();
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const visibleUsers = useMemo(() => {
    if (canSeeAll) return users;

    if (canManage) {
      const myDept = effectiveUser?.department?.name || "";
      return users.filter(
        (u) =>
          String(u?.department?.name || "").toLowerCase() ===
          String(myDept).toLowerCase()
      );
    }

    return users.filter((u) => u.id === effectiveUser?.id);
  }, [users, canSeeAll, canManage, effectiveUser]);

  const handleSubmit = async (payload) => {
    if (!canManage) {
      setError("You don't have permission to manage users.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (editing) {
        await updateUser(editing.id, payload);
        setSuccess("User updated successfully.");
      } else {
        await createUser(payload);
        setSuccess("User created successfully.");
      }

      setEditing(null);
      setShowForm(false);
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save user");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!canManage) {
      setError("You don't have permission to delete users.");
      return;
    }

    if (!window.confirm("Delete this user permanently? Users linked to documents or memos cannot be deleted.")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteUser(id);

      if (editing?.id === id) setEditing(null);
      if (viewing?.id === id) setViewing(null);

      setSuccess("User deleted successfully.");
      await loadUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete user");
    } finally {
      setDeletingId(null);
    }
  };

  const handleResetPassword = async () => {
    if (!canManage || !viewing?.id) {
      setError("Select a user first.");
      return;
    }

    if (!resetPassword.trim()) {
      setError("New password is required.");
      return;
    }

    if (resetPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    try {
      setResetting(true);
      setError("");
      setSuccess("");

      await resetUserPassword(viewing.id, resetPassword);

      setResetPassword("");
      setSuccess("Password reset successfully. User can now login with the new password.");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setResetting(false);
    }
  };

  const toggleForm = () => {
    if (!canManage) return;

    if (showForm) {
      setShowForm(false);
      setEditing(null);
    } else {
      setShowForm(true);
      setViewing(null);
      setResetPassword("");
    }
  };

  const stats = [
    {
      label: "Visible Users",
      value: visibleUsers.length,
      icon: "👤",
      c: "#0B5CAB",
    },
    {
      label: "Active",
      value: visibleUsers.filter((u) => u.is_active !== false).length,
      icon: "✅",
      c: "#16A34A",
    },
    {
      label: "Departments",
      value: new Set(visibleUsers.map((u) => u.department?.name).filter(Boolean)).size,
      icon: "🏢",
      c: "#5B21B6",
    },
    {
      label: "Executives",
      value: visibleUsers.filter((u) => normaliseRole(u.role?.name || u.role) === "executive").length,
      icon: "🛡️",
      c: "#D97706",
    },
  ];

  return (
    <>
      <style>{FONTS}{CSS}</style>

      <SplitSidebarLayout
        user={effectiveUser}
      >
        <div className="up-root">
          <div className="up-hero">
            <div className="up-hero-orb" />
            <div className="up-hero-inner">
              <h1>User Management</h1>
              <p>
                {canSeeAll
                  ? `Full visibility across ${visibleUsers.length} users in the organisation.`
                  : canManage
                  ? "Manage users within your department scope."
                  : "Viewing your own profile in read-only mode."}
              </p>

              <div className="up-hero-chips">
                <span className="up-chip">
                  <span className="up-blink" />
                  {roleLabel}
                </span>

                <span className="up-chip">
                  👤 {visibleUsers.length} user{visibleUsers.length !== 1 ? "s" : ""}
                </span>

                {!canManage && (
                  <span
                    className="up-chip"
                    style={{
                      borderColor: "rgba(251,191,36,.3)",
                      color: "rgba(251,191,36,.85)",
                    }}
                  >
                    👁️ Read-only
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="up-stats">
            {stats.map(({ label, value, icon, c }) => (
              <div key={label} className="up-stat" style={{ "--c": c }}>
                <div className="up-stat-icon">{icon}</div>
                <div className="up-stat-val">{value}</div>
                <div className="up-stat-lbl">{label}</div>
              </div>
            ))}
          </div>

          {error && <div className="up-alert up-alert-error">⚠️ {error}</div>}
          {success && <div className="up-alert up-alert-success">✅ {success}</div>}

          {!canManage && (
            <div className="up-alert up-alert-info">
              👁️ Your role (<strong>{roleLabel}</strong>) has read-only access here.
            </div>
          )}

          {canManage && (
            <div className="up-card">
              <div className="up-card-head">
                <div
                  className="up-card-icon"
                  style={{ background: "rgba(11,92,171,0.10)" }}
                >
                  👤
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="up-card-title">User Form</div>
                  <div className="up-card-sub">
                    {showForm
                      ? "Fill in user details and save."
                      : "Create a new user or edit an existing one."}
                  </div>
                </div>

                <button
                  className={`up-new-btn${showForm ? " hide" : ""}`}
                  onClick={toggleForm}
                >
                  {showForm ? "Hide Form" : "+ New User"}
                </button>
              </div>

              {showForm && (
                <div className="up-card-body">
                  <UserForm
                    onSubmit={handleSubmit}
                    initialData={editing}
                    loading={loading}
                    onCancelEdit={() => {
                      setEditing(null);
                      setShowForm(false);
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {viewing && (
            <div className="up-viewer">
              <div className="up-viewer-head">
                <div className="up-viewer-title">User Details</div>

                <button
                  className="up-viewer-close"
                  onClick={() => {
                    setViewing(null);
                    setResetPassword("");
                  }}
                >
                  ✕ Close
                </button>
              </div>

              <div className="up-viewer-body">
                <div className="up-viewer-grid">
                  {[
                    {
                      label: "Full Name",
                      value: viewing.full_name || viewing.fullName || "—",
                    },
                    {
                      label: "Email",
                      value: viewing.email || "—",
                    },
                    {
                      label: "Role",
                      value: getRoleText(normaliseRole(viewing.role?.name || viewing.role)),
                    },
                    {
                      label: "Department",
                      value: viewing.department?.name || "—",
                    },
                    {
                      label: "Status",
                      value: viewing.is_active !== false ? "Active" : "Inactive",
                    },
                    {
                      label: "User ID",
                      value: viewing.id || "—",
                    },
                  ].map(({ label, value }) => (
                    <div key={label} className="up-viewer-field">
                      <label>{label}</label>
                      <span>{value}</span>
                    </div>
                  ))}
                </div>

                {canManage && (
                  <div className="up-reset-box">
                    <div className="up-reset-field">
                      <label>Reset Password</label>
                      <input
                        type="password"
                        value={resetPassword}
                        onChange={(event) => setResetPassword(event.target.value)}
                        placeholder="Enter new password"
                      />
                    </div>

                    <button
                      type="button"
                      className="up-reset-btn"
                      onClick={handleResetPassword}
                      disabled={resetting}
                    >
                      {resetting ? "Resetting..." : "Reset Password"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <UserTable
            users={visibleUsers}
            onView={(u) => {
              setViewing(u);
              setEditing(null);
              setShowForm(false);
              setResetPassword("");
              setError("");
              setSuccess("");
            }}
            onEdit={
              canManage
                ? (u) => {
                    setEditing(u);
                    setViewing(null);
                    setShowForm(true);
                    setResetPassword("");
                    setError("");
                    setSuccess("");
                  }
                : undefined
            }
            onDelete={canManage ? handleDelete : undefined}
            deletingId={deletingId}
            canManage={canManage}
          />

          {pageLoading && (
            <div
              style={{
                padding: 40,
                textAlign: "center",
                background: "var(--sur)",
                borderRadius: 20,
                border: "1.5px solid var(--bdr)",
              }}
            >
              <div className="up-spinner" />
              <div style={{ fontSize: 12.5, color: "var(--muted)" }}>
                Loading users…
              </div>
            </div>
          )}
        </div>
      </SplitSidebarLayout>
      <Footer />
    </>
  );
};

export default UsersPage;