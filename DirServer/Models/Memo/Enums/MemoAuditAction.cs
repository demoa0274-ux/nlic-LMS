namespace AuthDemo.Api.Models.Enums;

public enum MemoAuditAction
{
    DraftCreated = 1,
    DraftUpdated = 2,
    Submitted = 3,
    Resubmitted = 4,

    CheckerApproved = 5,
    CheckerReverted = 6,

    ApproverApproved = 7,
    ApproverReverted = 8,
    ApproverVetoed = 9,

    WorkflowAdvanced = 10,
    WorkflowReset = 11,

    Approved = 12,
    Cancelled = 13
}