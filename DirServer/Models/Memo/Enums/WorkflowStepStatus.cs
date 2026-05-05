namespace AuthDemo.Api.Models.Enums;

public enum WorkflowStepStatus
{
    Pending = 1,
    Active = 2,
    Approved = 3,
    Reverted = 4,
    Vetoed = 5,
    Reset = 6,
    Skipped = 7
}