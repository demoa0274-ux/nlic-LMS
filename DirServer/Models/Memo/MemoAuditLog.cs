using AuthDemo.Api.Models.Enums;

namespace AuthDemo.Api.Models;

public class MemoAuditLog
{
    public int MemoAuditLogId { get; set; }

    public int MemoId { get; set; }

    public Memo? Memo { get; set; }

    public int ActorUserId { get; set; }

    public int? WorkflowStepId { get; set; }

    public MemoAuditAction Action { get; set; }

    public MemoStatus? FromStatus { get; set; }

    public MemoStatus? ToStatus { get; set; }

    public WorkflowStepStatus? FromStepStatus { get; set; }

    public WorkflowStepStatus? ToStepStatus { get; set; }

    public string? Remarks { get; set; }

    public int RevisionNo { get; set; } = 1;

    public bool IsSigned { get; set; } = false;

    public string? SignatureHash { get; set; }

    public string? IpAddress { get; set; }

    public string? UserAgent { get; set; }

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;
}