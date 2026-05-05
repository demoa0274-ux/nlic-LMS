using AuthDemo.Api.Models.Enums;

namespace AuthDemo.Api.DTOs.Memos;

public class CreateMemoRequest
{
    public required string Subject { get; set; }

    public string? MemoType { get; set; }

    public int? DepartmentId { get; set; }

    public MemoPriority Priority { get; set; } = MemoPriority.Normal;

    public required string Body { get; set; }

    public int CreatedByUserId { get; set; }

    /*
     * false = submit immediately
     * true  = save as draft only
     *
     * Your current frontend can keep sending without this field.
     * Default false means current create flow still works.
     */
    public bool SaveAsDraft { get; set; } = false;

    public List<CreateMemoWorkflowStepRequest> WorkflowSteps { get; set; } = new();
}