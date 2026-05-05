import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import Faq from "./MemoFaq";
import {
  getExecutiveApprovedMemos,
  getMyCreatedMemos,
  getMyPendingMemos,
  getReturnedToMakerMemos,
} from "../../api/memoService";

const getEffectiveUser = (user) => user?.user ?? user;

const getUserId = (user) =>
  Number(user?.id) ||
  Number(user?.userId) ||
  Number(user?.UserId) ||
  Number(user?.nameIdentifier) ||
  Number(user?.nameid) ||
  0;
const normalizeRole = (role) =>
  String(role?.name || role || "")
    .trim()
    .toLowerCase()
    .replaceAll(" ", "_")
    .replaceAll("-", "_");

const isExecutiveUser = (user) => {
  const role = normalizeRole(user?.role);
  return ["executive", "admin", "exec", "higher_layer", "higherlayer"].includes(role);
};

const priorityClass = (priority = "") => {
  const p = String(priority || "").toLowerCase();
  if (p === "urgent" || p === "high") return "high";
  if (p === "low") return "low";
  return "normal";
};

const normalizeStatus = (status = "") =>
  String(status || "").toLowerCase().replaceAll(" ", "_");

const isApprovedStatus = (status = "") => normalizeStatus(status) === "approved";

const isReturnedStatus = (status = "") =>
  ["reverted", "vetoed"].includes(normalizeStatus(status));

const uniqueByMemoId = (items = []) => {
  const map = new Map();
  items.forEach((memo) => { if (memo?.memoId) map.set(memo.memoId, memo); });
  return Array.from(map.values());
};

const statusLabel = (status = "") =>
  String(status || "Pending").replace(/([a-z])([A-Z])/g, "$1 $2");

/* ── Tone accent map ─────────────────────────────────────────────── */
const TONE_ACCENT = {
  blue:  "var(--blue)",
  red:   "var(--red)",
  amber: "var(--amber)",
  green: "var(--green)",
};

/* ── Memo Table ─────────────────────────────────────────────────── */
const MemoTable = ({
  title,
  description,
  memos,
  emptyText,
  actionText,
  onOpenMemo,
  tone = "blue",
}) => (
  <section className={`memo-card memo-register-section ${tone}`}>
    <div className="memo-card-head">
      <div>
        <h2 style={{ color: "var(--navy)" }}>{title}</h2>
        <p>{description}</p>
      </div>
      <span
        className="memo-count-pill"
        style={{
          background: `${TONE_ACCENT[tone]}18`,
          color: TONE_ACCENT[tone],
          border: `1px solid ${TONE_ACCENT[tone]}22`,
        }}
      >
        {memos.length}
      </span>
    </div>

    {memos.length === 0 ? (
      <div className="memo-empty compact">
        <div className="memo-empty-icon">📄</div>
        <strong style={{ color: "var(--navy)", fontSize: 13.5 }}>{emptyText}</strong>
      </div>
    ) : (
      <div className="memo-table-wrap">
        <table className="memo-table">
          <thead>
            <tr>
              <th>Memo No.</th>
              <th>Subject</th>
              <th>Type</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Active With</th>
              <th>Updated</th>
              <th style={{ textAlign: "right" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {memos.map((memo) => (
              <tr key={memo.memoId}>
                <td>
                  <span className="memo-no-cell">
                    {memo.memoNumber || `#${memo.memoId}`}
                  </span>
                </td>

                <td>
                  <strong className="memo-subject-cell">{memo.subject}</strong>
                  {memo.createdByName && (
                    <small className="memo-table-sub">
                      Maker: {memo.createdByName}
                    </small>
                  )}
                </td>

                <td>
                  <span className="memo-type-chip">
                    {memo.memoType || "General"}
                  </span>
                </td>

                <td>
                  <span className={`memo-badge ${priorityClass(memo.priority)}`}>
                    {memo.priority || "Normal"}
                  </span>
                </td>

                <td>
                  <span className={`memo-status ${normalizeStatus(memo.currentStatus)}`}>
                    {statusLabel(memo.currentStatus)}
                  </span>
                </td>

                <td style={{ color: "var(--muted)", fontSize: 12 }}>
                  {memo.activeStepUserName
                    ? `${memo.activeStepRole || ""} · ${memo.activeStepUserName}`
                    : "—"}
                </td>

                <td style={{ color: "var(--muted)", fontSize: 12 }}>
                  {memo.updatedAt || memo.createdAt
                    ? new Date(memo.updatedAt || memo.createdAt).toLocaleDateString(
                        "en-US",
                        { month: "short", day: "numeric", year: "numeric" }
                      )
                    : "—"}
                </td>

                <td style={{ textAlign: "right" }}>
                  <button
                    type="button"
                    className="memo-view-link"
                    onClick={() => onOpenMemo(memo.memoId)}
                  >
                    {actionText}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </section>
);

/* ── Main Panel ─────────────────────────────────────────────────── */
const MemoInboxPanel = ({ refreshKey, onOpenMemo, onCreateMemo }) => {
  const { user } = useAuth();
  const effectiveUser = getEffectiveUser(user);
  const userId = getUserId(effectiveUser);
  const isExecutive = isExecutiveUser(effectiveUser);

  const [assignedMemos, setAssignedMemos]         = useState([]);
  const [createdMemos, setCreatedMemos]           = useState([]);
  const [returnedMemos, setReturnedMemos]         = useState([]);
  const [executiveApprovedMemos, setExecutiveApprovedMemos] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [alert, setAlert]         = useState("");
  const [search, setSearch]       = useState("");
  const [isOpenFaq, setIsOpenFaq] = useState(false);

  useEffect(() => {
    if (!userId) return;

    const load = async () => {
      try {
        setLoading(true);
        setAlert("");

        const requests = [
          getMyPendingMemos(userId),
          getMyCreatedMemos(userId),
          getReturnedToMakerMemos(userId),
        ];

        if (isExecutive) requests.push(getExecutiveApprovedMemos());

        const results = await Promise.all(requests);

        setAssignedMemos(Array.isArray(results[0]) ? results[0] : []);
        setCreatedMemos(Array.isArray(results[1]) ? results[1] : []);
        setReturnedMemos(Array.isArray(results[2]) ? results[2] : []);
        setExecutiveApprovedMemos(Array.isArray(results[3]) ? results[3] : []);
      } catch (err) {
        setAlert(err.message);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId, isExecutive, refreshKey]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filterList = (list) => {
      if (!query) return list;
      return list.filter((memo) =>
        [memo.subject, memo.memoNumber, memo.memoType, memo.priority,
          memo.currentStatus, memo.createdByName, memo.activeStepUserName]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query))
      );
    };

    const returned = filterList(
      uniqueByMemoId([
        ...returnedMemos,
        ...createdMemos.filter((memo) => isReturnedStatus(memo.currentStatus)),
      ])
    );

    return {
      assigned: filterList(assignedMemos),
      created: filterList(createdMemos),
      returned,
      approved: filterList(
        createdMemos.filter((memo) => isApprovedStatus(memo.currentStatus))
      ),
      executiveApproved: filterList(uniqueByMemoId(executiveApprovedMemos)),
    };
  }, [assignedMemos, createdMemos, returnedMemos, executiveApprovedMemos, search]);

  const stats = [
    { label: "Assigned To Me",  value: assignedMemos.length },
    { label: "Created By Me",   value: createdMemos.length },
    { label: "Returned To Me",  value: returnedMemos.length },
    {
      label: "Approved Records",
      value: createdMemos.filter((m) => isApprovedStatus(m.currentStatus)).length,
    },
    {
      label: isExecutive ? "All Approved" : "In Progress",
      value: isExecutive
        ? executiveApprovedMemos.length
        : createdMemos.filter(
            (m) => !isApprovedStatus(m.currentStatus) && !isReturnedStatus(m.currentStatus)
          ).length,
    },
  ];

  return (
    <>
      {alert && <div className="memo-alert error">{alert}</div>}

      {/* FAQ Overlay */}
      {isOpenFaq && (
        <div className="faq-overlay" onClick={() => setIsOpenFaq(false)}>
          <div className="faq-modal" onClick={(e) => e.stopPropagation()}>
            <button className="faq-close" onClick={() => setIsOpenFaq(false)}>✕</button>
            <div className="faq-modal-body">
              <Faq />
            </div>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="memo-register-hero">
        <div>
          <p className="memo-kicker">Memo Register</p>
          <h2>
            {isExecutive
              ? "Operational & Executive Memo Records"
              : "Your Memo Workflow Desk"}
          </h2>
          <p>
            Track pending reviews, returned memos, created memos and final
            approved records from one professional register.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsOpenFaq(true)}
          className="mp-tab mp-tab--active"
        >
          How to use?
        </button>
      </section>

      {/* Stats */}
      <div className="memo-register-stats">
        <div className="memo-stats-row">
          {stats.map((stat) => (
            <div className="memo-register-stat" key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="memo-toolbar">
          <div className="memo-search-box">
            <span>⌕</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memo no., subject, status, maker..."
            />
          </div>
          <div className="mp-tabs">
            <button
              type="button"
              className="mp-tab mp-tab--active"
              onClick={onCreateMemo}
            >
              + Create Memo
            </button>
          </div>
        </div>
      </div>

      {/* Tables */}
      {loading ? (
        <section className="memo-card">
          <div className="memo-empty">
            <div className="memo-loader" />
            <span>Loading memo register…</span>
          </div>
        </section>
      ) : (
        <div className="memo-register-grid">
          <MemoTable
            title="Assigned To Me"
            description="Memos currently waiting for your checking or approval action."
            memos={filtered.assigned}
            emptyText="No memos are assigned to you right now."
            actionText="Review"
            onOpenMemo={onOpenMemo}
            tone="blue"
          />

          <MemoTable
            title="Returned To Me"
            description="Memos reverted or vetoed back for correction and resubmission."
            memos={filtered.returned}
            emptyText="No memos have been returned to you."
            actionText="Revise"
            onOpenMemo={onOpenMemo}
            tone="red"
          />

          <MemoTable
            title="Created By Me"
            description="All memos created by you across review, returned and approved states."
            memos={filtered.created}
            emptyText="You have not created any memos yet."
            actionText="View"
            onOpenMemo={onOpenMemo}
            tone="amber"
          />

          <MemoTable
            title="Approved Records"
            description="Your memos that reached final approved and published status."
            memos={filtered.approved}
            emptyText="No approved memos found yet."
            actionText="Open Record"
            onOpenMemo={onOpenMemo}
            tone="green"
          />

          {isExecutive && (
            <MemoTable
              title="Executive / Admin Approved Records"
              description="All final approved memo records across the organization."
              memos={filtered.executiveApproved}
              emptyText="No organization-wide approved memos found yet."
              actionText="View Approved Memo"
              onOpenMemo={onOpenMemo}
              tone="green"
            />
          )}
        </div>
      )}
    </>
  );
};

export default MemoInboxPanel;