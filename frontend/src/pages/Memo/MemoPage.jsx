import { useState, useEffect } from "react";
import SplitSidebarLayout from "../../components/layout/SplitSidebarLayout";
import { useAuth } from "../../context/AuthContext";
import MemoInboxPanel from "../../components/Memo/MemoInboxPanel";
import MemoCreatePanel from "../../components/Memo/MemoCreatePanel";
import MemoDetailPanel from "../../components/Memo/MemoDetailPanel";
import "../../components/Memo/MemoPipelineBuilder.css";
import "../../components/Memo/MemoPages.css";

const MEMO_NAV = [
  { path: "/dashboard", label: "Admin Dashboard" },
  { path: "/memos", label: "Memos" },
  { path: "/documents", label: "Documents" },
  { path: "/departments", label: "Departments" },
  { path: "/users", label: "Users" }
];

const MemoPage = () => {
  const { user } = useAuth();

  const [activeView, setActiveView] = useState("inbox");
  const [selectedId, setSelectedId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [isFaqOpen, setIsFaqOpen] = useState(false);

  const openInbox = () => {
    setSelectedId(null);
    setActiveView("inbox");
    setRefreshKey((k) => k + 1);
  };

  const openCreate = () => {
    setSelectedId(null);
    setActiveView("create");
  };

  const openDetail = (memoId) => {
    setSelectedId(memoId);
    setActiveView("detail");
  };

  // 🔥 Prevent background scroll when FAQ open
  useEffect(() => {
    document.body.style.overflow = isFaqOpen ? "hidden" : "auto";
  }, [isFaqOpen]);

  return (
    <SplitSidebarLayout
      user={user}
      navItems={MEMO_NAV}
      brand={{ initials: "NL", name: "Nepal Life", subtext: "Staff Portal" }}
    >
      <div className="memo-page">

        {/* HEADER */}
        <div className="memo-header">
          <h1></h1>

          <div className="memo-tabs">
            <button
              className={activeView === "inbox" ? "active" : ""}
              onClick={openInbox}
            >
              Register
            </button>

            <button
              className={activeView === "create" ? "active" : ""}
              onClick={openCreate}
            >
              Create Memo
            </button>
          </div>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div className="memo-content">

          {activeView === "inbox" && (
            <MemoInboxPanel
              key={`inbox-${refreshKey}`}
              refreshKey={refreshKey}
              onOpenMemo={openDetail}
              onCreateMemo={openCreate}
            />
          )}

          {activeView === "create" && (
            <MemoCreatePanel onMemoCreated={openInbox} />
          )}

          {activeView === "detail" && selectedId && (
            <MemoDetailPanel
              memoId={selectedId}
              onBack={openInbox}
              onMemoUpdated={openInbox}
            />
          )}
        </div>

        {/* FAQ OVERLAY */}
        {isFaqOpen && (
          <div className="faq-overlay" onClick={() => setIsFaqOpen(false)}>
            <div
              className="faq-modal"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="faq-close"
                onClick={() => setIsFaqOpen(false)}
              >
                ✕
              </button>

              <h2>Memo Workflow Help</h2>
              <p>This explains memo flow: Maker → Checker → Approver</p>
            </div>
          </div>
        )}
      </div>
    </SplitSidebarLayout>
  );
};

export default MemoPage;