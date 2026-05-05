using AuthDemo.Api.Data;
using AuthDemo.Api.DTOs.Memos;
using AuthDemo.Api.Models;
using AuthDemo.Api.Models.Enums;
using AuthDemo.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MemosController : ControllerBase
{
    private readonly AppDbContext _context;

    public MemosController(AppDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    public async Task<ActionResult<MemoResponse>> CreateMemo([FromBody] CreateMemoRequest request)
    {
        var validation = MemoWorkflowValidator.Validate(request);

        if (!validation.IsValid)
        {
            return BadRequest(new { message = validation.Message });
        }

        var userValidation = await ValidateUsersAndDepartment(request.CreatedByUserId, request.DepartmentId, request.WorkflowSteps.Select(x => x.AssignedUserId));

        if (!userValidation.IsValid)
        {
            return BadRequest(new { message = userValidation.Message });
        }

        var now = DateTime.UtcNow;

        var workflowSteps = request.WorkflowSteps
            .OrderBy(x => x.SequenceOrder)
            .Select(step =>
            {
                var isMaker = step.Role == WorkflowRole.Maker;

                return new MemoWorkflowStep
                {
                    AssignedUserId = step.AssignedUserId,
                    Role = step.Role,
                    SequenceOrder = step.SequenceOrder,
                    Status = isMaker ? WorkflowStepStatus.Approved : step.Status,
                    ActionTimestamp = isMaker ? now : null,
                    Remarks = isMaker ? "Memo submitted by maker." : null,
                    IsSigned = step.IsSigned,
                    SignatureHash = step.SignatureHash,
                    SignedAt = step.IsSigned ? step.SignedAt ?? now : null,
                    SignatureMetadata = step.SignatureMetadata,
                    RevisionNo = 1,
                    IsCurrentRevision = true
                };
            })
            .ToList();

        var memo = new Memo
        {
            Subject = request.Subject.Trim(),
            MemoType = string.IsNullOrWhiteSpace(request.MemoType)
                ? "General"
                : request.MemoType.Trim(),
            DepartmentId = request.DepartmentId,
            Priority = request.Priority,
            Body = request.Body.Trim(),
            CreatedByUserId = request.CreatedByUserId,
            CurrentStatus = MemoStatus.Submitted,
            CreatedAt = now,
            UpdatedAt = now,
            SubmittedAt = now,
            RevisionNo = 1,
            IsPublished = false,
            WorkflowSteps = workflowSteps
        };

        _context.Memos.Add(memo);
        await _context.SaveChangesAsync();

        memo.MemoNumber = await GenerateMemoNumber(memo);

        AddAudit(
            memo,
            request.CreatedByUserId,
            MemoAuditAction.Submitted,
            null,
            MemoStatus.Submitted,
            null,
            null,
            "Memo submitted by maker.",
            null
        );

        memo.CurrentStatus = MemoStatus.InReview;
        memo.UpdatedAt = now;

        AddAudit(
            memo,
            request.CreatedByUserId,
            MemoAuditAction.WorkflowAdvanced,
            MemoStatus.Submitted,
            MemoStatus.InReview,
            null,
            null,
            "Workflow started and first checker activated.",
            null
        );

        await _context.SaveChangesAsync();

        return Ok(await BuildMemoResponse(memo.MemoId));
    }

    [HttpGet]
    public async Task<ActionResult<List<MemoResponse>>> GetMemos([FromQuery] int? userId)
    {
        var query = _context.Memos
            .Include(m => m.WorkflowSteps)
            .AsQueryable();

        if (userId.HasValue && userId.Value > 0)
        {
            query = query.Where(m =>
                m.CreatedByUserId == userId.Value ||
                m.WorkflowSteps.Any(w => w.AssignedUserId == userId.Value));
        }

        var memoIds = await query
            .OrderByDescending(m => m.UpdatedAt ?? m.CreatedAt)
            .Select(m => m.MemoId)
            .ToListAsync();

        return Ok(await BuildMemoResponses(memoIds));
    }

    [HttpGet("created-by/{userId:int}")]
    public async Task<ActionResult<List<MemoResponse>>> GetCreatedMemosForUser(int userId)
    {
        var memoIds = await _context.Memos
            .Where(m => m.CreatedByUserId == userId)
            .OrderByDescending(m => m.UpdatedAt ?? m.CreatedAt)
            .Select(m => m.MemoId)
            .ToListAsync();

        return Ok(await BuildMemoResponses(memoIds));
    }

    [HttpGet("executive-approved")]
    public async Task<ActionResult<List<MemoResponse>>> GetExecutiveApprovedMemos()
    {
        var memoIds = await _context.Memos
            .Where(m => m.CurrentStatus == MemoStatus.Approved)
            .OrderByDescending(m => m.ApprovedAt ?? m.UpdatedAt ?? m.CreatedAt)
            .Select(m => m.MemoId)
            .ToListAsync();

        return Ok(await BuildMemoResponses(memoIds));
    }

    [HttpGet("pending/{userId:int}")]
    public async Task<ActionResult<List<MemoResponse>>> GetPendingMemosForUser(int userId)
    {
        var memoIds = await _context.Memos
            .Where(m =>
                (m.CurrentStatus == MemoStatus.InReview || m.CurrentStatus == MemoStatus.PendingApproval) &&
                m.WorkflowSteps.Any(w =>
                    w.AssignedUserId == userId &&
                    w.Status == WorkflowStepStatus.Active &&
                    w.IsCurrentRevision))
            .OrderByDescending(m => m.UpdatedAt ?? m.CreatedAt)
            .Select(m => m.MemoId)
            .ToListAsync();

        return Ok(await BuildMemoResponses(memoIds));
    }

    [HttpGet("returned-to-maker/{userId:int}")]
    public async Task<ActionResult<List<MemoResponse>>> GetReturnedToMakerMemos(int userId)
    {
        var memoIds = await _context.Memos
            .Where(m =>
                m.CreatedByUserId == userId &&
                (m.CurrentStatus == MemoStatus.Reverted || m.CurrentStatus == MemoStatus.Vetoed))
            .OrderByDescending(m => m.UpdatedAt ?? m.CreatedAt)
            .Select(m => m.MemoId)
            .ToListAsync();

        return Ok(await BuildMemoResponses(memoIds));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<MemoDetailResponse>> GetMemoById(int id)
    {
        var memo = await _context.Memos
            .Include(m => m.WorkflowSteps)
            .Include(m => m.AuditLogs)
            .FirstOrDefaultAsync(m => m.MemoId == id);

        if (memo is null)
        {
            return NotFound(new { message = "Memo not found." });
        }

        var userIds = memo.WorkflowSteps
            .Select(w => w.AssignedUserId)
            .Append(memo.CreatedByUserId)
            .Concat(memo.AuditLogs.Select(a => a.ActorUserId))
            .Distinct()
            .ToList();

        var users = await _context.Users
            .Where(u => userIds.Contains(u.Id))
            .ToDictionaryAsync(u => u.Id);

        users.TryGetValue(memo.CreatedByUserId, out var maker);

        return Ok(new MemoDetailResponse
        {
            MemoId = memo.MemoId,
            MemoNumber = memo.MemoNumber,
            Subject = memo.Subject,
            MemoType = memo.MemoType,
            DepartmentId = memo.DepartmentId,
            Priority = memo.Priority,
            Body = memo.Body,
            CreatedByUserId = memo.CreatedByUserId,
            CreatedByName = maker?.FullName,
            CurrentStatus = memo.CurrentStatus,
            CreatedAt = memo.CreatedAt,
            UpdatedAt = memo.UpdatedAt,
            SubmittedAt = memo.SubmittedAt,
            ApprovedAt = memo.ApprovedAt,
            RevertedAt = memo.RevertedAt,
            VetoedAt = memo.VetoedAt,
            RevisionNo = memo.RevisionNo,
            IsPublished = memo.IsPublished,
            WorkflowSteps = memo.WorkflowSteps
                .OrderBy(w => w.SequenceOrder)
                .Select(w =>
                {
                    users.TryGetValue(w.AssignedUserId, out var assignedUser);

                    return new MemoWorkflowStepResponse
                    {
                        WorkflowStepId = w.WorkflowStepId,
                        AssignedUserId = w.AssignedUserId,
                        AssignedUserName = assignedUser?.FullName,
                        AssignedUserEmail = assignedUser?.Email,
                        Role = w.Role,
                        SequenceOrder = w.SequenceOrder,
                        Status = w.Status,
                        ActionTimestamp = w.ActionTimestamp,
                        Remarks = w.Remarks,
                        IsSigned = w.IsSigned,
                        SignatureHash = w.SignatureHash,
                        SignedAt = w.SignedAt,
                        SignatureMetadata = w.SignatureMetadata,
                        RevisionNo = w.RevisionNo,
                        IsCurrentRevision = w.IsCurrentRevision
                    };
                })
                .ToList(),
            AuditLogs = memo.AuditLogs
                .OrderByDescending(a => a.Timestamp)
                .Select(a =>
                {
                    users.TryGetValue(a.ActorUserId, out var actor);

                    return new MemoAuditLogResponse
                    {
                        MemoAuditLogId = a.MemoAuditLogId,
                        MemoId = a.MemoId,
                        ActorUserId = a.ActorUserId,
                        ActorUserName = actor?.FullName,
                        WorkflowStepId = a.WorkflowStepId,
                        Action = a.Action,
                        FromStatus = a.FromStatus,
                        ToStatus = a.ToStatus,
                        FromStepStatus = a.FromStepStatus,
                        ToStepStatus = a.ToStepStatus,
                        Remarks = a.Remarks,
                        RevisionNo = a.RevisionNo,
                        IsSigned = a.IsSigned,
                        SignatureHash = a.SignatureHash,
                        Timestamp = a.Timestamp
                    };
                })
                .ToList()
        });
    }

    [HttpPost("{id:int}/approve")]
    public async Task<IActionResult> ApproveMemoStep(int id, [FromBody] MemoActionRequest request)
    {
        return await TakeAction(id, request, WorkflowStepStatus.Approved);
    }

    [HttpPost("{id:int}/revert")]
    public async Task<IActionResult> RevertMemoStep(int id, [FromBody] MemoActionRequest request)
    {
        return await TakeAction(id, request, WorkflowStepStatus.Reverted);
    }

    [HttpPost("{id:int}/veto")]
    public async Task<IActionResult> VetoMemoStep(int id, [FromBody] MemoActionRequest request)
    {
        return await TakeAction(id, request, WorkflowStepStatus.Vetoed);
    }

    [HttpPost("{id:int}/resubmit")]
    public async Task<IActionResult> ResubmitMemo(int id, [FromBody] ResubmitMemoRequest request)
    {
        if (request.UserId <= 0)
        {
            return BadRequest(new { message = "User id is required." });
        }

        if (string.IsNullOrWhiteSpace(request.Subject))
        {
            return BadRequest(new { message = "Memo subject is required." });
        }

        if (string.IsNullOrWhiteSpace(request.Body))
        {
            return BadRequest(new { message = "Memo body is required." });
        }

        var memo = await _context.Memos
            .Include(m => m.WorkflowSteps)
            .FirstOrDefaultAsync(m => m.MemoId == id);

        if (memo is null)
        {
            return NotFound(new { message = "Memo not found." });
        }

        if (memo.CreatedByUserId != request.UserId)
        {
            return BadRequest(new { message = "Only the Maker can resubmit this memo." });
        }

        if (memo.CurrentStatus is not MemoStatus.Reverted and not MemoStatus.Vetoed)
        {
            return BadRequest(new { message = "Only reverted or vetoed memos can be resubmitted." });
        }

        var fromStatus = memo.CurrentStatus;
        var now = DateTime.UtcNow;

        memo.Subject = request.Subject.Trim();
        memo.MemoType = string.IsNullOrWhiteSpace(request.MemoType)
            ? memo.MemoType
            : request.MemoType.Trim();
        memo.DepartmentId = request.DepartmentId;
        memo.Priority = request.Priority;
        memo.Body = request.Body.Trim();
        memo.CurrentStatus = MemoStatus.Submitted;
        memo.UpdatedAt = now;
        memo.SubmittedAt = now;
        memo.RevisionNo += 1;
        memo.RevertedAt = null;
        memo.VetoedAt = null;
        memo.IsPublished = false;

        ResetWorkflowForResubmission(memo);

        AddAudit(
            memo,
            request.UserId,
            MemoAuditAction.Resubmitted,
            fromStatus,
            MemoStatus.Submitted,
            null,
            null,
            request.Remarks ?? "Memo revised and resubmitted by Maker.",
            null
        );

        memo.CurrentStatus = MemoStatus.InReview;

        AddAudit(
            memo,
            request.UserId,
            MemoAuditAction.WorkflowAdvanced,
            MemoStatus.Submitted,
            MemoStatus.InReview,
            null,
            null,
            "Workflow restarted from Checker 1.",
            null
        );

        await _context.SaveChangesAsync();

        return Ok(await BuildMemoResponse(memo.MemoId));
    }

    private async Task<IActionResult> TakeAction(
        int memoId,
        MemoActionRequest request,
        WorkflowStepStatus actionStatus)
    {
        if (request.UserId <= 0)
        {
            return BadRequest(new { message = "User id is required." });
        }

        var memo = await _context.Memos
            .Include(m => m.WorkflowSteps)
            .FirstOrDefaultAsync(m => m.MemoId == memoId);

        if (memo is null)
        {
            return NotFound(new { message = "Memo not found." });
        }

        if (memo.CurrentStatus == MemoStatus.Approved)
        {
            return BadRequest(new { message = "This memo is already approved." });
        }

        if (memo.CurrentStatus is MemoStatus.Reverted or MemoStatus.Vetoed)
        {
            return BadRequest(new { message = "This memo has been returned to Maker and must be resubmitted." });
        }

        var activeStep = memo.WorkflowSteps
            .Where(w => w.IsCurrentRevision)
            .OrderBy(w => w.SequenceOrder)
            .FirstOrDefault(w => w.Status == WorkflowStepStatus.Active);

        if (activeStep is null)
        {
            return BadRequest(new { message = "No active workflow step found." });
        }

        if (activeStep.AssignedUserId != request.UserId)
        {
            return BadRequest(new { message = "This memo is not assigned to this user right now." });
        }

        if (actionStatus == WorkflowStepStatus.Vetoed && activeStep.Role != WorkflowRole.Approver)
        {
            return BadRequest(new { message = "Only Approvers can veto a memo." });
        }

        if (actionStatus == WorkflowStepStatus.Reverted &&
            activeStep.Role is not WorkflowRole.Checker and not WorkflowRole.Approver)
        {
            return BadRequest(new { message = "Only Checkers or Approvers can revert a memo." });
        }

        var fromStatus = memo.CurrentStatus;
        var fromStepStatus = activeStep.Status;
        var now = DateTime.UtcNow;

        activeStep.Status = actionStatus;
        activeStep.ActionTimestamp = now;
        activeStep.Remarks = request.Remarks;
        activeStep.IsSigned = request.IsSigned;
        activeStep.SignatureHash = request.SignatureHash;
        activeStep.SignedAt = request.IsSigned
    ? request.SignedAt ?? now
    : null;

activeStep.SignatureMetadata = request.SignatureMetadata;

        if (actionStatus == WorkflowStepStatus.Reverted)
        {
            HandleCascadingRevert(memo, activeStep);

            memo.CurrentStatus = MemoStatus.Reverted;
            memo.RevertedAt = now;
            memo.UpdatedAt = now;

            AddAudit(
                memo,
                request.UserId,
                activeStep.Role == WorkflowRole.Approver
                    ? MemoAuditAction.ApproverReverted
                    : MemoAuditAction.CheckerReverted,
                fromStatus,
                MemoStatus.Reverted,
                fromStepStatus,
                WorkflowStepStatus.Reverted,
                request.Remarks,
                activeStep
            );

            await _context.SaveChangesAsync();

            return Ok(new { message = "Memo reverted to Maker successfully." });
        }

        if (actionStatus == WorkflowStepStatus.Vetoed)
        {
            HandleApproverVeto(memo, activeStep);

            memo.CurrentStatus = MemoStatus.Vetoed;
            memo.VetoedAt = now;
            memo.UpdatedAt = now;

            AddAudit(
                memo,
                request.UserId,
                MemoAuditAction.ApproverVetoed,
                fromStatus,
                MemoStatus.Vetoed,
                fromStepStatus,
                WorkflowStepStatus.Vetoed,
                request.Remarks,
                activeStep
            );

            await _context.SaveChangesAsync();

            return Ok(new { message = "Memo vetoed and returned to Maker successfully." });
        }

        AddAudit(
            memo,
            request.UserId,
            activeStep.Role == WorkflowRole.Approver
                ? MemoAuditAction.ApproverApproved
                : MemoAuditAction.CheckerApproved,
            fromStatus,
            memo.CurrentStatus,
            fromStepStatus,
            WorkflowStepStatus.Approved,
            request.Remarks,
            activeStep
        );

        var nextStep = memo.WorkflowSteps
            .Where(w => w.IsCurrentRevision)
            .OrderBy(w => w.SequenceOrder)
            .FirstOrDefault(w =>
                w.SequenceOrder > activeStep.SequenceOrder &&
                w.Status == WorkflowStepStatus.Pending);

        if (nextStep is null)
        {
            memo.CurrentStatus = MemoStatus.Approved;
            memo.ApprovedAt = now;
            memo.UpdatedAt = now;
            memo.IsPublished = true;

            AddAudit(
                memo,
                request.UserId,
                MemoAuditAction.Approved,
                fromStatus,
                MemoStatus.Approved,
                null,
                null,
                "All approvers signed off. Memo finalized and published.",
                activeStep
            );

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Memo officially approved and published.",
                status = MemoStatus.Approved.ToString()
            });
        }

        nextStep.Status = WorkflowStepStatus.Active;

        var nextStatus = nextStep.Role == WorkflowRole.Approver
            ? MemoStatus.PendingApproval
            : MemoStatus.InReview;

        memo.CurrentStatus = nextStatus;
        memo.UpdatedAt = now;

        AddAudit(
            memo,
            request.UserId,
            MemoAuditAction.WorkflowAdvanced,
            fromStatus,
            nextStatus,
            null,
            WorkflowStepStatus.Active,
            $"Workflow advanced to {nextStep.Role}.",
            nextStep
        );

        await _context.SaveChangesAsync();

        return Ok(new { message = "Memo approved and forwarded successfully." });
    }

    private void HandleCascadingRevert(Memo memo, MemoWorkflowStep activeStep)
    {
        var affectedSteps = memo.WorkflowSteps
            .Where(w =>
                w.IsCurrentRevision &&
                w.Role == WorkflowRole.Checker &&
                w.SequenceOrder <= activeStep.SequenceOrder)
            .OrderBy(w => w.SequenceOrder)
            .ToList();

        foreach (var step in affectedSteps)
        {
            var oldStatus = step.Status;
            step.Status = WorkflowStepStatus.Reverted;
            step.ActionTimestamp ??= DateTime.UtcNow;

            AddAudit(
                memo,
                activeStep.AssignedUserId,
                MemoAuditAction.WorkflowReset,
                memo.CurrentStatus,
                MemoStatus.Reverted,
                oldStatus,
                WorkflowStepStatus.Reverted,
                $"Checker step {step.SequenceOrder} invalidated by cascading revert.",
                step
            );
        }

        foreach (var step in memo.WorkflowSteps.Where(w =>
            w.IsCurrentRevision &&
            w.SequenceOrder > activeStep.SequenceOrder &&
            w.Status == WorkflowStepStatus.Pending))
        {
            step.Status = WorkflowStepStatus.Reset;
            step.Remarks ??= "Reset because memo was reverted to Maker.";
        }
    }

    private void HandleApproverVeto(Memo memo, MemoWorkflowStep activeStep)
    {
        foreach (var step in memo.WorkflowSteps.Where(w =>
            w.IsCurrentRevision &&
            w.Role == WorkflowRole.Checker))
        {
            var oldStatus = step.Status;

            step.Status = WorkflowStepStatus.Pending;
            step.ActionTimestamp = null;
            step.Remarks = null;
            step.IsSigned = false;
            step.SignatureHash = null;
            step.SignedAt = null;

            AddAudit(
                memo,
                activeStep.AssignedUserId,
                MemoAuditAction.WorkflowReset,
                memo.CurrentStatus,
                MemoStatus.Vetoed,
                oldStatus,
                WorkflowStepStatus.Pending,
                "Checker reset because Approver exercised veto power.",
                step
            );
        }

        foreach (var step in memo.WorkflowSteps.Where(w =>
            w.IsCurrentRevision &&
            w.Role == WorkflowRole.Approver &&
            w.WorkflowStepId != activeStep.WorkflowStepId))
        {
            step.Status = WorkflowStepStatus.Pending;
            step.ActionTimestamp = null;
            step.Remarks = null;
            step.IsSigned = false;
            step.SignatureHash = null;
            step.SignedAt = null;
        }
    }

    private static void ResetWorkflowForResubmission(Memo memo)
    {
        foreach (var step in memo.WorkflowSteps.Where(w => w.IsCurrentRevision))
        {
            if (step.Role == WorkflowRole.Maker)
            {
                step.Status = WorkflowStepStatus.Approved;
                step.ActionTimestamp = DateTime.UtcNow;
                step.Remarks = "Memo resubmitted by Maker.";
                step.RevisionNo = memo.RevisionNo;
                continue;
            }

            step.Status = WorkflowStepStatus.Pending;
            step.ActionTimestamp = null;
            step.Remarks = null;
            step.IsSigned = false;
            step.SignatureHash = null;
            step.SignedAt = null;
            step.SignatureMetadata = null;
            step.RevisionNo = memo.RevisionNo;
        }

        var firstChecker = memo.WorkflowSteps
            .Where(w => w.IsCurrentRevision && w.Role == WorkflowRole.Checker)
            .OrderBy(w => w.SequenceOrder)
            .FirstOrDefault();

        if (firstChecker != null)
        {
            firstChecker.Status = WorkflowStepStatus.Active;
        }
    }

    private void AddAudit(
        Memo memo,
        int actorUserId,
        MemoAuditAction action,
        MemoStatus? fromStatus,
        MemoStatus? toStatus,
        WorkflowStepStatus? fromStepStatus,
        WorkflowStepStatus? toStepStatus,
        string? remarks,
        MemoWorkflowStep? step)
    {
        memo.AuditLogs.Add(new MemoAuditLog
        {
            ActorUserId = actorUserId,
            WorkflowStepId = step?.WorkflowStepId == 0 ? null : step?.WorkflowStepId,
            Action = action,
            FromStatus = fromStatus,
            ToStatus = toStatus,
            FromStepStatus = fromStepStatus,
            ToStepStatus = toStepStatus,
            Remarks = remarks,
            RevisionNo = memo.RevisionNo,
            IsSigned = step?.IsSigned ?? false,
            SignatureHash = step?.SignatureHash,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString(),
            UserAgent = Request.Headers.UserAgent.ToString(),
            Timestamp = DateTime.UtcNow
        });
    }

    private async Task<(bool IsValid, string Message)> ValidateUsersAndDepartment(
        int makerUserId,
        int? departmentId,
        IEnumerable<int> assignedUserIds)
    {
        var makerExists = await _context.Users.AnyAsync(u => u.Id == makerUserId);

        if (!makerExists)
        {
            return (false, "Maker user does not exist.");
        }

        var distinctAssignedUserIds = assignedUserIds.Distinct().ToList();

        var existingUserIds = await _context.Users
            .Where(u => distinctAssignedUserIds.Contains(u.Id))
            .Select(u => u.Id)
            .ToListAsync();

        var missingUserIds = distinctAssignedUserIds.Except(existingUserIds).ToList();

        if (missingUserIds.Count > 0)
        {
            return (false, $"Invalid workflow user(s): {string.Join(", ", missingUserIds)}");
        }

        if (departmentId.HasValue)
        {
            var departmentExists = await _context.Departments
                .AnyAsync(d => d.Id == departmentId.Value);

            if (!departmentExists)
            {
                return (false, "Invalid department.");
            }
        }

        return (true, string.Empty);
    }

    private async Task<string> GenerateMemoNumber(Memo memo)
    {
        var departmentCode = "GEN";

        if (memo.DepartmentId.HasValue)
        {
            var department = await _context.Departments
                .FirstOrDefaultAsync(d => d.Id == memo.DepartmentId.Value);

            if (!string.IsNullOrWhiteSpace(department?.Code))
            {
                departmentCode = department.Code.Trim().ToUpper();
            }
        }

        var typeCode = string.IsNullOrWhiteSpace(memo.MemoType)
            ? "MEMO"
            : memo.MemoType.Trim().ToUpper()[..Math.Min(4, memo.MemoType.Trim().Length)];

        return $"NLIC/{departmentCode}/{typeCode}/{DateTime.UtcNow:yyyy}/{memo.MemoId:D6}";
    }

    private async Task<List<MemoResponse>> BuildMemoResponses(List<int> memoIds)
    {
        var responses = new List<MemoResponse>();

        foreach (var id in memoIds)
        {
            responses.Add(await BuildMemoResponse(id));
        }

        return responses;
    }

    private async Task<MemoResponse> BuildMemoResponse(int memoId)
    {
        var memo = await _context.Memos
            .Include(m => m.WorkflowSteps)
            .FirstAsync(m => m.MemoId == memoId);

        var activeStep = memo.WorkflowSteps
            .Where(w => w.IsCurrentRevision)
            .OrderBy(w => w.SequenceOrder)
            .FirstOrDefault(w => w.Status == WorkflowStepStatus.Active);

        string? activeStepUserName = null;

        if (activeStep != null)
        {
            activeStepUserName = await _context.Users
                .Where(u => u.Id == activeStep.AssignedUserId)
                .Select(u => u.FullName)
                .FirstOrDefaultAsync();
        }

        var createdByName = await _context.Users
            .Where(u => u.Id == memo.CreatedByUserId)
            .Select(u => u.FullName)
            .FirstOrDefaultAsync();

        return new MemoResponse
        {
            MemoId = memo.MemoId,
            MemoNumber = memo.MemoNumber,
            Subject = memo.Subject,
            MemoType = memo.MemoType,
            DepartmentId = memo.DepartmentId,
            Priority = memo.Priority,
            CurrentStatus = memo.CurrentStatus,
            CreatedAt = memo.CreatedAt,
            UpdatedAt = memo.UpdatedAt,
            SubmittedAt = memo.SubmittedAt,
            ApprovedAt = memo.ApprovedAt,
            RevertedAt = memo.RevertedAt,
            VetoedAt = memo.VetoedAt,
            CreatedByUserId = memo.CreatedByUserId,
            CreatedByName = createdByName,
            RevisionNo = memo.RevisionNo,
            IsPublished = memo.IsPublished,
            WorkflowStepCount = memo.WorkflowSteps.Count(w => w.IsCurrentRevision),
            ApprovedStepCount = memo.WorkflowSteps.Count(w =>
                w.IsCurrentRevision && w.Status == WorkflowStepStatus.Approved),
            PendingStepCount = memo.WorkflowSteps.Count(w =>
                w.IsCurrentRevision && w.Status == WorkflowStepStatus.Pending),
            ActiveStepUserId = activeStep?.AssignedUserId ?? 0,
            ActiveStepUserName = activeStepUserName,
            ActiveStepRole = activeStep?.Role
        };
    }
}