import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Footer from "../../components/common/Footer";
import {
  normaliseRole,
  canUploadDocs,
  canEditOwnDocs,
  canShareDocs,
  canViewAllDocs,
  canAccessAdmin,
  canManageUsers,
  canControlDepartment,
  ROLE_LABELS,
} from "../../constants/roles";
import {
  approveDocument,
  createDocument,
  deleteDocument,
  getDocuments,
  getDocumentViews,
  rejectDocument,
  updateDocument,
} from "../../api/documentApi";
import DocumentTable from "../../components/documents/DocumentTable";
import DocumentUploadForm from "../../components/documents/DocumentUploadForm";
import SplitSidebarLayout from "../../components/layout/SplitSidebarLayout";

/* ─── fonts / css ────────────────────────────────────── */

const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600;700&family=DM+Mono:wght@400;500&display=swap');`;

const CSS = `
  :root {
    --dp-bg: #f8fafc;
    --dp-card: #ffffff;
    --dp-border: #e2e8f0;
    --dp-text: #0f172a;
    --dp-muted: #64748b;
    --dp-blue: #2563eb;
    --dp-green: #16a34a;
    --dp-red: #dc2626;
  }

  @keyframes dp-up {
    from { opacity:0; transform:translateY(12px); }
    to { opacity:1; transform:translateY(0); }
  }

  @keyframes dp-spin {
    to { transform:rotate(360deg); }
  }

  .dp-root {
    background: var(--dp-bg);
    min-height: 100vh;
    padding: 10px 4px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    font-family: 'DM Sans', sans-serif;
    color: var(--dp-text);
  }

  .dp-hero {
    position: relative;
    background: #ffffff;
    border: 1px solid var(--dp-border);
    border-radius: 20px;
    padding: 26px 30px;
    overflow: hidden;
    box-shadow: 0 8px 28px rgba(15, 23, 42, 0.07);
    animation: dp-up 0.4s ease both;
  }

  .dp-hero::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 4px;
    background: linear-gradient(90deg, #2563eb, #16a34a, #dc2626);
  }

  .dp-hero-bg {
    display: none;
  }

  .dp-hero-inner {
    position: relative;
    z-index: 1;
  }

  .dp-hero-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    flex-wrap: wrap;
    margin-bottom: 14px;
  }

  .dp-hero h1 {
    font-weight: 800;
    font-size: clamp(20px, 2.5vw, 28px);
    color: var(--dp-text);
    margin-bottom: 6px;
  }

  .dp-hero p {
    font-size: 13px;
    color: var(--dp-muted);
    line-height: 1.6;
    max-width: 620px;
  }

  .dp-role-badge,
  .dp-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    color: #1d4ed8;
  }

  .dp-role-badge {
    padding: 7px 14px;
  }

  .dp-chip {
    padding: 5px 12px;
  }

  .dp-blink {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #16a34a;
  }

  .dp-chips {
    display: flex;
    gap: 7px;
    flex-wrap: wrap;
    margin-top: 14px;
  }

  .dp-stats {
    display: grid;
    gap: 12px;
    grid-template-columns: repeat(4, 1fr);
    animation: dp-up 0.4s 0.06s ease both;
  }

  .dp-stat {
    position: relative;
    border-radius: 18px;
    padding: 18px;
    overflow: hidden;
    border: 1px solid var(--dp-border);
    background: #ffffff;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  }

  .dp-stat-1 { border-top: 4px solid #000001; background: #e4600863; }
  .dp-stat-2 { border-top: 4px solid #16a34a; background: #abfbc7; }
  .dp-stat-3 { border-top: 4px solid #0ea5e9; background: #8ab8f4; }
  .dp-stat-4 { border-top: 4px solid #dc2626; background: #fa7575; }

  .dp-stat-glow {
    display: none;
  }

  .dp-stat-icon {
    width: 38px;
    height: 38px;
    border-radius: 12px;
    font-size: 17px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 12px;
    background: #f1f5f9;
  }

  .dp-stat-val {
    font-weight: 900;
    font-size: clamp(24px, 3vw, 32px);
    color: var(--dp-text);
    line-height: 1;
  }

  .dp-stat-lbl {
    font-size: 12px;
    font-weight: 700;
    color: var(--dp-muted);
    margin-top: 6px;
  }

  .dp-alert {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 12px 16px;
    border-radius: 14px;
    font-size: 13px;
    font-weight: 600;
  }

  .dp-alert-error {
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
  }

  .dp-alert-success {
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
    color: #15803d;
  }

  .dp-card {
    background: #ffffff;
    border: 1px solid var(--dp-border);
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
  }

  .dp-card-head {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 16px 20px;
    background: #f8fafc;
    border-bottom: 1px solid var(--dp-border);
    flex-wrap: wrap;
  }

  .dp-card-icon {
    width: 40px;
    height: 40px;
    border-radius: 12px;
    font-size: 17px;
    background: #eff6ff !important;
    color: #1d4ed8;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .dp-card-title {
    font-weight: 800;
    font-size: 14px;
    color: var(--dp-text);
  }

  .dp-card-sub {
    font-size: 12px;
    color: var(--dp-muted);
    margin-top: 2px;
  }

  .dp-card-body {
    padding: 20px;
  }

  .dp-perms {
    display: flex;
    gap: 7px;
    flex-wrap: wrap;
    margin-left: auto;
  }

  .dp-perm {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 6px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    border: 1px solid;
  }

  .dp-perm.on {
    background: #ecfdf5;
    border-color: #bbf7d0;
    color: #15803d;
  }

  .dp-perm.off {
    background: #f8fafc;
    border-color: #e2e8f0;
    color: #64748b;
  }

  .dp-filter-grid {
    display: grid;
    gap: 10px;
    grid-template-columns: 2fr repeat(4, 1fr);
  }

  .dp-input {
    width: 100%;
    box-sizing: border-box;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    padding: 11px 13px;
    font-size: 13px;
    color: var(--dp-text);
    outline: none;
  }

  .dp-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, .12);
  }

  .dp-count {
    display: inline-flex;
    align-items: center;
    padding: 4px 12px;
    border-radius: 999px;
    background: #dbeafe;
    border: 1px solid #bfdbfe;
    color: #1d4ed8;
    font-weight: 900;
    font-size: 12px;
  }

  .dp-cancel {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 7px 12px;
    border-radius: 10px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #dc2626;
    font-size: 12px;
    font-weight: 800;
    cursor: pointer;
  }

  .dp-spin-wrap,
  .dp-empty {
    padding: 56px 24px;
    text-align: center;
  }

  .dp-spin {
    width: 30px;
    height: 30px;
    border: 3px solid #dbeafe;
    border-top-color: #2563eb;
    border-radius: 50%;
    animation: dp-spin .85s linear infinite;
    margin: 0 auto 12px;
  }

  .dp-spin-label,
  .dp-empty-sub {
    font-size: 13px;
    color: var(--dp-muted);
  }

  .dp-empty-icon {
    font-size: 40px;
    margin-bottom: 14px;
  }

  .dp-empty-title {
    font-size: 17px;
    font-weight: 900;
    color: var(--dp-text);
    margin-bottom: 6px;
  }

  .dp-backdrop {
    position: fixed;
    inset: 0;
    z-index: 9998;
    background: rgba(15, 23, 42, .45);
    backdrop-filter: blur(8px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
  }

  .dp-modal {
    width: min(1080px, 100%);
    max-height: 88vh;
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid var(--dp-border);
    overflow: hidden;
    box-shadow: 0 24px 70px rgba(15, 23, 42, .25);
    display: flex;
    flex-direction: column;
  }

  .dp-modal-head,
  .dp-modal-stat,
  .dp-hist-table thead th {
    background: #f8fafc;
  }

  .dp-modal-head {
    padding: 18px 22px;
    border-bottom: 1px solid var(--dp-border);
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }

  .dp-modal-title {
    font-size: 17px;
    font-weight: 900;
    color: var(--dp-text);
  }

  .dp-modal-sub {
    font-size: 12px;
    color: var(--dp-muted);
  }

  .dp-modal-close {
    padding: 8px 16px;
    border-radius: 10px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    font-size: 12px;
    font-weight: 800;
    color: #334155;
    cursor: pointer;
  }

  .dp-modal-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
    padding: 16px 22px 0;
  }

  .dp-modal-stat {
    border: 1px solid var(--dp-border);
    border-radius: 14px;
    padding: 14px 16px;
  }

  .dp-modal-stat-lbl {
    font-size: 10px;
    font-weight: 900;
    text-transform: uppercase;
    color: var(--dp-muted);
  }

  .dp-modal-stat-val {
    font-size: 26px;
    font-weight: 900;
    color: var(--dp-text);
  }

  .dp-modal-body {
    padding: 16px 22px 22px;
    overflow: auto;
    flex: 1;
  }

  .dp-hist-wrap {
    overflow: auto;
    border: 1px solid var(--dp-border);
    border-radius: 14px;
  }

  .dp-hist-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 640px;
    font-size: 13px;
  }

  .dp-hist-table thead th {
    text-align: left;
    font-size: 11px;
    font-weight: 900;
    text-transform: uppercase;
    color: var(--dp-muted);
    padding: 12px 16px;
    border-bottom: 1px solid var(--dp-border);
  }

  .dp-hist-table tbody td {
    padding: 12px 16px;
    border-bottom: 1px solid #f1f5f9;
    color: #334155;
  }

  .dp-action-pill {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 800;
  }

  .dp-action-pill.preview {
    background: #dbeafe;
    border: 1px solid #bfdbfe;
    color: #1d4ed8;
  }

  .dp-action-pill.download {
    background: #dcfce7;
    border: 1px solid #bbf7d0;
    color: #15803d;
  }

  @media (max-width: 980px) {
    .dp-filter-grid {
      grid-template-columns: 1fr 1fr;
    }

    .dp-stats {
      grid-template-columns: 1fr 1fr;
    }
  }

  @media (max-width: 600px) {
    .dp-filter-grid {
      grid-template-columns: 1fr;
    }

    .dp-stats {
      grid-template-columns: 1fr;
    }

    .dp-hero {
      padding: 20px 16px;
    }

    .dp-card-body,
    .dp-card-head {
      padding: 14px 15px;
    }

    .dp-modal-stats {
      grid-template-columns: 1fr;
    }

    .dp-perms {
      margin-left: 0;
    }
  }
`;

/* ─── helpers ────────────────────────────────────────── */

const getDocDept = (doc) =>
  doc?.departmentName || doc?.department?.name || doc?.department_name || "";

const fmtDate = (v) => {
  if (!v) return "—";

  const d = new Date(v);

  return isNaN(d.getTime()) ? "—" : d.toLocaleString("en-NP");
};

const getDocType = (doc) => doc.document_type || doc.documentType || "";
const getDocPriority = (doc) => doc.priority || "";
const getDocStatus = (doc) => doc.status || "";

const getNavItems = (role) => {
  const items = [];

  if (canAccessAdmin(role)) {
    items.push({ path: "/admin", label: "Admin Panel" });
  }

  if (canManageUsers(role)) {
    items.push({ path: "/users", label: "Users" });
  }

  if (canControlDepartment(role)) {
    items.push({ path: "/departments", label: "Departments" });
  }

  items.push({ path: "/documents", label: "Documents" });
  items.push({ path: "/memo", label: "Memo" });



  return items;
};

/* ─── page ───────────────────────────────────────────── */

const DocumentsPage = () => {
  const auth = useAuth();
  const { user } = auth;

  const role = normaliseRole(user?.role);
  const departmentName = user?.department?.name || auth.departmentName || "";
  const roleLabel = ROLE_LABELS[role] || "Staff";

  const canUpload = canUploadDocs();
  const canEdit = canEditOwnDocs();
  const canShare = canShareDocs();
  const canViewAll = canViewAllDocs(role);

  const [documents, setDocuments] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyDoc, setHistoryDoc] = useState(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyRows, setHistoryRows] = useState([]);
  const [historyTotal, setHistoryTotal] = useState(0);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const loadDocuments = async () => {
    try {
      setError("");

      const data = await getDocuments();

      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load documents");
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  useEffect(() => {
    if (!success) return;

    const t = setTimeout(() => setSuccess(""), 4000);

    return () => clearTimeout(t);
  }, [success]);

  const visibleDocuments = useMemo(() => {
    if (canViewAll) return documents;

    return documents.filter(
      (doc) =>
        String(getDocDept(doc)).trim().toLowerCase() ===
        String(departmentName).trim().toLowerCase()
    );
  }, [documents, canViewAll, departmentName]);

  const typeOptions = useMemo(
    () =>
      Array.from(
        new Set(visibleDocuments.map(getDocType).filter(Boolean))
      ).sort(),
    [visibleDocuments]
  );

  const departmentOptions = useMemo(
    () =>
      Array.from(
        new Set(visibleDocuments.map(getDocDept).filter(Boolean))
      ).sort(),
    [visibleDocuments]
  );

  const priorityOptions = useMemo(
    () =>
      Array.from(
        new Set(visibleDocuments.map(getDocPriority).filter(Boolean))
      ).sort(),
    [visibleDocuments]
  );

  const statusOptions = useMemo(
    () =>
      Array.from(
        new Set(visibleDocuments.map(getDocStatus).filter(Boolean))
      ).sort(),
    [visibleDocuments]
  );

  const filteredDocuments = useMemo(() => {
    const q = search.trim().toLowerCase();

    return visibleDocuments.filter((doc) => {
      const dept = getDocDept(doc);
      const type = getDocType(doc);
      const priority = getDocPriority(doc);
      const status = getDocStatus(doc);

      if (typeFilter && type !== typeFilter) return false;
      if (departmentFilter && dept !== departmentFilter) return false;
      if (priorityFilter && priority !== priorityFilter) return false;
      if (statusFilter && status !== statusFilter) return false;

      if (!q) return true;

      return [
        doc.title,
        doc.description,
        doc.file_name,
        doc.uploader_name,
        doc.uploader_email,
        doc.subject,
        doc.reference_number,
        doc.tags,
        doc.folder_path,
        dept,
        type,
        priority,
        status,
      ]
        .map((x) => String(x || "").toLowerCase())
        .join(" ")
        .includes(q);
    });
  }, [
    visibleDocuments,
    search,
    typeFilter,
    departmentFilter,
    priorityFilter,
    statusFilter,
  ]);

  const handleSubmit = async (payload) => {
    if (!canUpload) {
      setError("You don't have permission to upload documents.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setSuccess("");

      if (editing) {
        await updateDocument(editing.id, payload);
        setSuccess("Document updated successfully.");
      } else {
        await createDocument(payload);
        setSuccess("Document submitted successfully.");
      }

      setEditing(null);
      await loadDocuments();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save document");
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!canEdit) {
      setError("You don't have permission to delete documents.");
      return;
    }

    if (!window.confirm("Delete this document permanently?")) return;

    try {
      setDeletingId(id);
      setError("");
      setSuccess("");

      await deleteDocument(id);

      if (editing?.id === id) setEditing(null);

      setSuccess("Document deleted.");
      await loadDocuments();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete document");
    } finally {
      setDeletingId(null);
    }
  };
  const handleApprove = async (doc) => {
  const remarks = window.prompt("Approval remarks (optional):") || "";

  try {
    setError("");
    setSuccess("");

    await approveDocument(doc.id, remarks);

    setSuccess("Document approved successfully.");
    await loadDocuments();
  } catch (err) {
    setError(err.response?.data?.message || "Failed to approve document");
  }
};

const handleReject = async (doc) => {
  const remarks = window.prompt("Rejection reason:") || "";

  if (!remarks.trim()) {
    setError("Rejection reason is required.");
    return;
  }

  try {
    setError("");
    setSuccess("");

    await rejectDocument(doc.id, remarks);

    setSuccess("Document rejected.");
    await loadDocuments();
  } catch (err) {
    setError(err.response?.data?.message || "Failed to reject document");
  }
};
  const handleOpenHistory = async (doc) => {
    try {
      setHistoryDoc(doc);
      setHistoryOpen(true);
      setHistoryLoading(true);
      setHistoryRows([]);
      setHistoryTotal(0);
      setError("");

      const res = await getDocumentViews(doc.id);

      const rows = Array.isArray(res?.history)
        ? res.history
        : Array.isArray(res)
        ? res
        : [];

      setHistoryRows(rows);
      setHistoryTotal(res?.total ?? rows.length);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load history");
      setHistoryOpen(false);
      setHistoryDoc(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  const closeHistory = () => {
    setHistoryOpen(false);
    setHistoryDoc(null);
    setHistoryRows([]);
    setHistoryTotal(0);
  };

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("");
    setDepartmentFilter("");
    setPriorityFilter("");
    setStatusFilter("");
  };

  const hasActiveFilter =
    search || typeFilter || departmentFilter || priorityFilter || statusFilter;

  const recentCount = visibleDocuments.filter((d) => {
    const t = new Date(d.createdAt || d.created_at).getTime();
    return !isNaN(t) && Date.now() - t < 7 * 86400_000;
  }).length;

  const pendingCount = visibleDocuments.filter(
    (d) => String(d?.status || "").toLowerCase() === "pending"
  ).length;

  const uniqueViewers = new Set(
    historyRows.map((r) => r?.user?.id).filter(Boolean)
  ).size;

  const previewCount = historyRows.filter((r) => r?.action === "preview").length;
  const downloadCount = historyRows.filter((r) => r?.action === "download").length;

  const PERMS = [
    { label: "View scope", on: true },
    { label: "Org-wide", on: canViewAll },
    { label: "Upload", on: canUpload },
    { label: "Edit", on: canEdit },
    { label: "Share", on: canShare },
  ];

  return (
    <>
      <style>
        {FONTS}
        {CSS}
      </style>

      <SplitSidebarLayout
        navItems={getNavItems(role)}
        user={user}
        brand={{
          initials: "NL",
          name: "Nepal Life",
          subtext: canAccessAdmin(role) ? "Admin Portal" : "Staff Portal",
        }}
      >
        <div className="dp-root">
          <div className="dp-hero">
            <div className="dp-hero-bg" />

            <div className="dp-hero-inner">
              <div className="dp-hero-top">
                <div>
                  <h1>{editing ? "✏ Editing Document" : "Document Centre"}</h1>
                  <p>
                    {canViewAll
                      ? `Organisation-wide access · ${visibleDocuments.length} records across all departments`
                      : `Department-scoped · ${visibleDocuments.length} document${
                          visibleDocuments.length !== 1 ? "s" : ""
                        } in ${departmentName || "your department"}`}
                  </p>
                </div>

                <div className="dp-role-badge">
                  <span className="dp-blink" />
                  {roleLabel}
                </div>
              </div>

              <div className="dp-chips">
                <span className="dp-chip">🏢 {departmentName || "—"}</span>
                {canViewAll && <span className="dp-chip">🌐 Org-wide access</span>}
                {canUpload && <span className="dp-chip">📤 Can submit</span>}
                {editing && (
                  <span
                    className="dp-chip"
                    style={{
                      color: "#c2410c",
                      borderColor: "#fed7aa",
                      background: "#fff7ed",
                    }}
                  >
                    ✏ Edit mode
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="dp-stats">
            {[
              {
                label: "Visible",
                value: visibleDocuments.length,
                icon: "📄",
                cls: "dp-stat-1",
              },
              {
                label: "My Department",
                value: visibleDocuments.filter(
                  (d) =>
                    String(getDocDept(d)).toLowerCase() ===
                    departmentName.toLowerCase()
                ).length,
                icon: "🏢",
                cls: "dp-stat-2",
              },
              {
                label: "This Week",
                value: recentCount,
                icon: "📤",
                cls: "dp-stat-3",
              },
              {
                label: "Pending Review",
                value: pendingCount,
                icon: "⏳",
                cls: "dp-stat-4",
              },
            ].map(({ label, value, icon, cls }) => (
              <div key={label} className={`dp-stat ${cls}`}>
                <div className="dp-stat-glow" />
                <div className="dp-stat-icon">{icon}</div>
                <div className="dp-stat-val">{value}</div>
                <div className="dp-stat-lbl">{label}</div>
              </div>
            ))}
          </div>

          {error && <div className="dp-alert dp-alert-error">⚠ {error}</div>}
          {success && <div className="dp-alert dp-alert-success">✓ {success}</div>}

          <div
            className="dp-card"
            style={{ animation: "dp-up 0.4s 0.08s ease both" }}
          >
            <div className="dp-card-head">
              <div className="dp-card-icon">🔐</div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="dp-card-title">Access Permissions</div>
                <div className="dp-card-sub">
                  Role: <strong style={{ color: "#0f172a" }}>{roleLabel}</strong>
                </div>
              </div>

              <div className="dp-perms">
                {PERMS.map(({ label, on }) => (
                  <span key={label} className={`dp-perm ${on ? "on" : "off"}`}>
                    {on ? "✓" : "✗"} {label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div
            className="dp-card"
            style={{ animation: "dp-up 0.4s 0.1s ease both" }}
          >
            <div className="dp-card-head">
              <div className="dp-card-icon">{editing ? "✏" : "📤"}</div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="dp-card-title">
                  {editing ? "Edit Document Record" : "Submit a Document"}
                </div>
                <div className="dp-card-sub">
                  {editing
                    ? "Update metadata, file, and classification."
                    : "Upload documents with structured metadata in 3 steps."}
                </div>
              </div>

              {editing && (
                <button className="dp-cancel" onClick={() => setEditing(null)}>
                  ✕ Cancel Edit
                </button>
              )}
            </div>

            <div className="dp-card-body">
              <DocumentUploadForm
                onSubmit={handleSubmit}
                initialData={editing}
                loading={loading}
                onCancelEdit={() => setEditing(null)}
              />
            </div>
          </div>

          <div
            className="dp-card"
            style={{ animation: "dp-up 0.4s 0.12s ease both" }}
          >
            <div className="dp-card-head">
              <div className="dp-card-icon">🔎</div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="dp-card-title">Search & Filters</div>
                <div className="dp-card-sub">
                  {hasActiveFilter
                    ? `${filteredDocuments.length} of ${visibleDocuments.length} documents match`
                    : "Filter by keyword, type, department, priority, or status"}
                </div>
              </div>

              {hasActiveFilter && (
                <button className="dp-cancel" onClick={clearFilters}>
                  ✕ Clear
                </button>
              )}
            </div>

            <div className="dp-card-body">
              <div className="dp-filter-grid">
                <input
                  className="dp-input"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="🔍  Search title, uploader, subject, tags, reference…"
                />

                <select
                  className="dp-input"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="">All Types</option>
                  {typeOptions.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>

                <select
                  className="dp-input"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  <option value="">All Departments</option>
                  {departmentOptions.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>

                <select
                  className="dp-input"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="">All Priorities</option>
                  {priorityOptions.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>

                <select
                  className="dp-input"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Status</option>
                  {statusOptions.map((x) => (
                    <option key={x} value={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div
            className="dp-card"
            style={{ animation: "dp-up 0.4s 0.14s ease both" }}
          >
            <div className="dp-card-head">
              <div className="dp-card-icon">📋</div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="dp-card-title">
                  {canViewAll
                    ? "All Documents — Organisation Wide"
                    : "Department Documents"}
                </div>
                <div className="dp-card-sub">
                  {filteredDocuments.length} of {visibleDocuments.length} document
                  {visibleDocuments.length !== 1 ? "s" : ""}
                  {hasActiveFilter ? " · filtered" : ""}
                </div>
              </div>

              <span className="dp-count">{filteredDocuments.length}</span>
            </div>

            {pageLoading ? (
              <div className="dp-spin-wrap">
                <div className="dp-spin" />
                <div className="dp-spin-label">Loading documents…</div>
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="dp-empty">
                <div className="dp-empty-icon">📭</div>
                <div className="dp-empty-title">No documents found</div>
                <div className="dp-empty-sub">
                  {hasActiveFilter
                    ? "Try clearing your filters."
                    : canUpload
                    ? "Submit your first document above."
                    : "No documents available in your scope."}
                </div>
              </div>
            ) : (
              <DocumentTable
                documents={filteredDocuments}
                onEdit={canEdit ? setEditing : undefined}
                onDelete={canEdit ? handleDelete : undefined}
                onViewHistory={canViewAll ? handleOpenHistory : undefined}
                onApprove={handleApprove}
                onReject={handleReject}
                deletingId={deletingId}
                currentUserRole={role}
              />
            )}
          </div>
        </div>
      </SplitSidebarLayout>

      {historyOpen && (
        <div className="dp-backdrop" onClick={closeHistory}>
          <div className="dp-modal" onClick={(e) => e.stopPropagation()}>
            <div className="dp-modal-head">
              <div>
                <div className="dp-modal-title">📊 View History</div>
                <div className="dp-modal-sub">
                  {historyDoc?.title || "Document"} ·{" "}
                  {historyDoc?.file_name || "—"}
                </div>
              </div>

              <button className="dp-modal-close" onClick={closeHistory}>
                ESC · Close
              </button>
            </div>

            <div className="dp-modal-stats">
              {[
                { label: "Total Events", value: historyTotal },
                { label: "Unique Viewers", value: uniqueViewers },
                {
                  label: "Preview / DL",
                  value: `${previewCount} / ${downloadCount}`,
                },
              ].map(({ label, value }) => (
                <div key={label} className="dp-modal-stat">
                  <div className="dp-modal-stat-lbl">{label}</div>
                  <div className="dp-modal-stat-val">{value}</div>
                </div>
              ))}
            </div>

            <div className="dp-modal-body">
              {historyLoading ? (
                <div className="dp-spin-wrap">
                  <div className="dp-spin" />
                  <div className="dp-spin-label">Loading history…</div>
                </div>
              ) : historyRows.length === 0 ? (
                <div className="dp-empty">
                  <div className="dp-empty-icon">📭</div>
                  <div className="dp-empty-sub">
                    No view history for this document yet.
                  </div>
                </div>
              ) : (
                <div className="dp-hist-wrap">
                  <table className="dp-hist-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Action</th>
                        <th>Viewed At</th>
                        <th>IP Address</th>
                        <th>User Agent</th>
                      </tr>
                    </thead>

                    <tbody>
                      {historyRows.map((row) => (
                        <tr key={row.id}>
                          <td>
                            <div style={{ fontWeight: 600, color: "#0f172a" }}>
                              {row.user?.full_name || "Unknown"}
                            </div>
                            <div
                              style={{
                                fontSize: 11,
                                color: "#64748b",
                                marginTop: 2,
                              }}
                            >
                              {row.user?.email || "—"}
                            </div>
                          </td>

                          <td>
                            <span
                              className={`dp-action-pill ${
                                row.action === "download" ? "download" : "preview"
                              }`}
                            >
                              {row.action === "download"
                                ? "⬇ Download"
                                : "👁 Preview"}
                            </span>
                          </td>

                          <td
                            style={{
                              fontFamily: "'DM Mono', monospace",
                              fontSize: 11.5,
                            }}
                          >
                            {fmtDate(row.viewed_at)}
                          </td>

                          <td
                            style={{
                              fontFamily: "'DM Mono', monospace",
                              fontSize: 11,
                            }}
                          >
                            {row.ip_address || "—"}
                          </td>

                          <td
                            style={{
                              fontSize: 11,
                              maxWidth: 160,
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                              color: "#64748b",
                            }}
                          >
                            {row.user_agent || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  );
};

export default DocumentsPage;