import { useEffect, useState } from "react";
import {
  downloadDocumentFile,
  getDocumentBlob,
} from "../../api/documentApi";
import DocumentPreviewModal from "./DocumentPreviewModal";

const getDocDepartment = (doc) =>
  doc.department?.name || doc.departmentName || doc.department_name || "—";

const getDocType = (doc) => doc.document_type || doc.documentType || "—";
const getUploader = (doc) => doc.uploader_name || doc.uploaderName || "—";

const PRIORITY_CONFIG = {
  confidential: {
    bg: "#fef2f2",
    border: "#fecaca",
    color: "#dc2626",
    icon: "🔒",
  },
  "very important": {
    bg: "#faf5ff",
    border: "#e9d5ff",
    color: "#7c3aed",
    icon: "⚡",
  },
  important: {
    bg: "#fff7ed",
    border: "#fed7aa",
    color: "#c2410c",
    icon: "❗",
  },
  normal: {
    bg: "#f8fafc",
    border: "#cbd5e1",
    color: "#475569",
    icon: "·",
  },
};

const STATUS_CONFIG = {
  approved: {
    bg: "#ecfdf5",
    border: "#bbf7d0",
    color: "#15803d",
    dot: "#16a34a",
  },
  processed: {
    bg: "#ecfdf5",
    border: "#bbf7d0",
    color: "#15803d",
    dot: "#16a34a",
  },
  received: {
    bg: "#eff6ff",
    border: "#bfdbfe",
    color: "#1d4ed8",
    dot: "#2563eb",
  },
  archived: {
    bg: "#f8fafc",
    border: "#cbd5e1",
    color: "#475569",
    dot: "#64748b",
  },
  pending: {
    bg: "#fff7ed",
    border: "#fed7aa",
    color: "#c2410c",
    dot: "#f97316",
  },
};

const getPriorityStyle = (priority = "") => {
  const key = priority.toLowerCase();

  for (const [k, v] of Object.entries(PRIORITY_CONFIG)) {
    if (key.includes(k)) return v;
  }

  return PRIORITY_CONFIG.normal;
};

const getStatusStyle = (status = "") => {
  const key = status.toLowerCase();
  return STATUS_CONFIG[key] || STATUS_CONFIG.pending;
};

const TABLE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@400;500;600&display=swap');

  .dt-wrap {
    overflow-x: auto;
    scrollbar-width: thin;
    scrollbar-color: #cbd5e1 transparent;
  }

  .dt-table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    min-width: 920px;
    font-family: Arial, sans-serif;
  }

  .dt-table thead th {
    background: #f8fafc;
    padding: 12px 16px;
    text-align: left;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: #475569;
    border-bottom: 1px solid #e2e8f0;
    white-space: nowrap;
  }

  .dt-cell {
    padding: 14px 16px;
    border-bottom: 1px solid #f1f5f9;
    vertical-align: middle;
    background: #ffffff;
  }

  .dt-row:hover .dt-cell {
    background: #f8fafc;
  }

  .dt-doc-title {
    font-size: 13px;
    font-weight: 900;
    color: #0f172a;
    margin-bottom: 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 220px;
  }

  .dt-doc-filename {
    font-size: 11px;
    color: #64748b;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 220px;
  }

  .dt-doc-folder {
    font-size: 10.5px;
    color: #2563eb;
    margin-top: 3px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 220px;
  }

  .dt-type-label {
    font-size: 12.5px;
    color: #334155;
    font-weight: 700;
  }

  .dt-subject {
    font-size: 11px;
    color: #64748b;
    margin-top: 2px;
    max-width: 150px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .dt-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 11px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 800;
    border: 1px solid;
    white-space: nowrap;
  }

  .dt-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }

  .dt-uploader-name {
    font-size: 12.5px;
    font-weight: 800;
    color: #0f172a;
  }

  .dt-uploader-pos {
    font-size: 10.5px;
    color: #64748b;
    margin-top: 2px;
  }

  .dt-dept-badge {
    display: inline-flex;
    align-items: center;
    padding: 5px 11px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 800;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    color: #1d4ed8;
    white-space: nowrap;
  }

  .dt-date {
    font-size: 11.5px;
    color: #475569;
    white-space: nowrap;
  }

  .dt-actions {
    display: flex;
    gap: 6px;
    align-items: center;
    flex-wrap: nowrap;
  }

  .dt-btn {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 6px 11px;
    border-radius: 9px;
    font-size: 11px;
    font-weight: 800;
    cursor: pointer;
    border: 1px solid;
    transition: all 0.15s;
    white-space: nowrap;
    background: #ffffff;
  }

  .dt-btn:disabled {
    opacity: .55;
    cursor: not-allowed;
  }

  .dt-btn-preview {
    background: #eff6ff;
    border-color: #bfdbfe;
    color: #1d4ed8;
  }

  .dt-btn-preview:hover:not(:disabled) {
    background: #dbeafe;
  }

  .dt-btn-download {
    background: #ecfdf5;
    border-color: #bbf7d0;
    color: #15803d;
  }

  .dt-btn-download:hover:not(:disabled) {
    background: #dcfce7;
  }

  .dt-btn-history {
    background: #f8fafc;
    border-color: #cbd5e1;
    color: #334155;
  }

  .dt-btn-history:hover:not(:disabled) {
    background: #f1f5f9;
  }

  .dt-btn-edit {
    background: #fff7ed;
    border-color: #fed7aa;
    color: #c2410c;
  }

  .dt-btn-edit:hover:not(:disabled) {
    background: #ffedd5;
  }

  .dt-btn-delete {
    background: #fef2f2;
    border-color: #fecaca;
    color: #dc2626;
  }

  .dt-btn-delete:hover:not(:disabled) {
    background: #fee2e2;
  }

  .dt-empty-state {
    padding: 56px 24px;
    text-align: center;
    background: #ffffff;
  }

  .dt-empty-icon {
    font-size: 40px;
    margin-bottom: 14px;
  }

  .dt-empty-title {
    font-size: 17px;
    font-weight: 900;
    color: #0f172a;
    margin-bottom: 6px;
  }

  .dt-empty-sub {
    font-size: 13px;
    color: #64748b;
  }
`;

const STYLE_ID = "__dt_styles_light_v1__";

const injectStyles = () => {
  if (document.getElementById(STYLE_ID)) return;

  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = TABLE_CSS;
  document.head.appendChild(el);
};

  const DocumentTable = ({
    documents = [],
    onEdit,
    onDelete,
    onViewHistory,
    onApprove,
    onReject,
    deletingId = null,
    currentUserRole = "staff",
  }) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [previewMimeType, setPreviewMimeType] = useState("");
  const [previewLoadingId, setPreviewLoadingId] = useState(null);

  useEffect(() => {
    injectStyles();
  }, []);

  const role = String(currentUserRole || "staff")
  .trim()
  .toLowerCase()
  .replace(/[\s-]/g, "_");

  const isExecutive = role === "executive" || role === "admin";

  const canApprove =
    isExecutive ||
    role === "dept_head" ||
    role === "department_head";

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const closePreview = () => {
    setPreviewOpen(false);
    setPreviewDoc(null);
    setPreviewMimeType("");

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl("");
    }
  };

  const handlePreview = async (doc) => {
    try {
      setPreviewLoadingId(doc.id);

      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        setPreviewUrl("");
      }

      const blob = await getDocumentBlob(doc.id);
      const url = URL.createObjectURL(blob);

      setPreviewDoc(doc);
      setPreviewMimeType(blob.type || "");
      setPreviewUrl(url);
      setPreviewOpen(true);
    } catch (error) {
      alert(error?.response?.data?.message || "Failed to open document preview.");
    } finally {
      setPreviewLoadingId(null);
    }
  };

  if (!documents.length) {
    return (
      <>
        <div className="dt-empty-state">
          <div className="dt-empty-icon">📭</div>
          <div className="dt-empty-title">No documents found</div>
          <div className="dt-empty-sub">
            No documents match the selected filters.
          </div>
        </div>

        <DocumentPreviewModal
          open={previewOpen}
          document={previewDoc}
          previewUrl={previewUrl}
          mimeType={previewMimeType}
          onClose={closePreview}
        />
      </>
    );
  }

  return (
    <>
      <div className="dt-wrap">
        <table className="dt-table">
          <thead>
            <tr>
              <th>Document</th>
              <th>Type</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Uploader</th>
              <th>Department</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {documents.map((doc, idx) => {
              const createdAt = doc.created_at || doc.createdAt;
              const priorityStyle = getPriorityStyle(doc.priority || "");
              const statusStyle = getStatusStyle(doc.status || "");

              return (
                <tr
                  key={doc.id}
                  className="dt-row"
                  style={{ animationDelay: `${idx * 0.04}s` }}
                >
                  <td className="dt-cell">
                    <div className="dt-doc-title">{doc.title}</div>
                    <div className="dt-doc-filename">{doc.file_name}</div>
                    <div className="dt-doc-folder">
                      📁 {doc.folder_path || "Uploads/Documents"}
                    </div>
                  </td>

                  <td className="dt-cell">
                    <div className="dt-type-label">{getDocType(doc)}</div>
                    {doc.subject && (
                      <div className="dt-subject">{doc.subject}</div>
                    )}
                  </td>

                  <td className="dt-cell">
                    <span
                      className="dt-badge"
                      style={{
                        background: priorityStyle.bg,
                        borderColor: priorityStyle.border,
                        color: priorityStyle.color,
                      }}
                    >
                      <span>{priorityStyle.icon}</span>
                      {doc.priority || "Normal"}
                    </span>
                  </td>

                  <td className="dt-cell">
                    <span
                      className="dt-badge"
                      style={{
                        background: statusStyle.bg,
                        borderColor: statusStyle.border,
                        color: statusStyle.color,
                      }}
                    >
                      <span
                        className="dt-status-dot"
                        style={{ background: statusStyle.dot }}
                      />
                      {doc.status || "Pending"}
                    </span>
                  </td>

                  <td className="dt-cell">
                    <div className="dt-uploader-name">{getUploader(doc)}</div>
                    <div className="dt-uploader-pos">{doc.position || "—"}</div>
                  </td>

                  <td className="dt-cell">
                    <span className="dt-dept-badge">
                      {getDocDepartment(doc)}
                    </span>
                  </td>

                  <td className="dt-cell">
                    <div className="dt-date">
                      {createdAt
                        ? new Date(createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "—"}
                    </div>

                    <div className="dt-date" style={{ marginTop: 2 }}>
                      {createdAt
                        ? new Date(createdAt).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : ""}
                    </div>
                  </td>

                  <td className="dt-cell">
                    <div className="dt-actions">
                      <button
                        className="dt-btn dt-btn-preview"
                        onClick={() => handlePreview(doc)}
                        disabled={previewLoadingId === doc.id}
                      >
                        {previewLoadingId === doc.id ? "⏳" : "👁"}{" "}
                        {previewLoadingId === doc.id ? "Loading" : "View"}
                      </button>

                      <button
                        className="dt-btn dt-btn-download"
                        onClick={() => downloadDocumentFile(doc.id, doc.file_name)}
                      >
                        ⬇ DL
                      </button>

                      {isExecutive && (
                        <>
                          <button
                            className="dt-btn dt-btn-history"
                            onClick={() => onViewHistory && onViewHistory(doc)}
                          >
                            🕘
                          </button>

                          <button
                            className="dt-btn dt-btn-edit"
                            onClick={() => onEdit && onEdit(doc)}
                          >
                            ✏
                          </button>

                          <button
                            className="dt-btn dt-btn-delete"
                            onClick={() => onDelete && onDelete(doc.id)}
                            disabled={deletingId === doc.id}
                          >
                            {deletingId === doc.id ? "⏳" : "🗑"}
                          </button>
                        </>
                         )}
                        {canApprove && String(doc.status || "").toLowerCase() === "pending" && (
                            <>
                              <button
                                className="dt-btn dt-btn-download"
                                onClick={() => onApprove && onApprove(doc)}
                              >
                                ✓ Approve
                              </button>

                              <button
                                className="dt-btn dt-btn-delete"
                                onClick={() => onReject && onReject(doc)}
                              >
                                ✕ Reject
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

      <DocumentPreviewModal
        open={previewOpen}
        document={previewDoc}
        previewUrl={previewUrl}
        mimeType={previewMimeType}
        onClose={closePreview}
      />
    </>
  );
};

export default DocumentTable;