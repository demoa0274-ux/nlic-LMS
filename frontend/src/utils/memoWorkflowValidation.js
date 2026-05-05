export const WORKFLOW_ROLES = {
  MAKER: "Maker",
  CHECKER: "Checker",
  APPROVER: "Approver",
};

export const WORKFLOW_STATUS = {
  PENDING: "Pending",
  ACTIVE: "Active",
  APPROVED: "Approved",
};

export const validateMemoWorkflow = (pipelineSteps = []) => {
  const checkers = pipelineSteps.filter(
    (step) => step.role === WORKFLOW_ROLES.CHECKER
  );

  const approvers = pipelineSteps.filter(
    (step) => step.role === WORKFLOW_ROLES.APPROVER
  );

  if (checkers.length < 1) {
    return { valid: false, message: "Please add at least one Checker." };
  }

  if (checkers.length > 6) {
    return { valid: false, message: "Maximum 6 Checkers are allowed." };
  }

  if (approvers.length < 1) {
    return { valid: false, message: "Please add at least one Approver." };
  }

  if (approvers.length > 2) {
    return { valid: false, message: "Maximum 2 Approvers are allowed." };
  }

  const duplicateUserIds = pipelineSteps
    .map((step) => Number(step.user?.id))
    .filter(Boolean)
    .filter((id, index, ids) => ids.indexOf(id) !== index);

  if (duplicateUserIds.length > 0) {
    return {
      valid: false,
      message: "A user cannot appear more than once in the workflow.",
    };
  }

  const firstApproverIndex = pipelineSteps.findIndex(
    (step) => step.role === WORKFLOW_ROLES.APPROVER
  );

  if (firstApproverIndex === -1) {
    return { valid: false, message: "At least one Approver is required." };
  }

  const checkerAfterApprover = pipelineSteps
    .slice(firstApproverIndex)
    .some((step) => step.role === WORKFLOW_ROLES.CHECKER);

  if (checkerAfterApprover) {
    return {
      valid: false,
      message: "All Checkers must be placed before Approvers.",
    };
  }

  return { valid: true, message: "" };
};

export const buildWorkflowStepsPayload = ({ makerUserId, pipelineSteps = [] }) => {
  const orderedReviewers = pipelineSteps.map((step, index) => ({
    assignedUserId: Number(step.user.id),
    role: step.role,
    sequenceOrder: index + 2,
    status: index === 0 ? WORKFLOW_STATUS.ACTIVE : WORKFLOW_STATUS.PENDING,
    actionTimestamp: null,
    remarks: null,
    isSigned: false,
    signatureHash: null,
    signedAt: null,
    signatureMetadata: null,
  }));

  return [
    {
      assignedUserId: Number(makerUserId),
      role: WORKFLOW_ROLES.MAKER,
      sequenceOrder: 1,
      status: WORKFLOW_STATUS.APPROVED,
      actionTimestamp: new Date().toISOString(),
      remarks: "Memo submitted by maker.",
      isSigned: false,
      signatureHash: null,
      signedAt: null,
      signatureMetadata: null,
    },
    ...orderedReviewers,
  ];
};