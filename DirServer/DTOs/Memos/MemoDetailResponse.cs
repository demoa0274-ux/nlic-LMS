using AuthDemo.Api.Models.Enums;

namespace AuthDemo.Api.DTOs.Memos;

public class MemoDetailResponse
{
    public int MemoId { get; set; }

    public string? MemoNumber { get; set; }

    public string Subject { get; set; } = "";

    public string? MemoType { get; set; }

    public int? DepartmentId { get; set; }

    public MemoPriority Priority { get; set; }

    public string Body { get; set; } = "";

    public int CreatedByUserId { get; set; }

    public string? CreatedByName { get; set; }

    public MemoStatus CurrentStatus { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public DateTime? SubmittedAt { get; set; }

    public DateTime? ApprovedAt { get; set; }

    public DateTime? RevertedAt { get; set; }

    public DateTime? VetoedAt { get; set; }

    public int RevisionNo { get; set; }

    public bool IsPublished { get; set; }

    public List<MemoWorkflowStepResponse> WorkflowSteps { get; set; } = new();

    public List<MemoAuditLogResponse> AuditLogs { get; set; } = new();
}

public class MemoWorkflowStepResponse
{
    public int WorkflowStepId { get; set; }

    public int AssignedUserId { get; set; }

    public string? AssignedUserName { get; set; }

    public string? AssignedUserEmail { get; set; }

    public WorkflowRole Role { get; set; }

    public int SequenceOrder { get; set; }

    public WorkflowStepStatus Status { get; set; }

    public DateTime? ActionTimestamp { get; set; }

    public string? Remarks { get; set; }

    public bool IsSigned { get; set; }

    public string? SignatureHash { get; set; }

    public DateTime? SignedAt { get; set; }

    public string? SignatureMetadata { get; set; }

    public int RevisionNo { get; set; }

    public bool IsCurrentRevision { get; set; }
}

public class MemoAuditLogResponse
{
    public int MemoAuditLogId { get; set; }

    public int MemoId { get; set; }

    public int ActorUserId { get; set; }

    public string? ActorUserName { get; set; }

    public int? WorkflowStepId { get; set; }

    public MemoAuditAction Action { get; set; }

    public MemoStatus? FromStatus { get; set; }

    public MemoStatus? ToStatus { get; set; }

    public WorkflowStepStatus? FromStepStatus { get; set; }

    public WorkflowStepStatus? ToStepStatus { get; set; }

    public string? Remarks { get; set; }

    public int RevisionNo { get; set; }

    public bool IsSigned { get; set; }

    public string? SignatureHash { get; set; }

    public DateTime Timestamp { get; set; }
}