using AuthDemo.Api.Models.Enums;

namespace AuthDemo.Api.Models;

public class Memo
{
    public int MemoId { get; set; }

    public string? MemoNumber { get; set; }

    public required string Subject { get; set; }

    public string? MemoType { get; set; }

    public int? DepartmentId { get; set; }

    public MemoPriority Priority { get; set; } = MemoPriority.Normal;

    public required string Body { get; set; }

    public int CreatedByUserId { get; set; }

    public MemoStatus CurrentStatus { get; set; } = MemoStatus.Draft;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public DateTime? UpdatedAt { get; set; }

    public DateTime? SubmittedAt { get; set; }

    public DateTime? ApprovedAt { get; set; }

    public DateTime? RevertedAt { get; set; }

    public DateTime? VetoedAt { get; set; }

    public int RevisionNo { get; set; } = 1;

    public bool IsPublished { get; set; } = false;

    public ICollection<MemoWorkflowStep> WorkflowSteps { get; set; } =
        new List<MemoWorkflowStep>();

    public ICollection<MemoAuditLog> AuditLogs { get; set; } =
        new List<MemoAuditLog>();
}