import { useEffect, useMemo, useState } from "react";
import ReactDOM from "react-dom";

const isImageFile = (fileName = "", mimeType = "") => {
  const lower = fileName.toLowerCase();

  return (
    mimeType.startsWith("image/") ||
    [".png", ".jpg", ".jpeg", ".gif", ".webp", ".bmp", ".svg"].some((ext) =>
      lower.endsWith(ext)
    )
  );
};

const isPdfFile = (fileName = "", mimeType = "") => {
  const lower = fileName.toLowerCase();

  return mimeType === "application/pdf" || lower.endsWith(".pdf");
};

const formatDateTime = (value) => {
  if (!value) return "—";

  const d = new Date(value);

  if (isNaN(d.getTime())) return "—";

  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatFileSize = (bytes) => {
  const n = Number(bytes || 0);

  if (!n) return "—";
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;

  return `${(n / 1024 / 1024).toFixed(2)} MB`;
};

const getFileTypeLabel = (fileName = "", mimeType = "") => {
  if (isPdfFile(fileName, mimeType)) return "PDF Document";
  if (isImageFile(fileName, mimeType)) return "Image";

  return mimeType || "Unknown";
};

const getFileIcon = (fileName = "", mimeType = "") => {
  if (isPdfFile(fileName, mimeType)) return "📕";
  if (isImageFile(fileName, mimeType)) return "🖼️";

  return "📄";
};

const STYLE_ID = "__dpm_styles_light_v1__";

const MODAL_CSS = `
  #dpm-root {
    position: fixed !important;
    inset: 0 !important;
    z-index: 2147483647 !important;
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(12px);
    overflow: hidden;
  }

  .dpm-shell {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background: #f8fafc;
    font-family: Arial, sans-serif;
  }

  .dpm-bar {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 14px 22px;
    background: #ffffff;
    border-bottom: 1px solid #e2e8f0;
    box-shadow: 0 2px 12px rgba(15, 23, 42, 0.06);
  }

  .dpm-bar-icon {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: #eff6ff;
    border: 1px solid #bfdbfe;
    color: #1d4ed8;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
  }

  .dpm-bar-info {
    flex: 1;
    min-width: 0;
  }

  .dpm-bar-title {
    font-weight: 800;
    font-size: 15px;
    color: #0f172a;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dpm-bar-sub {
    font-size: 12px;
    color: #64748b;
    margin-top: 2px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .dpm-type-pill {
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
    color: #15803d;
    white-space: nowrap;
  }

  .dpm-bar-actions {
    display: flex;
    gap: 8px;
    align-items: center;
  }

  .dpm-btn-icon,
  .dpm-close {
    border-radius: 10px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #334155;
    cursor: pointer;
    transition: 0.15s;
  }
  .dpm-close{
    background: #d81010;
    border-color: #f87171;
    border: 1px solid #cbd5e1;
    color: #334155;
    cursor: pointer;
    transition: 0.15s;
  }
  .dpm-btn-icon {
    width: 36px;
    height: 36px;
    font-size: 14px;
  }

  .dpm-btn-icon:hover,
  .dpm-close:hover {
    background: #f1f5f9;
  }

  .dpm-btn-icon.active {
    background: #dbeafe;
    border-color: #93c5fd;
    color: #1d4ed8;
  }

  .dpm-close {
    padding: 8px 16px;
    font-size: 12px;
    font-weight: 700;
  }

  .dpm-body {
    flex: 1;
    display: grid;
    grid-template-columns: 1fr 340px;
    min-height: 0;
    overflow: hidden;
  }

  .dpm-preview {
    position: relative;
    background: #f1f5f9;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }

  .dpm-pdf-wrap {
    position: absolute;
    inset: 14px;
    border-radius: 14px;
    overflow: hidden;
    background: #ffffff;
    box-shadow: 0 18px 50px rgba(15, 23, 42, 0.14);
  }

  .dpm-pdf-wrap iframe {
    width: 100%;
    height: 100%;
    border: none;
    background: #ffffff;
  }

  .dpm-img-wrap {
    max-width: 100%;
    max-height: 100%;
    padding: 30px;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .dpm-img-wrap img {
    max-width: 100%;
    max-height: calc(100vh - 120px);
    object-fit: contain;
    border-radius: 14px;
    background: #ffffff;
    box-shadow: 0 18px 50px rgba(15, 23, 42, 0.18);
  }

  .dpm-loader,
  .dpm-no-preview {
    text-align: center;
    color: #334155;
    padding: 32px;
  }

  .dpm-loader-ring {
    width: 34px;
    height: 34px;
    border: 3px solid #dbeafe;
    border-top-color: #2563eb;
    border-radius: 50%;
    margin: 0 auto 14px;
    animation: dpm-spin .8s linear infinite;
  }

  @keyframes dpm-spin {
    to {
      transform: rotate(360deg);
    }
  }

  .dpm-loader-text {
    font-size: 13px;
    color: #64748b;
  }

  .dpm-no-preview-icon {
    font-size: 42px;
    margin-bottom: 12px;
  }

  .dpm-no-preview h3 {
    color: #0f172a;
    font-size: 18px;
    margin-bottom: 6px;
  }

  .dpm-no-preview p {
    color: #64748b;
    font-size: 13px;
  }

  .dpm-side {
    background: #ffffff;
    border-left: 1px solid #e2e8f0;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .dpm-side-header {
    padding: 16px;
    border-bottom: 1px solid #e2e8f0;
    background: #f8fafc;
  }

  .dpm-side-title {
    font-size: 11px;
    font-weight: 800;
    letter-spacing: .1em;
    text-transform: uppercase;
    color: #334155;
    margin-bottom: 10px;
  }

  .dpm-count-badge {
    margin-left: 6px;
    background: #dbeafe;
    color: #1d4ed8;
    border-radius: 999px;
    padding: 2px 7px;
    font-size: 10px;
  }

  .dpm-search-wrap {
    position: relative;
  }

  .dpm-search-icon {
    position: absolute;
    left: 10px;
    top: 50%;
    transform: translateY(-50%);
    font-size: 12px;
    color: #94a3b8;
  }

  .dpm-search {
    width: 100%;
    box-sizing: border-box;
    border: 1px solid #cbd5e1;
    border-radius: 10px;
    padding: 9px 12px 9px 32px;
    background: #ffffff;
    color: #0f172a;
    outline: none;
    font-size: 12px;
  }

  .dpm-search:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, .12);
  }

  .dpm-filter-tabs {
    display: flex;
    gap: 5px;
    margin-top: 10px;
    flex-wrap: wrap;
  }

  .dpm-filter-tab {
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 700;
    cursor: pointer;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #475569;
  }

  .dpm-filter-tab.active {
    background: #dcfce7;
    border-color: #86efac;
    color: #15803d;
  }

  .dpm-side-body {
    flex: 1;
    overflow-y: auto;
    padding: 14px;
  }

  .dpm-section-label {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: .09em;
    text-transform: uppercase;
    color: #64748b;
    padding: 12px 0 7px;
  }

  .dpm-section-label:first-child {
    padding-top: 0;
  }

  .dpm-row {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 11px 13px;
    margin-bottom: 8px;
    box-shadow: 0 1px 4px rgba(15, 23, 42, .04);
  }

  .dpm-row-key {
    font-size: 10px;
    font-weight: 800;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: #64748b;
    margin-bottom: 4px;
  }

  .dpm-row-val {
    font-size: 13px;
    color: #0f172a;
    word-break: break-word;
    line-height: 1.45;
  }

  .dpm-row-val.highlight {
    color: #1d4ed8;
    font-weight: 700;
  }

  .dpm-empty-filter {
    text-align: center;
    padding: 26px 14px;
    color: #64748b;
    font-size: 13px;
  }

  @media (max-width: 860px) {
    .dpm-body {
      grid-template-columns: 1fr;
      grid-template-rows: 1fr 42vh;
    }

    .dpm-side {
      border-left: none;
      border-top: 1px solid #e2e8f0;
    }
  }
`;

const injectStyles = () => {
  if (document.getElementById(STYLE_ID)) return;

  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = MODAL_CSS;
  document.head.appendChild(el);
};

const CATEGORIES = {
  Identity: [
    "Title",
    "Document Type",
    "Department",
    "Uploader",
    "Uploader Email",
    "Position",
  ],
  Classification: [
    "Priority",
    "Status",
    "Letter Type",
    "Subject",
    "Document Date",
  ],
  Reference: [
    "Fiscal Year",
    "Reference Number",
    "Tags",
    "Folder",
    "Uploaded",
    "Document ID",
  ],
  File: ["File Name", "File Type", "File Size"],
};

const DocumentPreviewModal = ({
  open,
  document: doc,
  previewUrl,
  mimeType = "",
  onClose,
}) => {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [sidebarVisible, setSidebarVisible] = useState(true);

  useEffect(() => {
    injectStyles();
  }, []);

  useEffect(() => {
    if (!open) return;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handler = (e) => {
      if (e.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setSearch("");
      setActiveCategory("All");
    }
  }, [open]);

  const fileName = doc?.file_name || doc?.fileName || "";
  const title = doc?.title || "Document Preview";
  const icon = getFileIcon(fileName, mimeType);
  const typeLabel = getFileTypeLabel(fileName, mimeType);
  const createdAt = doc?.created_at || doc?.createdAt;

  const dept =
    doc?.department?.name ||
    doc?.departmentName ||
    doc?.department_name ||
    "—";

  const allDetails = useMemo(() => {
    if (!doc) return [];

    return [
      { k: "Title", v: title, category: "Identity" },
      {
        k: "Document Type",
        v: doc.document_type || doc.documentType || "—",
        category: "Identity",
      },
      { k: "Department", v: dept, category: "Identity" },
      {
        k: "Uploader",
        v: doc.uploader_name || doc.uploaderName || "—",
        category: "Identity",
      },
      {
        k: "Uploader Email",
        v: doc.uploader_email || doc.uploaderEmail || "—",
        category: "Identity",
      },
      { k: "Position", v: doc.position || "—", category: "Identity" },

      { k: "Priority", v: doc.priority || "—", category: "Classification" },
      { k: "Status", v: doc.status || "—", category: "Classification" },
      {
        k: "Letter Type",
        v: doc.letter_type || doc.letterType || "—",
        category: "Classification",
      },
      { k: "Subject", v: doc.subject || "—", category: "Classification" },
      {
        k: "Document Date",
        v: formatDateTime(doc.document_date || doc.documentDate),
        category: "Classification",
      },

      {
        k: "Fiscal Year",
        v: doc.fiscal_year || doc.fiscalYear || "—",
        category: "Reference",
      },
      {
        k: "Reference Number",
        v: doc.reference_number || doc.referenceNumber || "—",
        category: "Reference",
      },
      { k: "Tags", v: doc.tags || "—", category: "Reference" },
      {
        k: "Folder",
        v: doc.folder_path || doc.folderPath || "—",
        category: "Reference",
      },
      { k: "Uploaded", v: formatDateTime(createdAt), category: "Reference" },
      {
        k: "Document ID",
        v: String(doc.id ?? "—"),
        category: "Reference",
      },

      { k: "File Name", v: fileName || "—", category: "File" },
      { k: "File Type", v: typeLabel, category: "File" },
      {
        k: "File Size",
        v: formatFileSize(doc.file_size || doc.fileSize),
        category: "File",
      },
    ];
  }, [doc, title, dept, createdAt, fileName, typeLabel]);

  const filteredDetails = useMemo(() => {
    return allDetails.filter((item) => {
      const matchesCategory =
        activeCategory === "All" || item.category === activeCategory;

      const q = search.trim().toLowerCase();

      const matchesSearch =
        !q ||
        item.k.toLowerCase().includes(q) ||
        String(item.v).toLowerCase().includes(q);

      return matchesCategory && matchesSearch;
    });
  }, [allDetails, search, activeCategory]);

  const groupedDetails = useMemo(() => {
    if (activeCategory !== "All") return { [activeCategory]: filteredDetails };

    const groups = {};

    filteredDetails.forEach((item) => {
      if (!groups[item.category]) groups[item.category] = [];
      groups[item.category].push(item);
    });

    return groups;
  }, [filteredDetails, activeCategory]);

  const categories = ["All", ...Object.keys(CATEGORIES)];

  if (!open || !doc) return null;

  const renderPreview = () => {
    if (!previewUrl) {
      return (
        <div className="dpm-loader">
          <div className="dpm-loader-ring" />
          <div className="dpm-loader-text">Loading preview…</div>
        </div>
      );
    }

    if (isImageFile(fileName, mimeType)) {
      return (
        <div className="dpm-img-wrap">
          <img src={previewUrl} alt={title} />
        </div>
      );
    }

    if (isPdfFile(fileName, mimeType)) {
      return (
        <div className="dpm-pdf-wrap">
          <iframe
            src={`${previewUrl}#toolbar=1&navpanes=0&scrollbar=1`}
            title={title}
          />
        </div>
      );
    }

    return (
      <div className="dpm-no-preview">
        <div className="dpm-no-preview-icon">📦</div>
        <h3>Preview unavailable</h3>
        <p>This file type cannot be previewed here.</p>
      </div>
    );
  };

  return ReactDOM.createPortal(
    <div id="dpm-root" onClick={(e) => e.target.id === "dpm-root" && onClose()}>
      <div className="dpm-shell">
        <div className="dpm-bar">
          
          <div className="dpm-bar-icon">{icon}</div>

          <div className="dpm-bar-info">
            <div className="dpm-bar-title">{title}</div>
            <div className="dpm-bar-sub">{fileName || "No file name"}</div>
          </div>

          <span className="dpm-type-pill">{typeLabel}</span>

          <div className="dpm-bar-actions">
            <button
              type="button"
              className={`dpm-btn-icon ${sidebarVisible ? "active" : ""}`}
              onClick={() => setSidebarVisible((v) => !v)}
              title="Toggle details panel"
            >
              ☰
            </button>

            <button type="button" className="dpm-close" onClick={onClose}>
              X Close
            </button>
          </div>
        </div>

        <div
          className="dpm-body"
          style={{ gridTemplateColumns: sidebarVisible ? "1fr 340px" : "1fr" }}
        >
          <div className="dpm-preview">{renderPreview()}</div>

          {sidebarVisible && (
            <div className="dpm-side">
              <div className="dpm-side-header">
                <div className="dpm-side-title">
                  Document Details
                  <span className="dpm-count-badge">{filteredDetails.length}</span>
                </div>

                <div className="dpm-search-wrap">
                  <span className="dpm-search-icon">🔍</span>
                  <input
                    className="dpm-search"
                    placeholder="Filter fields…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <div className="dpm-filter-tabs">
                  {categories.map((cat) => (
                    <button
                      type="button"
                      key={cat}
                      className={`dpm-filter-tab ${
                        activeCategory === cat ? "active" : ""
                      }`}
                      onClick={() => setActiveCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="dpm-side-body">
                {filteredDetails.length === 0 ? (
                  <div className="dpm-empty-filter">
                    <div style={{ fontSize: 24, marginBottom: 8 }}>🔍</div>
                    No fields match "{search}"
                  </div>
                ) : (
                  Object.entries(groupedDetails).map(([group, items]) => (
                    <div key={group}>
                      {activeCategory === "All" && (
                        <div className="dpm-section-label">{group}</div>
                      )}

                      {items.map(({ k, v }) => (
                        <div className="dpm-row" key={k}>
                          <div className="dpm-row-key">{k}</div>
                          <div
                            className={`dpm-row-val ${
                              v !== "—" &&
                              search &&
                              String(v)
                                .toLowerCase()
                                .includes(search.toLowerCase())
                                ? "highlight"
                                : ""
                            }`}
                          >
                            {v}
                          </div>
                        </div>
                      ))}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

export default DocumentPreviewModal;