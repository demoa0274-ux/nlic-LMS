import { useEffect, useMemo, useRef, useState } from "react";
import { getDepartments } from "../../api/departmentApi";
import { useAuth } from "../../context/AuthContext";

/* ─── helpers ─────────────────────────────────────────── */

const getPositionLabel = (roleValue) => {
  const role = String(roleValue || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]/g, "_");

  if (role === "executive" || role === "admin") return "Executive";
  if (role === "dept_head") return "Department Head";
  if (role === "unit_head") return "Unit Head";

  return "Staff";
};

/* ─── constants ───────────────────────────────────────── */

const ALLOWED_TYPES = [
  ".pdf",
  ".doc",
  ".docx",
  ".xls",
  ".xlsx",
  ".png",
  ".jpg",
  ".jpeg",
];

const DOCUMENT_TYPES = [
  "Policy Document",
  "Circular",
  "Memo",
  "Letter",
  "Report",
  "Claim Document",
  "Branch Notice",
  "Finance Document",
  "HR Document",
  "Legal Document",
  "Operational Document",
  "Other",
];

const PRIORITIES = ["Normal", "Confidential", "Important", "Very Important"];
const STATUSES = ["Pending", "Received", "Processed", "Approved", "Archived"];

const STEPS = [
  { num: 1, label: "Identity", desc: "Who's submitting" },
  { num: 2, label: "Document", desc: "What's being uploaded" },
  { num: 3, label: "Metadata", desc: "Classification & review" },
];

/* ─── css ─────────────────────────────────────────────── */

const FORM_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=DM+Sans:wght@400;500;600&display=swap');

  .uf-root {
    font-family: Arial, sans-serif;
    color: #0f172a;
  }

  .uf-collapsed {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    flex-wrap: wrap;
  }

  .uf-collapsed-text h3 {
    font-weight: 900;
    font-size: 16px;
    color: #0f172a;
    margin-bottom: 4px;
  }

  .uf-collapsed-text p {
    font-size: 13px;
    color: #64748b;
  }

  .uf-open-btn,
  .uf-btn-primary {
    background: #2563eb;
    border: 1px solid #2563eb;
    color: #ffffff;
  }

  .uf-open-btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 10px 20px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 800;
    cursor: pointer;
    transition: all 0.18s;
  }

  .uf-open-btn:hover,
  .uf-btn-primary:hover:not(:disabled) {
    background: #1d4ed8;
  }

  .uf-steps {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 8px;
    margin-bottom: 24px;
  }

  .uf-step {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 12px 14px;
    border-radius: 14px;
    border: 1px solid #e2e8f0;
    background: #ffffff;
  }

  .uf-step.active {
    background: #eff6ff;
    border-color: #bfdbfe;
  }

  .uf-step.done {
    background: #ecfdf5;
    border-color: #bbf7d0;
  }

  .uf-step-num {
    width: 28px;
    height: 28px;
    border-radius: 999px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 900;
    background: #f1f5f9;
    color: #475569;
    border: 1px solid #e2e8f0;
  }

  .uf-step.active .uf-step-num {
    background: #2563eb;
    border-color: #2563eb;
    color: #ffffff;
  }

  .uf-step.done .uf-step-num {
    background: #16a34a;
    border-color: #16a34a;
    color: #ffffff;
  }

  .uf-step-label {
    font-size: 12px;
    font-weight: 900;
    color: #0f172a;
  }

  .uf-step-desc {
    font-size: 11px;
    color: #64748b;
    margin-top: 1px;
  }

  .uf-error {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 11px 16px;
    border-radius: 12px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    color: #b91c1c;
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 20px;
  }

  .uf-grid {
    display: grid;
    gap: 16px;
    grid-template-columns: 1fr 1fr;
  }

  .uf-full {
    grid-column: 1 / -1;
  }

  .uf-banner {
    grid-column: 1 / -1;
    padding: 14px 16px;
    border-radius: 14px;
    display: flex;
    align-items: flex-start;
    gap: 10px;
  }

  .uf-banner-1 {
    background: #eff6ff;
    border: 1px solid #bfdbfe;
  }

  .uf-banner-2 {
    background: #ecfdf5;
    border: 1px solid #bbf7d0;
  }

  .uf-banner-3 {
    background: #fef2f2;
    border: 1px solid #fecaca;
  }

  .uf-banner-icon {
    font-size: 18px;
    flex-shrink: 0;
    margin-top: 1px;
  }

  .uf-banner-title {
    font-size: 13px;
    font-weight: 900;
    color: #0f172a;
    margin-bottom: 3px;
  }

  .uf-banner-sub {
    font-size: 12px;
    color: #64748b;
    line-height: 1.5;
  }

  .uf-label {
    display: block;
    font-size: 11px;
    font-weight: 900;
    letter-spacing: .06em;
    text-transform: uppercase;
    color: #475569;
    margin-bottom: 7px;
  }

  .uf-input {
    width: 100%;
    box-sizing: border-box;
    background: #ffffff;
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    padding: 11px 13px;
    font-size: 13px;
    color: #0f172a;
    outline: none;
    transition: all .16s;
  }

  .uf-input::placeholder {
    color: #94a3b8;
  }

  .uf-input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, .12);
  }

  .uf-input:disabled,
  .uf-input[readonly] {
    cursor: not-allowed;
    background: #f8fafc;
    color: #64748b;
  }

  .uf-textarea {
    resize: vertical;
    min-height: 110px;
    line-height: 1.55;
  }

  .uf-file-hint {
    font-size: 11px;
    color: #64748b;
    margin-top: 6px;
  }

  .uf-info-box,
  .uf-summary {
    grid-column: 1 / -1;
    background: #f8fafc;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 13px 15px;
    font-size: 13px;
    color: #475569;
  }

  .uf-summary-title {
    font-size: 12px;
    font-weight: 900;
    letter-spacing: .08em;
    text-transform: uppercase;
    color: #0f172a;
    margin-bottom: 12px;
  }

  .uf-summary-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .uf-summary-item {
    font-size: 13px;
    color: #475569;
  }

  .uf-summary-item strong {
    color: #0f172a;
    font-weight: 900;
  }

  .uf-actions {
    display: flex;
    gap: 10px;
    margin-top: 22px;
    flex-wrap: wrap;
    align-items: center;
  }

  .uf-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 10px 20px;
    border-radius: 12px;
    font-size: 13px;
    font-weight: 900;
    cursor: pointer;
    transition: all .16s;
    border: 1px solid;
  }

  .uf-btn:disabled {
    opacity: .55;
    cursor: not-allowed;
  }

  .uf-btn-secondary {
    background: #ffffff;
    border-color: #cbd5e1;
    color: #334155;
  }

  .uf-btn-secondary:hover:not(:disabled) {
    background: #f8fafc;
  }

  .uf-btn-danger {
    background: #fef2f2;
    border-color: #fecaca;
    color: #dc2626;
  }

  .uf-btn-danger:hover:not(:disabled) {
    background: #fee2e2;
  }

  @media (max-width: 620px) {
    .uf-grid {
      grid-template-columns: 1fr;
    }

    .uf-steps {
      grid-template-columns: 1fr;
    }

    .uf-summary-grid {
      grid-template-columns: 1fr;
    }
  }
`;

const STYLE_ID = "__uf_styles_light_v1__";

const injectStyles = () => {
  if (document.getElementById(STYLE_ID)) return;

  const el = document.createElement("style");
  el.id = STYLE_ID;
  el.textContent = FORM_CSS;
  document.head.appendChild(el);
};

/* ─── component ───────────────────────────────────────── */

const EMPTY_FORM = {
  title: "",
  document_type: "",
  description: "",
  uploader_name: "",
  uploader_email: "",
  position: "",
  department_id: "",
  letter_type: "",
  subject: "",
  document_date: "",
  priority: "Normal",
  status: "Pending",
  fiscal_year: "",
  reference_number: "",
  tags: "",
};

const DocumentUploadForm = ({
  onSubmit,
  initialData = null,
  loading = false,
  onCancelEdit,
}) => {
  useEffect(() => {
    injectStyles();
  }, []);

  const auth = useAuth();
  const currentUser = auth?.user || {};
  const roleValue = currentUser?.role || auth?.role || "";
  const normalizedRole = String(roleValue)
    .trim()
    .toLowerCase()
    .replace(/[\s-]/g, "_");

  const canSetStatus =
  normalizedRole === "executive" ||
  normalizedRole === "admin" ||
  normalizedRole === "dept_head" ||
  normalizedRole === "department_head";

  const isExecutive = normalizedRole === "executive";
  const canChooseDepartment = isExecutive;

  const departmentId = currentUser?.department?.id || auth?.departmentId || "";
  const departmentName =
    currentUser?.department?.name || auth?.departmentName || "";
  const uploaderName =
    currentUser?.fullName ||
    currentUser?.full_name ||
    currentUser?.name ||
    "";
  const uploaderEmail = currentUser?.email || "";
  const uploaderPosition = getPositionLabel(roleValue);

  const uploaderNameRef = useRef(uploaderName);
  const uploaderEmailRef = useRef(uploaderEmail);
  const uploaderPositionRef = useRef(uploaderPosition);
  const departmentIdRef = useRef(departmentId);

  uploaderNameRef.current = uploaderName;
  uploaderEmailRef.current = uploaderEmail;
  uploaderPositionRef.current = uploaderPosition;
  departmentIdRef.current = departmentId;

  const [departments, setDepartments] = useState([]);
  const [error, setError] = useState("");
  const [isOpen, setIsOpen] = useState(Boolean(initialData));
  const [step, setStep] = useState(1);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    uploader_name: uploaderName,
    uploader_email: uploaderEmail,
    position: uploaderPosition,
    department_id: String(departmentId || ""),
  }));
  const submitRequestedRef = useRef(false);
  useEffect(() => {
    if (canChooseDepartment) {
      getDepartments()
        .then((data) => setDepartments(Array.isArray(data) ? data : []))
        .catch(() => setDepartments([]));
    }
  }, [canChooseDepartment]);

  useEffect(() => {
    const ud = uploaderNameRef.current;
    const ue = uploaderEmailRef.current;
    const up = uploaderPositionRef.current;
    const did = departmentIdRef.current;

    setForm({
      title: initialData?.title || "",
      document_type:
        initialData?.document_type || initialData?.documentType || "",
      description: initialData?.description || "",
      uploader_name:
        initialData?.uploader_name || initialData?.uploaderName || ud,
      uploader_email:
        initialData?.uploader_email || initialData?.uploaderEmail || ue,
      position: initialData?.position || up,
      department_id: String(
        initialData?.department_id || initialData?.departmentId || did || ""
      ),
      letter_type: initialData?.letter_type || initialData?.letterType || "",
      subject: initialData?.subject || "",
      document_date:
        (initialData?.document_date || initialData?.documentDate || "")
          ?.toString()
          ?.slice(0, 10) || "",
      priority: initialData?.priority || "Normal",
      status: initialData?.status || "Pending",
      fiscal_year: initialData?.fiscal_year || initialData?.fiscalYear || "",
      reference_number:
        initialData?.reference_number || initialData?.referenceNumber || "",
      tags: initialData?.tags || "",
    });

    setSelectedFile(null);
    setError("");
    setStep(1);

    if (initialData) setIsOpen(true);
  }, [initialData]);

  const selectedDeptLabel = useMemo(() => {
    if (!canChooseDepartment) return departmentName || "My Department";

    const sel = departments.find(
      (d) => String(d.id) === String(form.department_id)
    );

    return sel ? `${sel.name} (${sel.code})` : "";
  }, [canChooseDepartment, departmentName, departments, form.department_id]);

  const selectedDeptCode = useMemo(() => {
    if (!canChooseDepartment) return currentUser?.department?.code || "";

    const sel = departments.find(
      (d) => String(d.id) === String(form.department_id)
    );

    return sel?.code || "";
  }, [canChooseDepartment, currentUser, departments, form.department_id]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files?.[0] || null);
  };

  const resetForm = () => {
    setForm({
      ...EMPTY_FORM,
      uploader_name: uploaderNameRef.current,
      uploader_email: uploaderEmailRef.current,
      position: uploaderPositionRef.current,
      department_id: String(departmentIdRef.current || ""),
    });

    setSelectedFile(null);
    setError("");
    setStep(1);

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleCloseForm = () => {
    setIsOpen(false);
    setError("");

    if (initialData && onCancelEdit) {
      onCancelEdit();
    } else {
      resetForm();
    }
  };

  const validateStep = () => {
    if (step === 1) {
      if (!form.uploader_name.trim()) return "Uploader name is required.";
      if (!form.uploader_email.trim()) return "Uploader email is required.";
      if (!form.position.trim()) return "Position is required.";
      if (canChooseDepartment && !form.department_id)
        return "Please select a department.";
      if (!canChooseDepartment && !departmentId)
        return "Your department is missing.";
    }

    if (step === 2) {
      if (!form.title.trim()) return "Document title is required.";
      if (!form.document_type.trim()) return "Please select a document type.";
      if (!form.description.trim()) return "Please enter a description.";
      if (!initialData && !selectedFile) return "Please select a file.";
    }

    if (step === 3) {
      if (form.document_type === "Letter" && !form.subject.trim())
        return "Letter subject is required.";
      if (!form.priority.trim()) return "Priority is required.";
      if (!form.status.trim()) return "Status is required.";
    }

    return "";
  };

  const goNext = () => {
    const msg = validateStep();

    if (msg) {
      setError(msg);
      return;
    }

    setError("");
    setStep((s) => Math.min(3, s + 1));
  };

  const goBack = () => {
    setError("");
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!submitRequestedRef.current) {
    return;
  }

  submitRequestedRef.current = false;

  const msg = validateStep();

  if (msg) {
    setError(msg);
    return;
  }

  const payload = {
    title: form.title.trim(),
    document_type: form.document_type.trim(),
    description: form.description.trim(),
    uploader_name: form.uploader_name.trim(),
    uploader_email: form.uploader_email.trim().toLowerCase(),
    position: form.position.trim(),
    department_id: canChooseDepartment
      ? Number(form.department_id)
      : Number(departmentId),
    letter_type: form.letter_type || "",
    subject: form.subject || "",
    document_date: form.document_date || "",
    priority: form.priority || "Normal",
    status: canSetStatus ? form.status || "Pending" : "Pending",
    fiscal_year: form.fiscal_year || "",
    reference_number: form.reference_number || "",
    tags: form.tags || "",
    file: selectedFile || undefined,
  };

  try {
    await onSubmit(payload);

    if (initialData) {
      if (onCancelEdit) onCancelEdit();
    } else {
      resetForm();
      setIsOpen(false);
    }
  } catch (err) {
    setError(err?.response?.data?.message || "Failed to save document.");
  }
};

  const renderTypeSpecificFields = () => {
    if (form.document_type === "Letter") {
      return (
        <>
          <div className="uf-field">
            <label className="uf-label">Letter Type</label>
            <select
              name="letter_type"
              value={form.letter_type}
              onChange={handleChange}
              className="uf-input"
            >
              <option value="">Select letter type</option>
              <option value="Incoming">Incoming</option>
              <option value="Outgoing">Outgoing</option>
              <option value="Internal">Internal</option>
              <option value="Official">Official</option>
            </select>
          </div>

          <div className="uf-field">
            <label className="uf-label">Subject *</label>
            <input
              name="subject"
              value={form.subject}
              onChange={handleChange}
              className="uf-input"
              placeholder="Letter subject"
            />
          </div>

          <div className="uf-field">
            <label className="uf-label">Document Date</label>
            <input
              type="date"
              name="document_date"
              value={form.document_date}
              onChange={handleChange}
              className="uf-input"
            />
          </div>
        </>
      );
    }

    if (form.document_type === "Report") {
      return (
        <>
          <div className="uf-field">
            <label className="uf-label">Fiscal Year</label>
            <input
              name="fiscal_year"
              value={form.fiscal_year}
              onChange={handleChange}
              className="uf-input"
              placeholder="2081/82"
            />
          </div>

          <div className="uf-field">
            <label className="uf-label">Reference Number</label>
            <input
              name="reference_number"
              value={form.reference_number}
              onChange={handleChange}
              className="uf-input"
              placeholder="Report reference no."
            />
          </div>
        </>
      );
    }

    return (
      <>
        <div className="uf-field">
          <label className="uf-label">Reference Number</label>
          <input
            name="reference_number"
            value={form.reference_number}
            onChange={handleChange}
            className="uf-input"
            placeholder="Optional reference number"
          />
        </div>

        <div className="uf-field">
          <label className="uf-label">Fiscal Year</label>
          <input
            name="fiscal_year"
            value={form.fiscal_year}
            onChange={handleChange}
            className="uf-input"
            placeholder="2081/82"
          />
        </div>
      </>
    );
  };

  if (!isOpen) {
    return (
      <div className="uf-root">
        <div className="uf-collapsed">
          <div className="uf-collapsed-text">
            <h3>Document Submission</h3>
            <p>
              Upload structured documents with uploader identity, details, and
              metadata.
            </p>
          </div>

          <button
            type="button"
            className="uf-open-btn"
            onClick={() => setIsOpen(true)}
          >
            ＋ New Submission
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="uf-root">
      <div className="uf-steps">
        {STEPS.map(({ num, label, desc }) => (
          <div
            key={num}
            className={`uf-step ${
              step === num ? "active" : step > num ? "done" : ""
            }`}
          >
            <div className="uf-step-num">{step > num ? "✓" : num}</div>

            <div>
              <div className="uf-step-label">{label}</div>
              <div className="uf-step-desc">{desc}</div>
            </div>
          </div>
        ))}
      </div>

      {error && <div className="uf-error">⚠ {error}</div>}

      <form onSubmit={handleSubmit}>
        {step === 1 && (
          <div className="uf-grid">
            <div className="uf-banner uf-banner-1">
              <span className="uf-banner-icon">🪪</span>
              <div>
                <div className="uf-banner-title">
                  Stage 1 — Uploader Identity
                </div>
                <div className="uf-banner-sub">
                  Identifies who is submitting this document into the system.
                </div>
              </div>
            </div>

            <div className="uf-field">
              <label className="uf-label">Full Name</label>
              <input
                name="uploader_name"
                value={form.uploader_name}
                onChange={handleChange}
                className="uf-input"
                readOnly={!initialData}
                placeholder="Your full name"
              />
            </div>

            <div className="uf-field">
              <label className="uf-label">Email Address</label>
              <input
                type="email"
                name="uploader_email"
                value={form.uploader_email}
                onChange={handleChange}
                className="uf-input"
                readOnly={!initialData}
                placeholder="your@email.com"
              />
            </div>

            <div className="uf-field">
              <label className="uf-label">Position / Role</label>
              <input
                name="position"
                value={form.position}
                onChange={handleChange}
                className="uf-input"
                readOnly={!initialData}
                placeholder="Your position"
              />
            </div>

            {canChooseDepartment ? (
              <div className="uf-field">
                <label className="uf-label">Department</label>
                <select
                  name="department_id"
                  value={form.department_id}
                  onChange={handleChange}
                  className="uf-input"
                >
                  <option value="">Select Department</option>
                  {departments.map((dep) => (
                    <option key={dep.id} value={dep.id}>
                      {dep.name} ({dep.code})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="uf-field">
                <label className="uf-label">Department</label>
                <input
                  value={selectedDeptLabel || "My Department"}
                  className="uf-input"
                  disabled
                />
              </div>
            )}

            <div className="uf-info-box">
              <strong style={{ color: "#0f172a" }}>Upload path:</strong>{" "}
              Uploads/Documents/{selectedDeptCode || "Department"}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="uf-grid">
            <div className="uf-banner uf-banner-2">
              <span className="uf-banner-icon">📄</span>
              <div>
                <div className="uf-banner-title">
                  Stage 2 — Document Information
                </div>
                <div className="uf-banner-sub">
                  Describe the document you are uploading.
                </div>
              </div>
            </div>

            <div className="uf-field uf-full">
              <label className="uf-label">Document Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="uf-input"
                placeholder="Enter a descriptive title…"
              />
            </div>

            <div className="uf-field">
              <label className="uf-label">Document Type *</label>
              <select
                name="document_type"
                value={form.document_type}
                onChange={handleChange}
                className="uf-input"
              >
                <option value="">Select document type</option>
                {DOCUMENT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div className="uf-field">
              <label className="uf-label">File {!initialData && "*"}</label>
              <input
                ref={fileInputRef}
                id="document-file-input"
                type="file"
                onChange={handleFileChange}
                className="uf-input"
                accept={ALLOWED_TYPES.join(",")}
              />
              <div className="uf-file-hint">
                Allowed: PDF, Word, Excel, PNG, JPG · Max 10 MB
              </div>
            </div>

            <div className="uf-field uf-full">
              <label className="uf-label">Full Description *</label>
              <textarea
                name="description"
                rows={5}
                value={form.description}
                onChange={handleChange}
                className="uf-input uf-textarea"
                placeholder="Describe the purpose, content summary, and any handling notes…"
              />
            </div>

            {initialData && (
              <div className="uf-info-box">
                <strong style={{ color: "#0f172a" }}>Current file:</strong>{" "}
                {initialData.file_name || "No file"}
                <div
                  style={{
                    marginTop: 4,
                    fontSize: 11,
                    color: "#64748b",
                  }}
                >
                  Select a new file only if you want to replace it.
                </div>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="uf-grid">
            <div className="uf-banner uf-banner-3">
              <span className="uf-banner-icon">🏷</span>
              <div>
                <div className="uf-banner-title">
                  Stage 3 — Metadata & Review
                </div>
                <div className="uf-banner-sub">
                  Additional fields based on document type. Review before
                  submitting.
                </div>
              </div>
            </div>

            {renderTypeSpecificFields()}

            <div className="uf-field">
              <label className="uf-label">Priority *</label>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className="uf-input"
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {canSetStatus ? (
                <div className="uf-field">
                  <label className="uf-label">Status *</label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="uf-input"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="uf-field">
                  <label className="uf-label">Status</label>
                  <input className="uf-input" value="Pending Approval" disabled />
                </div>
              )}

            <div className="uf-field uf-full">
              <label className="uf-label">Tags</label>
              <input
                name="tags"
                value={form.tags}
                onChange={handleChange}
                className="uf-input"
                placeholder="finance, audit, board, confidential…"
              />
            </div>

            <div className="uf-summary">
              <div className="uf-summary-title">📋 Submission Summary</div>

              <div className="uf-summary-grid">
                {[
                  ["Title", form.title || "—"],
                  ["Type", form.document_type || "—"],
                  ["Department", selectedDeptLabel || "—"],
                  ["Uploader", form.uploader_name || "—"],
                  ["Priority", form.priority || "—"],
                  ["Status", form.status || "—"],
                ].map(([k, v]) => (
                  <div key={k} className="uf-summary-item">
                    <strong>{k}:</strong> {v}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="uf-actions">
          {step > 1 && (
            <button type="button" className="uf-btn uf-btn-secondary" onClick={goBack}>
              ← Back
            </button>
          )}

          {step < 3 ? (
            <button type="button" className="uf-btn uf-btn-primary" onClick={goNext}>
              Next →
            </button>
          ) : (
            <button
                type="submit"
                disabled={loading}
                className="uf-btn uf-btn-primary"
                onClick={() => {
                  submitRequestedRef.current = true;
                }}
              >
              {loading
                ? "⏳ Saving…"
                : initialData
                ? "✓ Update Document"
                : "✓ Submit Document"}
            </button>
          )}

          {!initialData && (
            <button type="button" className="uf-btn uf-btn-secondary" onClick={resetForm}>
              ↺ Reset
            </button>
          )}

          <button
            type="button"
            className="uf-btn uf-btn-danger"
            onClick={handleCloseForm}
            style={{ marginLeft: "auto" }}
          >
            {initialData ? "✕ Cancel Edit" : "✕ Close"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default DocumentUploadForm;