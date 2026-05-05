import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import "../../components/Memo/MemoPages.css";
import {
  approveMemo,
  getMemoById,
  resubmitMemo,
  revertMemo,
  vetoMemo,
} from "../../api/memoService";

/* ── Helpers ───────────────────────────────────────────────────── */
const getEffectiveUser = (user) => user?.user ?? user;
const getUserId        = (user) =>
  Number(user?.id) || Number(user?.userId) || Number(user?.UserId) ||
  Number(user?.nameIdentifier) || Number(user?.nameid) || 0;

const normalizeStatus = (status = "") =>
  String(status || "pending").toLowerCase().replaceAll(" ", "_");

const prettyStatus = (status = "") =>
  String(status || "Pending").replace(/([a-z])([A-Z])/g, "$1 $2");

const statusColor = {
  active:           "var(--blue)",
  approved:         "var(--green)",
  pendingapproval:  "var(--blue)",
  pending_approval: "var(--blue)",
  inreview:         "var(--blue)",
  in_review:        "var(--blue)",
  submitted:        "var(--blue)",
  draft:            "var(--muted)",
  reset:            "var(--muted-2)",
  skipped:          "var(--muted-2)",
  vetoed:           "var(--red)",
  reverted:         "var(--amber)",
  pending:          "var(--amber)",
};

const statusBg = {
  active:           "var(--blue-light)",
  approved:         "var(--green-light)",
  pendingapproval:  "var(--blue-light)",
  pending_approval: "var(--blue-light)",
  inreview:         "var(--blue-light)",
  in_review:        "var(--blue-light)",
  submitted:        "var(--blue-light)",
  draft:            "var(--surface-3)",
  reset:            "var(--surface-3)",
  skipped:          "var(--surface-3)",
  vetoed:           "var(--red-light)",
  reverted:         "var(--amber-light)",
  pending:          "var(--amber-light)",
};

const getMemoBodySections = (body = "") => {
  const sections = {};
  const lines    = String(body || "").split("\n");
  let current    = "raw";
  sections[current] = [];

  lines.forEach((line) => {
    const m = line.trim().match(/^(\d+)\.\s+(.+)$/);
    if (m) { current = m[2].toLowerCase(); sections[current] = []; return; }
    sections[current].push(line);
  });

  return {
    raw:             sections.raw?.join("\n").trim(),
    purpose:         sections.purpose?.join("\n").trim(),
    background:      sections["background / context"]?.join("\n").trim(),
    details:         sections.details?.join("\n").trim(),
    recommendation:  sections["recommendation / proposal"]?.join("\n").trim(),
    requestedAction: sections["requested action / decision required"]?.join("\n").trim(),
    attachmentNote:  sections["attachments / supporting notes"]?.join("\n").trim(),
  };
};

/* ── Timeline Step ─────────────────────────────────────────────── */
const TimelineStep = ({ step, index }) => {
  const key   = normalizeStatus(step.status);
  const color = statusColor[key] || "var(--muted-2)";
  const bg    = statusBg[key]    || "var(--surface-3)";

  return (
    <div className={`memo-timeline-item ${key}`}>
      <div className="memo-timeline-dot-wrap">
        <div className="memo-timeline-dot">{index + 1}</div>
      </div>
      <div className="memo-timeline-content">
        <strong>
          {step.role} — {step.assignedUserName || `User #${step.assignedUserId}`}
        </strong>
        {step.assignedUserEmail && (
          <p style={{ fontSize: 11.5 }}>{step.assignedUserEmail}</p>
        )}
        <div className="memo-timeline-status-row">
          <span
            className="memo-timeline-status"
            style={{ background: bg, color }}
          >
            <span style={{
              width: 5, height: 5, borderRadius: "50%",
              background: color, display: "inline-block",
            }} />
            {prettyStatus(step.status)}
          </span>
          {step.actionTimestamp && (
            <span className="memo-timeline-time">
              {new Date(step.actionTimestamp).toLocaleString("en-US", {
                month: "short", day: "numeric", year: "numeric",
                hour: "2-digit", minute: "2-digit",
              })}
            </span>
          )}
          {step.isSigned && (
            <span className="memo-signed-pill">✓ Signed</span>
          )}
        </div>
        {step.remarks && (
          <div className="tl-remark">
            <span>Remarks</span>
            <p>{step.remarks}</p>
          </div>
        )}
      </div>
    </div>
  );
};

/* ── Audit Log Panel ───────────────────────────────────────────── */
const AuditLogPanel = ({ logs = [] }) => (
  <section className="memo-card">
    <div className="memo-card-head">
      <div>
        <h2>Audit Trail</h2>
        <p>Immutable action history for this memo.</p>
      </div>
      <span className="memo-count-pill">{logs.length}</span>
    </div>

    {logs.length === 0 ? (
      <div className="memo-empty compact">No audit logs recorded yet.</div>
    ) : (
      <div className="memo-audit-list">
        {logs.map((log) => (
          <div
            className="memo-audit-item"
            key={log.memoAuditLogId || `${log.action}-${log.timestamp}`}
          >
            <div>
              <strong>
                {String(log.action || "").replace(/([a-z])([A-Z])/g, "$1 $2")}
              </strong>
              <span>
                {log.actorUserName || `User #${log.actorUserId}`} ·{" "}
                {log.timestamp ? new Date(log.timestamp).toLocaleString() : "—"}
              </span>
            </div>
            {log.remarks && <p>{log.remarks}</p>}
          </div>
        ))}
      </div>
    )}
  </section>
);

const buildResubmitFormFromMemo = (memo) => ({
  subject:      memo?.subject    || "",
  memoType:     memo?.memoType   || "General",
  departmentId: memo?.departmentId || null,
  priority:     memo?.priority   || "Normal",
  body:         memo?.body       || "",
  remarks:      "",
});

/* ═══════════════════════════════════════════════════════════════ */
const MemoDetailPanel = ({ memoId, onBack, onMemoUpdated }) => {
  const { user }        = useAuth();
  const effectiveUser   = getEffectiveUser(user);
  const userId          = getUserId(effectiveUser);

  const [memo, setMemo]               = useState(null);
  const [remarks, setRemarks]         = useState("");
  const [isSigned, setIsSigned]       = useState(false);
  const [loading, setLoading]         = useState(true);
  const [acting, setActing]           = useState(false);
  const [alert, setAlert]             = useState({ type: "", message: "" });
  const [resubmitForm, setResubmitForm] = useState(null);

  const activeStep = useMemo(
    () => memo?.workflowSteps?.find((s) => normalizeStatus(s.status) === "active"),
    [memo],
  );

  const canAct          = activeStep?.assignedUserId === userId;
  const statusKey       = normalizeStatus(memo?.currentStatus);
  const finalStatus     = statusKey === "approved";
  const returnedToMaker =
    ["reverted", "vetoed"].includes(statusKey) && memo?.createdByUserId === userId;

  const bodySections = useMemo(() => getMemoBodySections(memo?.body), [memo?.body]);

  const loadMemo = async () => {
    try {
      setLoading(true);
      const data = await getMemoById(memoId);
      setMemo(data);
      setResubmitForm((cur) => cur || buildResubmitFormFromMemo(data));
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadMemo(); }, [memoId]);

  const submitAction = async (action) => {
    if (!canAct) {
      setAlert({ type: "error", message: "This memo is not currently assigned to you." });
      return;
    }
    if ((action === "revert" || action === "veto") && !remarks.trim()) {
      setAlert({ type: "error", message: "Remarks are required for Revert or Veto actions." });
      return;
    }

    const payload = {
      userId, remarks, isSigned,
      signatureHash:     isSigned ? `SIGNED-${memoId}-${userId}-${Date.now()}` : null,
      signedAt:          isSigned ? new Date().toISOString() : null,
      signatureMetadata: isSigned ? "Frontend confirmation signature" : null,
    };

    try {
      setActing(true);
      setAlert({ type: "", message: "" });

      if (action === "approve") await approveMemo(memoId, payload);
      if (action === "revert")  await revertMemo(memoId, payload);
      if (action === "veto")    await vetoMemo(memoId, payload);

      setAlert({
        type: "success",
        message: action === "approve"
          ? "Action recorded. Memo forwarded or finalised."
          : `Memo ${action === "veto" ? "vetoed" : "reverted"} and returned to Maker.`,
      });

      setRemarks("");
      setIsSigned(false);
      await loadMemo();
      onMemoUpdated?.();
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    } finally {
      setActing(false);
    }
  };

  const submitResubmit = async () => {
    if (!returnedToMaker) return;
    if (!resubmitForm.subject.trim() || !resubmitForm.body.trim()) {
      setAlert({ type: "error", message: "Subject and memo body are required before resubmission." });
      return;
    }

    try {
      setActing(true);
      await resubmitMemo(memoId, {
        userId,
        subject:      resubmitForm.subject,
        memoType:     resubmitForm.memoType,
        departmentId: resubmitForm.departmentId,
        priority:     resubmitForm.priority,
        body:         resubmitForm.body,
        remarks:      resubmitForm.remarks || "Memo revised and resubmitted.",
      });

      setAlert({
        type: "success",
        message: "Memo resubmitted successfully. Workflow restarted from Checker 1.",
      });

      await loadMemo();
      onMemoUpdated?.();
    } catch (err) {
      setAlert({ type: "error", message: err.message });
    } finally {
      setActing(false);
    }
  };

  /* ── Loading / Not Found ─────────────────────────────────────── */
  if (loading) {
    return (
      <div className="memo-card">
        <div className="memo-empty">
          <div className="memo-loader" />
          Loading official memorandum…
        </div>
      </div>
    );
  }

  if (!memo) {
    return (
      <div className="memo-card">
        <div className="memo-empty">
          <div className="memo-empty-icon">?</div>
          Memo not found.
        </div>
      </div>
    );
  }

  return (
    <>
      {/* ── Detail Header ────────────────────────────────────── */}
      <div className="memo-detail-header memo-top-row">
        <div>
          <p className="memo-kicker">
            {finalStatus
              ? "Approved Memo Record"
              : returnedToMaker
              ? "Returned to Maker"
              : "Memo Under Review"}
          </p>
          <h1>{memo.subject}</h1>
          <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 4 }}>
            <span className="memo-no-highlight">
              {memo.memoNumber || `#${memo.memoId}`}
            </span>
            {" · "}Revision {memo.revisionNo || 1}
            {" · "}
            <span
              className="memo-status-inline"
              style={{
                background: statusBg[statusKey] || "var(--surface-3)",
                color:      statusColor[statusKey] || "var(--muted)",
              }}
            >
              {prettyStatus(memo.currentStatus)}
            </span>
          </p>
        </div>

        <div className="memo-detail-actions">
          <button
            type="button"
            className="memo-reset"
            onClick={() => window.print()}
          >
            Print
          </button>
          <button
            type="button"
            className="memo-primary-link"
            onClick={onBack}
          >
            ← Back to Register
          </button>
        </div>
      </div>

      {alert.message && (
        <div className={`memo-alert ${alert.type}`}>{alert.message}</div>
      )}

      {/* ── Resubmit Form ────────────────────────────────────── */}
      {returnedToMaker && resubmitForm && (
        <section className="memo-card memo-resubmit-card" style={{ marginBottom: 20 }}>
          <div className="memo-card-head">
            <div>
              <h2>Revise and Resubmit Memo</h2>
              <p>
                This memo was returned. Update the content below and restart
                the workflow from Checker 1.
              </p>
            </div>
          </div>

          <div className="memo-form">
            <div className="memo-form-grid three">
              <div className="form-row">
                <label>Subject</label>
                <input
                  value={resubmitForm.subject}
                  onChange={(e) => setResubmitForm((c) => ({ ...c, subject: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Memo Type</label>
                <input
                  value={resubmitForm.memoType}
                  onChange={(e) => setResubmitForm((c) => ({ ...c, memoType: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Priority</label>
                <select
                  value={resubmitForm.priority}
                  onChange={(e) => setResubmitForm((c) => ({ ...c, priority: e.target.value }))}
                >
                  {["Low", "Normal", "High", "Urgent"].map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <label>Memo Body</label>
              <textarea
                value={resubmitForm.body}
                onChange={(e) => setResubmitForm((c) => ({ ...c, body: e.target.value }))}
                style={{ minHeight: 180 }}
              />
            </div>

            <div className="form-row">
              <label>Resubmission Note</label>
              <textarea
                className="memo-small-textarea"
                value={resubmitForm.remarks}
                onChange={(e) => setResubmitForm((c) => ({ ...c, remarks: e.target.value }))}
                placeholder="Explain what was corrected or revised…"
              />
            </div>

            <div className="memo-actions">
              <button
                type="button"
                className="memo-submit"
                disabled={acting}
                onClick={submitResubmit}
              >
                {acting ? "Resubmitting…" : "Resubmit Memo"}
              </button>
            </div>
          </div>
        </section>
      )}

      {/* ── Main Detail Grid ──────────────────────────────────── */}
      <div className="memo-detail-grid official-detail-grid">

        {/* Official Paper */}
        <section className="memo-paper memo-paper-detail">
          <div className="memo-paper-brand">
            <div>
              <strong>NEPAL LIFE</strong>
              <span>Insurance Co. Ltd.</span>
            </div>
            <p>Official Internal Memo</p>
          </div>

          <div className="memo-paper-title">Memorandum</div>

          <div className="memo-paper-meta">
            <div>
              <span>Memo No.</span>
              <strong>{memo.memoNumber || `#${memo.memoId}`}</strong>
            </div>
            <div>
              <span>Date</span>
              <strong>
                {memo.createdAt ? new Date(memo.createdAt).toLocaleDateString() : "—"}
              </strong>
            </div>
            <div>
              <span>Prepared By</span>
              <strong>{memo.createdByName || `User #${memo.createdByUserId}`}</strong>
            </div>
            <div>
              <span>Priority</span>
              <strong>{memo.priority || "Normal"}</strong>
            </div>
            <div>
              <span>Type</span>
              <strong>{memo.memoType || "General"}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{prettyStatus(memo.currentStatus)}</strong>
            </div>
          </div>

          <div className="memo-paper-subject">
            <span>Subject</span>
            <strong>{memo.subject}</strong>
          </div>

          {bodySections.purpose || bodySections.details ? (
            <div className="memo-paper-sections">
              {[
                ["Purpose",                             bodySections.purpose],
                ["Background / Context",                bodySections.background],
                ["Details",                             bodySections.details],
                ["Recommendation / Proposal",           bodySections.recommendation],
                ["Requested Action / Decision Required", bodySections.requestedAction],
                ["Attachments / Supporting Notes",       bodySections.attachmentNote],
              ].map(([title, value]) =>
                value ? (
                  <section className="memo-paper-section" key={title}>
                    <h3>{title}</h3>
                    <p>{value}</p>
                  </section>
                ) : null,
              )}
            </div>
          ) : (
            <pre className="memo-paper-body">{memo.body}</pre>
          )}

          <div className="memo-paper-signature-row">
            <div>
              <span>Prepared By</span>
              <strong>{memo.createdByName || `User #${memo.createdByUserId}`}</strong>
            </div>
            <div>
              <span>Final Status</span>
              <strong>{prettyStatus(memo.currentStatus)}</strong>
            </div>
          </div>
        </section>

        {/* Side Stack */}
        <aside className="memo-side-stack">

          {/* Review Action Card */}
          <section className="memo-card">
            <h2 style={{ marginBottom: 14 }}>Review Action</h2>

            {canAct ? (
              <>
                <div className="memo-action-note">
                  This memo is assigned to you as{" "}
                  <strong>{activeStep?.role}</strong>. Review the official memo
                  and take action below.
                </div>

                <label className="memo-label" style={{ marginTop: 10 }}>Remarks</label>
                <textarea
                  className="memo-action-remarks"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add review comments or reason for action…"
                />

                <label className="memo-sign-check">
                  <input
                    type="checkbox"
                    checked={isSigned}
                    onChange={(e) => setIsSigned(e.target.checked)}
                  />
                  Digitally sign this action
                </label>

                <div className="memo-action-buttons">
                  <button
                    type="button"
                    className="memo-approve"
                    disabled={acting}
                    onClick={() => submitAction("approve")}
                  >
                    {acting ? "…" : "Approve"}
                  </button>
                  <button
                    type="button"
                    className="memo-revert"
                    disabled={acting}
                    onClick={() => submitAction("revert")}
                  >
                    Revert
                  </button>
                  {activeStep?.role === "Approver" && (
                    <button
                      type="button"
                      className="memo-veto"
                      disabled={acting}
                      onClick={() => submitAction("veto")}
                    >
                      Veto
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="memo-empty compact">
                <div className="memo-empty-icon" style={{ fontSize: 20 }}>
                  {finalStatus ? "✓" : returnedToMaker ? "↩" : "🔒"}
                </div>
                <strong style={{ color: "var(--navy)", fontSize: 13.5 }}>
                  {finalStatus
                    ? "Memo finalised and approved"
                    : returnedToMaker
                    ? "Awaiting Maker resubmission"
                    : "Not assigned to you"}
                </strong>
                <span style={{ fontSize: 12.5, textAlign: "center", color: "var(--muted)" }}>
                  {finalStatus
                    ? "This memo is finalised and published as an official record."
                    : returnedToMaker
                    ? "The Maker must revise and resubmit this memo."
                    : "This memo is not currently in your review queue."}
                </span>
              </div>
            )}
          </section>

          {/* Workflow Timeline */}
          <section className="memo-card">
            <div className="memo-card-head">
              <div>
                <h2>Workflow Timeline</h2>
                <p>{memo.workflowSteps?.length || 0} approval steps</p>
              </div>
            </div>
            <div className="memo-timeline">
              {memo.workflowSteps?.map((s, i) => (
                <TimelineStep
                  key={s.workflowStepId || `${s.assignedUserId}-${i}`}
                  step={s}
                  index={i}
                />
              ))}
            </div>
          </section>

          <AuditLogPanel logs={memo.auditLogs || []} />
        </aside>
      </div>
    </>
  );
};

export default MemoDetailPanel;