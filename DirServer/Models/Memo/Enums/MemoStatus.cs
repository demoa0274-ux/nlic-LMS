namespace AuthDemo.Api.Models.Enums;

public enum MemoStatus
{
    Draft = 1,

    // Maker finalized the memo and submitted it.
    Submitted = 2,

    // Memo is currently with a checker.
    InReview = 3,

    // All checkers approved; memo is now with approver stage.
    PendingApproval = 4,

    // Checker or approver sent memo back to Maker.
    Reverted = 5,

    // Approver used veto power.
    Vetoed = 6,

    // All approvers approved. Terminal state.
    Approved = 7,

    // Closed/cancelled by Maker or Admin.
    Cancelled = 8
}