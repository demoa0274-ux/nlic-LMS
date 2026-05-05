using AuthDemo.Api.Models.Enums;

namespace AuthDemo.Api.DTOs.Memos;

public class MemoResponse
{
    public int MemoId { get; set; }

    public string? MemoNumber { get; set; }

    public required string Subject { get; set; }

    public string? MemoType { get; set; }

    public int? DepartmentId { get; set; }

    public MemoPriority Priority { get; set; }

    public MemoStatus CurrentStatus { get; set; }

    public DateTime CreatedAt { get; set; }

    public DateTime? UpdatedAt { get; set; }

    public DateTime? SubmittedAt { get; set; }

    public DateTime? ApprovedAt { get; set; }

    public DateTime? RevertedAt { get; set; }

    public DateTime? VetoedAt { get; set; }

    public int CreatedByUserId { get; set; }

    public string? CreatedByName { get; set; }

    public int RevisionNo { get; set; }

    public bool IsPublished { get; set; }

    public int WorkflowStepCount { get; set; }

    public int ApprovedStepCount { get; set; }

    public int PendingStepCount { get; set; }

    public int ActiveStepUserId { get; set; }

    public string? ActiveStepUserName { get; set; }

    public WorkflowRole? ActiveStepRole { get; set; }
}