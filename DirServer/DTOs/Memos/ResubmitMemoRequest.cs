using AuthDemo.Api.Models.Enums;

namespace AuthDemo.Api.DTOs.Memos;

public class ResubmitMemoRequest
{
    public int UserId { get; set; }

    public string Subject { get; set; } = string.Empty;

    public string? MemoType { get; set; }

    public int? DepartmentId { get; set; }

    public MemoPriority Priority { get; set; } = MemoPriority.Normal;

    public string Body { get; set; } = string.Empty;

    public string? Remarks { get; set; }
}