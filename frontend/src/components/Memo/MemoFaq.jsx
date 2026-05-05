import { useState } from "react";

/* ═══════════════════════════════════════════════════════════════
   MemoFaq.jsx — Nepal Life Insurance · Memo Workflow Help Center
   Theme: Formal Corporate · Times New Roman · White Background
   ═══════════════════════════════════════════════════════════════ */

const FAQS = [
  {
    q: "Who can create a memo?",
    a: "Any staff member with an active account may create a memo. The person who creates the memo is designated as the 'Maker.' The Maker is responsible for completing all official memo fields and constructing the approval pipeline before submission.",
  },
  {
    q: "What is the difference between a Checker and an Approver?",
    a: "A Checker reviews the memo for completeness, accuracy, and correctness. Between one and six Checkers may be assigned. An Approver is the final decision-maker — they either approve the memo (rendering it an official record) or veto it (returning it to the Maker). Between one and two Approvers may be assigned.",
  },
  {
    q: "What happens when a memo is Reverted?",
    a: "A Checker may revert a memo back to the Maker for correction. The Maker will find the memo in their 'Returned To Me' section. The Maker may then revise the memo content and resubmit, which restarts the workflow from Checker 1.",
  },
  {
    q: "What does Veto mean?",
    a: "Only an Approver may veto a memo. Veto signifies that the Approver has rejected the memo outright. The memo is returned to the Maker with remarks. The Maker must revise and resubmit to restart the full workflow.",
  },
  {
    q: "Can I edit a memo after submitting it?",
    a: "No. Once a memo is submitted, it enters the approval workflow and cannot be edited unless it is reverted or vetoed back to the Maker. Once a memo reaches Approved status, it becomes a final, immutable record.",
  },
  {
    q: "What does 'Active With' mean in the Register table?",
    a: "'Active With' displays the name and role of the staff member who currently holds the memo in their queue. This indicates precisely where the memo stands in the workflow and who must take the next action.",
  },
  {
    q: "How do I digitally sign my action?",
    a: "When reviewing a memo, tick the 'Digitally sign this action' checkbox before clicking Approve, Revert, or Veto. A signature hash is generated and recorded in the audit trail for compliance and accountability purposes.",
  },
  {
    q: "Can an Executive see all approved memos?",
    a: "Yes. Users with an Executive or Admin role have access to an 'Executive / Admin Approved Records' section in the Register, which displays all organisation-wide approved memos regardless of department.",
  },
  {
    q: "What are the Priority levels?",
    a: "There are four priority levels: Low (routine matters with no urgency), Normal (standard memos), High (important matters requiring prompt attention), and Urgent (time-critical memos requiring immediate review). Priority is visible to all reviewers in the workflow.",
  },
  {
    q: "How do I print or export a memo?",
    a: "Open a memo in detail view and click the 'Print' button. The browser print dialog will open displaying the official memo format. Workflow panels and navigation elements are automatically hidden in print view for a clean official output.",
  },
];

const STATUS_ITEMS = [
  { color: "#1a3a8f", bg: "#e8edf8", label: "Active",   desc: "Currently assigned to a reviewer for action" },
  { color: "#b45309", bg: "#fffbeb", label: "Pending",  desc: "Waiting in queue, not yet actioned" },
  { color: "#15803d", bg: "#f0fdf4", label: "Approved", desc: "Final approved status — memo is official" },
  { color: "#b91c1c", bg: "#fef2f2", label: "Vetoed",   desc: "Rejected by Approver, returned to Maker" },
  { color: "#b45309", bg: "#fffbeb", label: "Reverted", desc: "Sent back to Maker for revision by Checker" },
  { color: "#6b7280", bg: "#f9fafb", label: "Skipped",  desc: "Step bypassed in the pipeline" },
];

const PRIORITY_ITEMS = [
  { color: "#15803d", bg: "#f0fdf4", label: "Low",    desc: "Routine matter, no urgency" },
  { color: "#1a3a8f", bg: "#e8edf8", label: "Normal", desc: "Standard memo" },
  { color: "#b91c1c", bg: "#fef2f2", label: "High",   desc: "Requires prompt attention" },
  { color: "#7f1d1d", bg: "#fef2f2", label: "Urgent", desc: "Time-critical — act immediately" },
];

const STEPS = [
  { step: "1", title: "Open the Create Memo tab",          color: "#1a3a8f", body: "Click 'Create Memo' in the header navigation. The official memo form will be displayed." },
  { step: "2", title: "Fill in the Memo Fields (Step 1)",  color: "#1a3a8f", body: "Complete all required fields: To, Subject, Purpose, Details, and Recommendation. Use the live preview on the right to see the official memo format as you type." },
  { step: "3", title: "Build the Approval Pipeline (Step 2)", color: "#15803d", body: "Click 'Continue to Approval Pipeline.' Search for staff members and assign them as Checkers (1–6) or Approvers (1–2). Drag rows to set the review order." },
  { step: "4", title: "Submit the Memo",                   color: "#15803d", body: "Click 'Submit Official Memo.' The memo enters the workflow and is immediately assigned to Checker 1. A Memo Number will confirm successful submission." },
  { step: "5", title: "Track in the Register",             color: "#b45309", body: "Navigate to the Register tab. View assigned, created, returned, and approved memos. Use the search box to filter by subject, number, status, or maker name." },
  { step: "6", title: "Review and Take Action",            color: "#b91c1c", body: "When a memo is assigned to you, click 'Review.' Read the official memo, add remarks, optionally sign digitally, then Approve, Revert, or Veto as appropriate." },
];

const FaqItem = ({ q, a, index }) => {
  const [open, setOpen] = useState(false);

  return (
    <div style={{
      borderRadius: 6,
      border: `1px solid ${open ? "rgba(26,58,143,0.25)" : "#e5e7eb"}`,
      background: open ? "#f8faff" : "#ffffff",
      overflow: "hidden",
      transition: "all 0.15s ease",
    }}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "13px 16px",
          border: "none",
          background: "transparent",
          cursor: "pointer",
          textAlign: "left",
          font: "inherit",
        }}
      >
        <span style={{
          width: 24,
          height: 24,
          borderRadius: 4,
          background: open ? "#1a3a8f" : "#e8edf8",
          color: open ? "#fff" : "#1a3a8f",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 11,
          fontWeight: 800,
          flexShrink: 0,
          transition: "all 0.15s ease",
          fontFamily: "var(--font-body, sans-serif)",
        }}>
          {index + 1}
        </span>
        <span style={{
          flex: 1,
          fontSize: 14,
          fontWeight: 600,
          color: open ? "#1a3a8f" : "#0f1e3d",
          lineHeight: 1.45,
          fontFamily: "Times New Roman, Georgia, serif",
        }}>
          {q}
        </span>
        <span style={{
          fontSize: 13,
          color: open ? "#1a3a8f" : "#9ca3af",
          transform: open ? "rotate(180deg)" : "none",
          transition: "transform 0.15s ease",
          fontWeight: 700,
          flexShrink: 0,
        }}>▾</span>
      </button>

      {open && (
        <div style={{
          padding: "0 16px 14px 52px",
          fontSize: 14,
          color: "#374151",
          lineHeight: 1.75,
          fontFamily: "Times New Roman, Georgia, serif",
        }}>
          {a}
        </div>
      )}
    </div>
  );
};

const Section = ({ title, subtitle, accentColor = "#1a3a8f", children }) => (
  <div style={{ marginBottom: 28 }}>
    <div style={{ marginBottom: 14 }}>
      <div style={{
        display: "inline-block",
        color: "#b91c1c",
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        marginBottom: 4,
        fontFamily: "var(--font-body, sans-serif)",
      }}>
        {subtitle}
      </div>
      <h2 style={{
        margin: 0,
        fontFamily: "Times New Roman, Georgia, serif",
        fontSize: 20,
        fontWeight: "normal",
        color: "#0f1e3d",
        letterSpacing: "0.01em",
        borderBottom: `2px solid ${accentColor}`,
        paddingBottom: 8,
      }}>
        {title}
      </h2>
    </div>
    {children}
  </div>
);

const DiagramCard = ({ title, children, accentColor = "#1a3a8f" }) => (
  <div style={{
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderLeft: `3px solid ${accentColor}`,
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 14,
  }}>
    <div style={{
      padding: "10px 16px",
      background: "#f9fafb",
      borderBottom: "1px solid #e5e7eb",
    }}>
      <span style={{
        fontSize: 10,
        fontWeight: 700,
        color: "#6b7280",
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        fontFamily: "var(--font-body, sans-serif)",
      }}>
        {title}
      </span>
    </div>
    <div style={{ padding: 20 }}>{children}</div>
  </div>
);

/* ── Workflow Diagram ──────────────────────────────────────────── */
const WorkflowDiagram = () => (
  <svg viewBox="0 0 760 160" xmlns="http://www.w3.org/2000/svg"
    style={{ width: "100%", maxHeight: 160, display: "block" }}>
    <defs>
      <marker id="arr" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto">
        <polygon points="0 0, 7 2.5, 0 5" fill="#9ca3af" />
      </marker>
      <marker id="arrRed" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto">
        <polygon points="0 0, 7 2.5, 0 5" fill="#b91c1c" />
      </marker>
      <marker id="arrAmber" markerWidth="7" markerHeight="5" refX="7" refY="2.5" orient="auto">
        <polygon points="0 0, 7 2.5, 0 5" fill="#b45309" />
      </marker>
    </defs>

    {/* Arrows */}
    <line x1="108" y1="80" x2="155" y2="80" stroke="#9ca3af" strokeWidth="1.5" markerEnd="url(#arr)" />
    <line x1="263" y1="80" x2="310" y2="80" stroke="#9ca3af" strokeWidth="1.5" markerEnd="url(#arr)" />
    <line x1="418" y1="80" x2="465" y2="80" stroke="#9ca3af" strokeWidth="1.5" markerEnd="url(#arr)" />
    <line x1="573" y1="80" x2="620" y2="80" stroke="#9ca3af" strokeWidth="1.5" markerEnd="url(#arr)" />

    {/* Revert arc */}
    <path d="M 310 62 Q 312 28 250 28 Q 200 28 160 28 Q 130 28 108 55"
      stroke="#b45309" strokeWidth="1.5" strokeDasharray="5,3" fill="none" markerEnd="url(#arrAmber)" />
    <text x="220" y="22" textAnchor="middle" fill="#b45309" fontSize="9"
      fontWeight="700" fontFamily="Times New Roman, serif">REVERT</text>

    {/* Veto arc */}
    <path d="M 465 98 Q 467 138 360 138 Q 250 138 155 138 Q 125 138 108 108"
      stroke="#b91c1c" strokeWidth="1.5" strokeDasharray="5,3" fill="none" markerEnd="url(#arrRed)" />
    <text x="310" y="150" textAnchor="middle" fill="#b91c1c" fontSize="9"
      fontWeight="700" fontFamily="Times New Roman, serif">VETO — Returns to Maker</text>

    {/* Nodes */}
    {[
      { x: 8,   label: "MAKER",    sub: "Creates memo",  color: "#0f1e3d" },
      { x: 157, label: "CHECKER",  sub: "1–6 reviewers", color: "#1a3a8f" },
      { x: 312, label: "APPROVER", sub: "1–2 approvers", color: "#15803d" },
      { x: 467, label: "APPROVED", sub: "Final record",  color: "#166534" },
    ].map((n) => (
      <g key={n.label}>
        <rect x={n.x} y={48} width={100} height={64} rx={6} fill={n.color} />
        <text x={n.x + 50} y={73} textAnchor="middle" fill="white" fontSize={11}
          fontWeight="700" fontFamily="Times New Roman, serif">{n.label}</text>
        <text x={n.x + 50} y={90} textAnchor="middle" fill="rgba(255,255,255,0.7)"
          fontSize={9} fontFamily="sans-serif">{n.sub}</text>
        <text x={n.x + 50} y={104} textAnchor="middle" fill="rgba(255,255,255,0.55)"
          fontSize={8.5} fontFamily="sans-serif">Approve / {n.label === "APPROVER" ? "Veto" : "Revert"}</text>
      </g>
    ))}

    {/* Archive */}
    <rect x="622" y="55" width="90" height="50" rx="5" fill="none"
      stroke="#d1d5db" strokeWidth="1.5" strokeDasharray="4,3" />
    <text x="667" y="78" textAnchor="middle" fill="#6b7280" fontSize={10}
      fontWeight="700" fontFamily="Times New Roman, serif">ARCHIVE</text>
    <text x="667" y="94" textAnchor="middle" fill="#9ca3af" fontSize={8.5}
      fontFamily="sans-serif">Published</text>
  </svg>
);

const MemoFaq = () => (
  <div style={{ fontFamily: "Times New Roman, Georgia, serif", maxWidth: 900, margin: "0 auto" }}>

    {/* ── Page Header ─────────────────────────────────────────── */}
    <div style={{
      padding: "22px 28px",
      background: "#0f1e3d",
      borderRadius: 8,
      marginBottom: 28,
      borderLeft: "4px solid #b91c1c",
    }}>
      <div style={{
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: "rgba(255,255,255,0.5)",
        marginBottom: 6,
        fontFamily: "sans-serif",
      }}>
        Help Center · Nepal Life Insurance Co. Ltd.
      </div>
      <h1 style={{
        margin: "0 0 6px",
        fontFamily: "Times New Roman, Georgia, serif",
        fontSize: "clamp(20px, 3vw, 26px)",
        fontWeight: "normal",
        color: "#ffffff",
        letterSpacing: "0.01em",
      }}>
        Memo Workflow Reference Guide
      </h1>
      <p style={{
        margin: 0,
        color: "rgba(255,255,255,0.60)",
        fontSize: 14,
        lineHeight: 1.65,
        maxWidth: 580,
      }}>
        A comprehensive reference for creating, reviewing, approving, and archiving
        official internal memoranda through the Nepal Life Insurance memo system.
      </p>
    </div>

    {/* ── Workflow Diagram ──────────────────────────────────── */}
    <Section title="End-to-End Workflow" subtitle="Process Overview">
      <DiagramCard title="Memo Lifecycle — From Creation to Archive">
        <WorkflowDiagram />
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          gap: 8,
          marginTop: 16,
        }}>
          {[
            { color: "#0f1e3d", label: "Maker",      desc: "Creates memo and builds pipeline" },
            { color: "#1a3a8f", label: "Checker(s)", desc: "Reviews — up to 6 in sequence" },
            { color: "#15803d", label: "Approver(s)", desc: "Final decision — up to 2" },
            { color: "#166534", label: "Approved",    desc: "Finalised, immutable record" },
          ].map((item) => (
            <div key={item.label} style={{
              display: "flex",
              gap: 8,
              alignItems: "flex-start",
              padding: "9px 11px",
              background: "#f9fafb",
              borderRadius: 6,
              border: "1px solid #e5e7eb",
            }}>
              <span style={{
                width: 10, height: 10, borderRadius: 2,
                background: item.color, flexShrink: 0, marginTop: 4,
              }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#0f1e3d", marginBottom: 2, fontFamily: "Times New Roman, serif" }}>
                  {item.label}
                </div>
                <div style={{ fontSize: 11.5, color: "#6b7280", lineHeight: 1.45, fontFamily: "sans-serif" }}>
                  {item.desc}
                </div>
              </div>
            </div>
          ))}
        </div>
      </DiagramCard>
    </Section>

    {/* ── Pipeline Rules ────────────────────────────────────── */}
    <Section title="Approval Pipeline Rules" subtitle="Workflow Design" accentColor="#15803d">
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {[
          {
            color: "#1a3a8f",
            bg: "#e8edf8",
            label: "Checkers",
            rules: [
              "Minimum 1 — Maximum 6",
              "Must appear before all Approvers",
              "May Approve (pass forward) or Revert",
              "Cannot Veto a memo",
            ],
          },
          {
            color: "#15803d",
            bg: "#f0fdf4",
            label: "Approvers",
            rules: [
              "Minimum 1 — Maximum 2",
              "Always appear after all Checkers",
              "May Approve or Veto the memo",
              "Only Approvers hold Veto power",
            ],
          },
        ].map((item) => (
          <div key={item.label} style={{
            padding: "14px 16px",
            background: item.bg,
            border: `1px solid rgba(0,0,0,0.07)`,
            borderLeft: `3px solid ${item.color}`,
            borderRadius: 6,
          }}>
            <div style={{
              fontSize: 11,
              fontWeight: 800,
              color: item.color,
              marginBottom: 8,
              textTransform: "uppercase",
              letterSpacing: "0.08em",
              fontFamily: "sans-serif",
            }}>
              {item.label}
            </div>
            <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: "#374151", lineHeight: 1.8, fontFamily: "Times New Roman, serif" }}>
              {item.rules.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </Section>

    {/* ── Resubmission ─────────────────────────────────────── */}
    <Section title="Revision and Resubmission" subtitle="When a Memo Returns" accentColor="#b45309">
      <div style={{
        padding: "14px 16px",
        background: "#fffbeb",
        border: "1px solid rgba(180,83,9,0.15)",
        borderLeft: "3px solid #b45309",
        borderRadius: 6,
        fontSize: 14,
        color: "#374151",
        lineHeight: 1.75,
        fontFamily: "Times New Roman, serif",
      }}>
        When your memo is reverted or vetoed, it will appear in{" "}
        <strong style={{ color: "#b45309" }}>Returned To Me</strong>.{" "}
        You may edit the Subject, Type, Priority, Body, and add a resubmission note.
        Clicking <strong>Resubmit Memo</strong> restarts the full approval pipeline
        from Checker 1. All remarks explaining corrections are recorded in the audit trail.
      </div>
    </Section>

    {/* ── Status Reference ─────────────────────────────────── */}
    <Section title="Status Reference" subtitle="Memo States">
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
        gap: 8,
      }}>
        {STATUS_ITEMS.map((item) => (
          <div key={item.label} style={{
            padding: "11px 14px",
            background: "#fff",
            borderRadius: 6,
            border: "1px solid #e5e7eb",
            display: "flex",
            alignItems: "flex-start",
            gap: 10,
          }}>
            <span style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              padding: "2px 8px",
              borderRadius: 4,
              background: item.bg,
              color: item.color,
              fontSize: 10,
              fontWeight: 800,
              flexShrink: 0,
              whiteSpace: "nowrap",
              textTransform: "uppercase",
              letterSpacing: "0.06em",
              fontFamily: "sans-serif",
            }}>
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: item.color }} />
              {item.label}
            </span>
            <span style={{ fontSize: 12.5, color: "#374151", lineHeight: 1.5, fontFamily: "Times New Roman, serif" }}>
              {item.desc}
            </span>
          </div>
        ))}
      </div>
    </Section>

    {/* ── Priority Reference ────────────────────────────────── */}
    <Section title="Priority Levels" subtitle="Memo Urgency" accentColor="#b91c1c">
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(170px, 1fr))",
        gap: 8,
      }}>
        {PRIORITY_ITEMS.map((item) => (
          <div key={item.label} style={{
            padding: "12px 14px",
            background: item.bg,
            borderRadius: 6,
            border: `1px solid rgba(0,0,0,0.06)`,
            borderLeft: `3px solid ${item.color}`,
          }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: item.color, marginBottom: 3, fontFamily: "Times New Roman, serif" }}>
              {item.label}
            </div>
            <div style={{ fontSize: 12.5, color: "#374151", fontFamily: "Times New Roman, serif" }}>{item.desc}</div>
          </div>
        ))}
      </div>
    </Section>

    {/* ── Step-by-step Guide ────────────────────────────────── */}
    <Section title="Step-by-Step User Guide" subtitle="How To Use" accentColor="#1a3a8f">
      <div style={{ display: "grid", gap: 8 }}>
        {STEPS.map((item) => (
          <div key={item.step} style={{
            display: "flex",
            gap: 14,
            padding: "13px 16px",
            background: "#fff",
            borderRadius: 6,
            border: "1px solid #e5e7eb",
            alignItems: "flex-start",
          }}>
            <div style={{
              width: 30, height: 30,
              borderRadius: 4,
              background: item.color,
              color: "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 13,
              fontWeight: 900,
              flexShrink: 0,
              fontFamily: "sans-serif",
            }}>
              {item.step}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#0f1e3d", marginBottom: 4, fontFamily: "Times New Roman, serif" }}>
                {item.title}
              </div>
              <div style={{ fontSize: 13.5, color: "#4b5563", lineHeight: 1.65, fontFamily: "Times New Roman, serif" }}>
                {item.body}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Section>

    {/* ── FAQ ──────────────────────────────────────────────── */}
    <Section title="Frequently Asked Questions" subtitle="FAQ">
      <div style={{ display: "grid", gap: 7 }}>
        {FAQS.map((item, i) => (
          <FaqItem key={i} q={item.q} a={item.a} index={i} />
        ))}
      </div>
    </Section>

    {/* ── Footer ───────────────────────────────────────────── */}
    <div style={{
      textAlign: "center",
      padding: "18px",
      background: "#f9fafb",
      borderRadius: 6,
      border: "1px solid #e5e7eb",
    }}>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#0f1e3d", marginBottom: 3, fontFamily: "Times New Roman, serif" }}>
        Nepal Life Insurance Co. Ltd.
      </div>
      <div style={{ fontSize: 12, color: "#9ca3af", fontFamily: "sans-serif" }}>
        Internal Memo Management System · For support, contact IT Helpdesk
      </div>
    </div>
  </div>
);

export default MemoFaq;