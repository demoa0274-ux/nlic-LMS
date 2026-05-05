import { useMemo, useState } from "react";
import {
  WORKFLOW_ROLES,
  validateMemoWorkflow,
} from "../../utils/memoWorkflowValidation";
import "./MemoPipelineBuilder.css";

const MemoPipelineBuilder = ({
  users = [],
  makerUserId,
  pipelineSteps,
  setPipelineSteps,
}) => {
  const [query, setQuery] = useState("");
  const [selectedRole, setSelectedRole] = useState(WORKFLOW_ROLES.CHECKER);
  const [dragIndex, setDragIndex] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [error, setError] = useState("");

  const filteredUsers = useMemo(() => {
    const search = query.trim().toLowerCase();

    return users
      .filter((user) => Number(user.id) !== Number(makerUserId))
      .filter((user) => {
        if (!search) return true;

        return [
          user.fullName,
          user.email,
          user.department,
          user.departmentCode,
          user.role,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(search));
      })
      .slice(0, 10);
  }, [users, query, makerUserId]);

  const counts = useMemo(
    () => ({
      checkers: pipelineSteps.filter(
        (step) => step.role === WORKFLOW_ROLES.CHECKER
      ).length,
      approvers: pipelineSteps.filter(
        (step) => step.role === WORKFLOW_ROLES.APPROVER
      ).length,
    }),
    [pipelineSteps]
  );

  const previewValidation = validateMemoWorkflow(pipelineSteps);

  const addUser = (user) => {
    setError("");

    if (pipelineSteps.some((step) => Number(step.user.id) === Number(user.id))) {
      setError("This user is already in the workflow.");
      return;
    }

    if (selectedRole === WORKFLOW_ROLES.CHECKER && counts.checkers >= 6) {
      setError("Maximum 6 Checkers allowed.");
      return;
    }

    if (selectedRole === WORKFLOW_ROLES.APPROVER && counts.approvers >= 2) {
      setError("Maximum 2 Approvers allowed.");
      return;
    }

    setPipelineSteps((current) => [
      ...current,
      { id: `${user.id}-${Date.now()}`, user, role: selectedRole },
    ]);
  };

  const removeStep = (stepId) => {
    setError("");
    setPipelineSteps((current) =>
      current.filter((step) => step.id !== stepId)
    );
  };

  const updateRole = (stepId, role) => {
    setError("");

    if (role === WORKFLOW_ROLES.CHECKER) {
      const checkerCount = pipelineSteps.filter(
        (step) =>
          step.id !== stepId && step.role === WORKFLOW_ROLES.CHECKER
      ).length;

      if (checkerCount >= 6) {
        setError("Maximum 6 Checkers allowed.");
        return;
      }
    }

    if (role === WORKFLOW_ROLES.APPROVER) {
      const approverCount = pipelineSteps.filter(
        (step) =>
          step.id !== stepId && step.role === WORKFLOW_ROLES.APPROVER
      ).length;

      if (approverCount >= 2) {
        setError("Maximum 2 Approvers allowed.");
        return;
      }
    }

    setPipelineSteps((current) =>
      current.map((step) => (step.id === stepId ? { ...step, role } : step))
    );
  };

  const handleDrop = (dropIndex) => {
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      setDragOver(null);
      return;
    }

    setPipelineSteps((current) => {
      const updated = [...current];
      const [moved] = updated.splice(dragIndex, 1);
      updated.splice(dropIndex, 0, moved);
      return updated;
    });

    setDragIndex(null);
    setDragOver(null);
  };

  return (
    <div className="memo-pipeline">
      <div className="pipeline-header">
        <div>
          <p className="pipeline-kicker">Approval Pipeline</p>
          <h2>Build Workflow</h2>
          <p>
            Add 1–6 Checkers followed by 1–2 Approvers. Drag rows to control
            review sequence.
          </p>
        </div>

        <div className="pipeline-summary">
          <span>{counts.checkers}/6 Checkers</span>
          <span>{counts.approvers}/2 Approvers</span>

          {pipelineSteps.length > 0 && (
            <span
              style={{
                background: previewValidation.valid
                  ? "var(--green-light)"
                  : "var(--red-light)",
                color: previewValidation.valid
                  ? "var(--green)"
                  : "var(--red)",
                borderColor: previewValidation.valid
                  ? "rgba(22,163,74,0.15)"
                  : "rgba(200,32,46,0.15)",
              }}
            >
              {previewValidation.valid ? "Valid" : "Incomplete"}
            </span>
          )}
        </div>
      </div>

      <div className="pipeline-grid">
        <div className="pipeline-card">
          <h3>Add Reviewer</h3>

          <div className="role-toggle">
            <button
              type="button"
              className={
                selectedRole === WORKFLOW_ROLES.CHECKER ? "active" : ""
              }
              onClick={() => setSelectedRole(WORKFLOW_ROLES.CHECKER)}
            >
              Checker
            </button>

            <button
              type="button"
              className={
                selectedRole === WORKFLOW_ROLES.APPROVER ? "active" : ""
              }
              onClick={() => setSelectedRole(WORKFLOW_ROLES.APPROVER)}
            >
              Approver
            </button>
          </div>

          <div style={{ position: "relative" }}>
            <svg
              width="13"
              height="13"
              fill="none"
              viewBox="0 0 24 24"
              stroke="var(--muted-2)"
              strokeWidth={2}
              style={{
                position: "absolute",
                left: 11,
                top: "50%",
                transform: "translateY(-50%)",
                pointerEvents: "none",
              }}
            >
              <circle cx="11" cy="11" r="8" />
              <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
            </svg>

            <input
              className="user-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, email, department..."
              style={{ paddingLeft: 32 }}
            />
          </div>

          <div className="user-results">
            {filteredUsers.map((user) => {
              const isAdded = pipelineSteps.some(
                (step) => Number(step.user.id) === Number(user.id)
              );

              return (
                <button
                  type="button"
                  className="user-result"
                  key={user.id}
                  onClick={() => addUser(user)}
                  disabled={isAdded}
                  style={
                    isAdded ? { opacity: 0.45, cursor: "not-allowed" } : {}
                  }
                  title={isAdded ? "Already added" : `Add as ${selectedRole}`}
                >
                  <span className="avatar">
                    {(user.fullName || user.email || "U")
                      .slice(0, 2)
                      .toUpperCase()}
                  </span>

                  <span style={{ flex: 1, minWidth: 0 }}>
                    <strong>{user.fullName || user.email}</strong>
                    <small>
                      {[user.department, user.role, user.email]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                  </span>

                  {isAdded && <span className="pipeline-added-pill">Added</span>}
                </button>
              );
            })}

            {filteredUsers.length === 0 && (
              <div className="empty-state">
                {query ? `No users matching "${query}"` : "No users available."}
              </div>
            )}
          </div>
        </div>

        <div className="pipeline-card">
          <h3>Workflow Order</h3>

          <div className="pipeline-list">
            {pipelineSteps.map((step, index) => (
              <div
                key={step.id}
                className="pipeline-step"
                draggable
                onDragStart={() => setDragIndex(index)}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragOver(index);
                }}
                onDragLeave={() => setDragOver(null)}
                onDrop={() => handleDrop(index)}
                style={{
                  opacity: dragIndex === index ? 0.5 : 1,
                  borderColor:
                    dragOver === index && dragIndex !== index
                      ? "var(--blue-mid)"
                      : undefined,
                  background:
                    dragOver === index && dragIndex !== index
                      ? "var(--blue-light)"
                      : undefined,
                }}
              >
                <div
                  className="step-order"
                  style={{
                    background:
                      step.role === WORKFLOW_ROLES.APPROVER
                        ? "var(--green)"
                        : "var(--blue)",
                  }}
                >
                  {index + 1}
                </div>

                <div className="step-main">
                  <strong>{step.user.fullName || step.user.email}</strong>
                  <small>
                    {[step.user.department, step.user.email]
                      .filter(Boolean)
                      .join(" · ")}
                  </small>
                </div>

                <select
                  value={step.role}
                  onChange={(event) => updateRole(step.id, event.target.value)}
                >
                  <option value={WORKFLOW_ROLES.CHECKER}>Checker</option>
                  <option value={WORKFLOW_ROLES.APPROVER}>Approver</option>
                </select>

                <button
                  type="button"
                  className="remove-step"
                  onClick={() => removeStep(step.id)}
                  aria-label="Remove reviewer"
                  title="Remove from pipeline"
                >
                  ×
                </button>
              </div>
            ))}

            {pipelineSteps.length === 0 && (
              <div className="empty-state large">
                No reviewers added yet.
                <small>Add 1–6 Checkers and 1–2 Approvers.</small>
              </div>
            )}
          </div>

          {pipelineSteps.length > 1 && (
            <p className="pipeline-drag-hint">
              Drag rows to reorder the approval sequence
            </p>
          )}

          {(error || (!previewValidation.valid && pipelineSteps.length > 0)) && (
            <div className="pipeline-error">
              {error || previewValidation.message}
            </div>
          )}

          {previewValidation.valid && pipelineSteps.length > 0 && !error && (
            <div className="pipeline-valid">
              Workflow is valid and ready to submit
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MemoPipelineBuilder;