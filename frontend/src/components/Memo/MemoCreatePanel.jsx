import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import MemoPipelineBuilder from "./MemoPipelineBuilder";
import {
  validateMemoWorkflow,
  buildWorkflowStepsPayload,
} from "../../utils/memoWorkflowValidation";
import { createMemo, searchMemoUsers } from "../../api/memoService";

/* ── Constants ─────────────────────────────────────────────────── */
const MEMO_TYPES = [
  "General", "Policy", "Finance", "HR",
  "Compliance", "IT", "Operations", "Approval",
];

const PRIORITIES = ["Low", "Normal", "High", "Urgent"];

const initialForm = {
  memoType:       "General",
  priority:       "Normal",
  to:             "",
  through:        "",
  fromDepartment: "",
  referenceNo:    "",
  subject:        "",
  purpose:        "",
  background:     "",
  details:        "",
  recommendation: "",
  requestedAction: "",
  attachmentNote:  "",
};

/* ── User helpers ──────────────────────────────────────────────── */
const getEffectiveUser  = (user) => user?.user ?? user;
const getUserId         = (user) =>
  Number(user?.id) || Number(user?.userId) || Number(user?.UserId) ||
  Number(user?.nameIdentifier) || Number(user?.nameid) || 0;
const getDepartmentName = (user) => {
  const d = user?.department;
  if (!d) return "";
  if (typeof d === "string") return d;
  return d?.name || d?.code || "";
};
const getDepartmentId   = (user) => {
  const d = user?.department;
  return Number(user?.departmentId || user?.department_id || d?.id || d?.departmentId || 0) || null;
};
const getFullName       = (user) =>
  user?.fullName || user?.full_name || user?.name || user?.email || "Current User";

/* ── Build memo body ───────────────────────────────────────────── */
const buildOfficialMemoBody = ({ form, makerUser }) => {
  const lines = [
    "OFFICIAL MEMO",
    "",
    `To: ${form.to}`,
    form.through ? `Through: ${form.through}` : null,
    `From: ${makerUser.fullName}`,
    form.fromDepartment ? `Department: ${form.fromDepartment}` : null,
    form.referenceNo ? `Reference No.: ${form.referenceNo}` : null,
    `Date: ${new Date().toLocaleDateString()}`,
    `Memo Type: ${form.memoType}`,
    `Priority: ${form.priority}`,
    "",
    `Subject: ${form.subject}`,
    "",
    "1. Purpose",
    form.purpose,
    "",
    "2. Background / Context",
    form.background || "N/A",
    "",
    "3. Details",
    form.details,
    "",
    "4. Recommendation / Proposal",
    form.recommendation,
    "",
    "5. Requested Action / Decision Required",
    form.requestedAction || "For review and approval.",
    "",
    "6. Attachments / Supporting Notes",
    form.attachmentNote || "N/A",
  ];
  return lines.filter((l) => l !== null).join("\n");
};

/* ── Validation ────────────────────────────────────────────────── */
const validateOfficialMemo = (form) => {
  if (!form.to.trim())             return { valid: false, message: "Please enter memo recipient (To field)." };
  if (!form.subject.trim())        return { valid: false, message: "Please enter memo subject." };
  if (!form.purpose.trim())        return { valid: false, message: "Please enter memo purpose." };
  if (!form.details.trim())        return { valid: false, message: "Please enter memo details." };
  if (!form.recommendation.trim()) return { valid: false, message: "Please enter recommendation / proposal." };
  return { valid: true, message: "" };
};

/* ── Sub-components ────────────────────────────────────────────── */
const Field = ({ label, required, children, hint }) => (
  <div className="form-row">
    <label>
      {label} {required && <span className="required-star">*</span>}
    </label>
    {children}
    {hint && <small className="memo-field-hint">{hint}</small>}
  </div>
);

const StepPill = ({ active, done, number, label, onClick }) => (
  <button
    type="button"
    className={`memo-step-pill${active ? " active" : ""}${done ? " done" : ""}`}
    onClick={onClick}
  >
    <span>{done ? "✓" : number}</span>
    {label}
  </button>
);

/* ═══════════════════════════════════════════════════════════════ */
const MemoCreatePanel = ({ onMemoCreated }) => {
  const { user }        = useAuth();
  const effectiveUser   = getEffectiveUser(user);

  const makerUser = {
    id:           getUserId(effectiveUser),
    fullName:     getFullName(effectiveUser),
    email:        effectiveUser?.email || "",
    department:   getDepartmentName(effectiveUser),
    departmentId: getDepartmentId(effectiveUser),
  };

  const [form, setForm]               = useState({ ...initialForm, fromDepartment: makerUser.department });
  const [pipelineSteps, setPipelineSteps] = useState([]);
  const [submitting, setSubmitting]   = useState(false);
  const [alert, setAlert]             = useState({ type: "", message: "" });
  const [users, setUsers]             = useState([]);
  const [step, setStep]               = useState(1);

  const bodyPreview        = useMemo(() => buildOfficialMemoBody({ form, makerUser }), [form, makerUser.fullName]);
  const workflowValidation = useMemo(() => validateMemoWorkflow(pipelineSteps), [pipelineSteps]);

  const loadUsers = async (query = "") => {
    try {
      const data = await searchMemoUsers(query);
      setUsers(Array.isArray(data) ? data : []);
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    }
  };

  useEffect(() => { loadUsers(); }, []);

  const updateForm = (field, value) => {
    setAlert({ type: "", message: "" });
    setForm((c) => ({ ...c, [field]: value }));
  };

  const resetForm = () => {
    setForm({ ...initialForm, fromDepartment: makerUser.department });
    setPipelineSteps([]);
    setAlert({ type: "", message: "" });
    setStep(1);
  };

  const goNext = () => {
    const v = validateOfficialMemo(form);
    if (!v.valid) { setAlert({ type: "error", message: v.message }); setStep(1); return; }
    setAlert({ type: "", message: "" });
    setStep(2);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!makerUser.id) {
      setAlert({ type: "error", message: "Unable to identify the logged-in user. Please log in again." });
      return;
    }

    const fv = validateOfficialMemo(form);
    if (!fv.valid) { setAlert({ type: "error", message: fv.message }); setStep(1); return; }

    if (!workflowValidation.valid) {
      setAlert({ type: "error", message: workflowValidation.message }); setStep(2); return;
    }

    const payload = {
      subject:         form.subject.trim(),
      memoType:        form.memoType,
      departmentId:    makerUser.departmentId,
      priority:        form.priority,
      body:            bodyPreview,
      createdByUserId: makerUser.id,
      workflowSteps:   buildWorkflowStepsPayload({ makerUserId: makerUser.id, pipelineSteps }),
    };

    try {
      setSubmitting(true);
      const result = await createMemo(payload);
      setAlert({
        type: "success",
        message: `Memo submitted successfully. Memo No: ${result.memoNumber || result.memoId || ""}`,
      });
      resetForm();
      onMemoCreated?.();
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {alert.message && (
        <div className={`memo-alert ${alert.type}`}>{alert.message}</div>
      )}

      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="memo-create-hero">
        <div>
          <p className="memo-kicker">Official Memorandum</p>
          <h2>Prepare Memo in Corporate Format</h2>
          <p>
            Complete the official fields, build an approval pipeline of
            1–6 Checkers and 1–2 Approvers, then submit for controlled review.
          </p>
        </div>
        <div className="memo-maker-chip">
          <span>Maker</span>
          <strong>{makerUser.fullName}</strong>
          {makerUser.department && <small>{makerUser.department}</small>}
        </div>
      </div>

      {/* ── Stepper ──────────────────────────────────────────── */}
      <div className="memo-stepper">
        <StepPill
          active={step === 1}
          done={step > 1}
          number="1"
          label="Memo Content"
          onClick={() => setStep(1)}
        />
        <div className="memo-step-line" />
        <StepPill
          active={step === 2}
          done={false}
          number="2"
          label="Approval Pipeline"
          onClick={goNext}
        />
      </div>

      <form onSubmit={handleSubmit}>
        {/* ── Step 1: Memo Form ─────────────────────────────── */}
        {step === 1 && (
          <div className="memo-create-grid">
            <section className="memo-card official-form-card">
              <div className="memo-card-title-row">
                <div>
                  <h2>Memo Fields</h2>
                  <p>Keep content clear, formal, and decision-focused.</p>
                </div>
              </div>

              <div className="memo-form">
                <div className="memo-form-grid two">
                  <Field label="To" required>
                    <input
                      value={form.to}
                      onChange={(e) => updateForm("to", e.target.value)}
                      placeholder="Recipient, committee, department, or management"
                      maxLength={180}
                    />
                  </Field>
                  <Field label="Through">
                    <input
                      value={form.through}
                      onChange={(e) => updateForm("through", e.target.value)}
                      placeholder="Optional reporting route"
                      maxLength={180}
                    />
                  </Field>
                </div>

                <div className="memo-form-grid three">
                  <Field label="Memo Type">
                    <select value={form.memoType} onChange={(e) => updateForm("memoType", e.target.value)}>
                      {MEMO_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </Field>
                  <Field label="Priority">
                    <select value={form.priority} onChange={(e) => updateForm("priority", e.target.value)}>
                      {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </Field>
                  <Field label="Reference No.">
                    <input
                      value={form.referenceNo}
                      onChange={(e) => updateForm("referenceNo", e.target.value)}
                      placeholder="Optional"
                      maxLength={60}
                    />
                  </Field>
                </div>

                <Field label="Department / From">
                  <input
                    value={form.fromDepartment}
                    onChange={(e) => updateForm("fromDepartment", e.target.value)}
                    placeholder="Issuing department"
                    maxLength={120}
                  />
                </Field>

                <Field label="Subject" required>
                  <input
                    value={form.subject}
                    onChange={(e) => updateForm("subject", e.target.value)}
                    placeholder="Clear and concise subject line"
                    maxLength={200}
                  />
                </Field>

                <Field label="Purpose" required hint="State the objective of this memo.">
                  <textarea
                    className="memo-small-textarea"
                    value={form.purpose}
                    onChange={(e) => updateForm("purpose", e.target.value)}
                    placeholder="Why is this memo being submitted?"
                    maxLength={700}
                  />
                </Field>

                <Field label="Background / Context" hint="Optional policy reference, incident, or business need.">
                  <textarea
                    className="memo-small-textarea"
                    value={form.background}
                    onChange={(e) => updateForm("background", e.target.value)}
                    placeholder="Add relevant background information..."
                    maxLength={1200}
                  />
                </Field>

                <Field label="Details" required>
                  <textarea
                    value={form.details}
                    onChange={(e) => updateForm("details", e.target.value)}
                    placeholder="Write the main memo details..."
                    maxLength={3000}
                  />
                </Field>

                <Field label="Recommendation / Proposal" required>
                  <textarea
                    className="memo-small-textarea"
                    value={form.recommendation}
                    onChange={(e) => updateForm("recommendation", e.target.value)}
                    placeholder="Write your recommendation, proposal, or conclusion..."
                    maxLength={1200}
                  />
                </Field>

                <Field label="Requested Action / Decision Required">
                  <textarea
                    className="memo-small-textarea"
                    value={form.requestedAction}
                    onChange={(e) => updateForm("requestedAction", e.target.value)}
                    placeholder="e.g. Approval requested for..."
                    maxLength={900}
                  />
                </Field>

                <Field label="Attachments / Supporting Notes">
                  <input
                    value={form.attachmentNote}
                    onChange={(e) => updateForm("attachmentNote", e.target.value)}
                    placeholder="List attachment names or write N/A"
                    maxLength={200}
                  />
                </Field>

                <div className="memo-actions">
                  <button type="button" className="memo-submit" onClick={goNext}>
                    Continue to Approval Pipeline →
                  </button>
                  <button type="button" className="memo-reset" onClick={resetForm}>
                    Reset Form
                  </button>
                </div>
              </div>

            </section>

            {/* ── Paper Preview ─────────────────────────────── */}
            <aside className="memo-paper-preview-wrap">
              <div className="memo-paper sticky">
                <div className="memo-paper-brand">
                  <div>
                    <strong>NEPAL<b>LIFE</b></strong>
                    <span>Insurance Co. Ltd.</span>
                  </div>
                  <p>Official Internal Memo</p>
                </div>

                <div className="memo-paper-title">Memorandum</div>

{/* 
                <div className="memo-paper-subject">
                  <span>Subject</span>
                  <strong>{form.subject || "Memo subject will appear here"}</strong>
                </div> */}

                <pre className="memo-paper-body">{bodyPreview}</pre>
              </div>
            </aside>
          </div>
        )}

        {/* ── Step 2: Pipeline Builder ──────────────────────── */}
        {step === 2 && (
          <section className="memo-card">
            <MemoPipelineBuilder
              users={users}
              makerUserId={makerUser.id}
              pipelineSteps={pipelineSteps}
              setPipelineSteps={setPipelineSteps}
            />

            <div className="memo-actions memo-submit-bar">
              <button
                type="submit"
                className="memo-submit"
                disabled={submitting || !workflowValidation.valid}
              >
                {submitting ? "Submitting Memo..." : "Submit Official Memo"}
              </button>
              <button type="button" className="memo-reset" onClick={() => setStep(1)}>
                ← Back to Memo Content
              </button>
              <button type="button" className="memo-reset" onClick={resetForm}>
                Reset All
              </button>
            </div>
          </section>
        )}
      </form>
    </>
  );
};

export default MemoCreatePanel;