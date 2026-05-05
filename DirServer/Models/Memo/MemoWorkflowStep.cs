using AuthDemo.Api.Models.Enums;

namespace AuthDemo.Api.Models;

public class MemoWorkflowStep
{
    public int WorkflowStepId { get; set; }

    public int MemoId { get; set; }

    public Memo? Memo { get; set; }

    public int AssignedUserId { get; set; }

    public WorkflowRole Role { get; set; }

    public int SequenceOrder { get; set; }

    public WorkflowStepStatus Status { get; set; } = WorkflowStepStatus.Pending;

    public DateTime? ActionTimestamp { get; set; }

    public string? Remarks { get; set; }

    public bool IsSigned { get; set; } = false;

    public string? SignatureHash { get; set; }

    public DateTime? SignedAt { get; set; }

    public string? SignatureMetadata { get; set; }

    public int RevisionNo { get; set; } = 1;

    public bool IsCurrentRevision { get; set; } = true;
}