using AuthDemo.Api.DTOs.Memos;
using AuthDemo.Api.Models.Enums;

namespace AuthDemo.Api.Services;

public static class MemoWorkflowValidator
{
    public static (bool IsValid, string Message) Validate(CreateMemoRequest request, bool allowDraft = false)
    {
        if (string.IsNullOrWhiteSpace(request.Subject))
        {
            return (false, "Memo subject is required.");
        }

        if (string.IsNullOrWhiteSpace(request.Body))
        {
            return (false, "Memo body is required.");
        }

        if (request.CreatedByUserId <= 0)
        {
            return (false, "Maker user is required.");
        }

        if (allowDraft)
        {
            return (true, string.Empty);
        }

        if (request.WorkflowSteps == null || request.WorkflowSteps.Count == 0)
        {
            return (false, "Workflow steps are required.");
        }

        var makerCount = request.WorkflowSteps.Count(x => x.Role == WorkflowRole.Maker);
        var checkerCount = request.WorkflowSteps.Count(x => x.Role == WorkflowRole.Checker);
        var approverCount = request.WorkflowSteps.Count(x => x.Role == WorkflowRole.Approver);

        if (makerCount != 1)
        {
            return (false, "Workflow must contain exactly one Maker.");
        }

        if (checkerCount < 1 || checkerCount > 6)
        {
            return (false, "Workflow must contain one to six Checkers.");
        }

        if (approverCount < 1 || approverCount > 2)
        {
            return (false, "Workflow must contain one or two Approvers.");
        }

        if (request.WorkflowSteps.Any(x => x.AssignedUserId <= 0))
        {
            return (false, "Every workflow step must have a valid assigned user.");
        }

        var duplicateUsers = request.WorkflowSteps
            .GroupBy(x => x.AssignedUserId)
            .Where(g => g.Count() > 1)
            .Select(g => g.Key)
            .ToList();

        if (duplicateUsers.Count > 0)
        {
            return (false, "A user cannot appear more than once in the workflow.");
        }

        var sequenceOrders = request.WorkflowSteps
            .Select(x => x.SequenceOrder)
            .OrderBy(x => x)
            .ToList();

        for (var i = 0; i < sequenceOrders.Count; i++)
        {
            if (sequenceOrders[i] != i + 1)
            {
                return (false, "Workflow sequence order must start from 1 and be continuous.");
            }
        }

        var makerStep = request.WorkflowSteps.FirstOrDefault(x => x.Role == WorkflowRole.Maker);

        if (makerStep == null)
        {
            return (false, "Maker step is required.");
        }

        if (makerStep.AssignedUserId != request.CreatedByUserId)
        {
            return (false, "Maker step must be assigned to the memo creator.");
        }

        if (makerStep.SequenceOrder != 1)
        {
            return (false, "Maker must be the first workflow step.");
        }

        var orderedSteps = request.WorkflowSteps.OrderBy(x => x.SequenceOrder).ToList();

        var firstNonMaker = orderedSteps.FirstOrDefault(x => x.Role != WorkflowRole.Maker);

        if (firstNonMaker == null || firstNonMaker.Role != WorkflowRole.Checker)
        {
            return (false, "The first reviewer after Maker must be a Checker.");
        }

        var firstApproverIndex = orderedSteps.FindIndex(x => x.Role == WorkflowRole.Approver);

        if (firstApproverIndex < 0)
        {
            return (false, "At least one Approver is required.");
        }

        var checkerAfterApprover = orderedSteps
            .Skip(firstApproverIndex)
            .Any(x => x.Role == WorkflowRole.Checker);

        if (checkerAfterApprover)
        {
            return (false, "Checkers must appear before Approvers.");
        }

        var activeCount = request.WorkflowSteps.Count(x => x.Status == WorkflowStepStatus.Active);

        if (activeCount != 1)
        {
            return (false, "Exactly one workflow step must be Active after submission.");
        }

        var activeStep = request.WorkflowSteps.First(x => x.Status == WorkflowStepStatus.Active);

        if (activeStep.Role != WorkflowRole.Checker)
        {
            return (false, "The first Checker must be Active after submission.");
        }

        if (activeStep.SequenceOrder != firstNonMaker.SequenceOrder)
        {
            return (false, "The first Checker must be the active reviewer after submission.");
        }

        foreach (var step in orderedSteps)
        {
            if (step.Role == WorkflowRole.Maker && step.Status != WorkflowStepStatus.Approved)
            {
                return (false, "Maker step must be Approved after submission.");
            }

            if (step.Role != WorkflowRole.Maker &&
                step.SequenceOrder != activeStep.SequenceOrder &&
                step.Status != WorkflowStepStatus.Pending)
            {
                return (false, "All future workflow steps must be Pending after submission.");
            }
        }

        return (true, string.Empty);
    }
}