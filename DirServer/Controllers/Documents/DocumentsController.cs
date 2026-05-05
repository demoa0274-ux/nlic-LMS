using System.Security.Claims;
using AuthDemo.Api.Data;
using AuthDemo.Api.DTOs;
using AuthDemo.Api.Models;
using AuthDemo.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DocumentsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IWebHostEnvironment _environment;
    private readonly NotificationService _notificationService;

    private static readonly string[] AllowedExtensions =
    {
        ".pdf", ".doc", ".docx", ".xls", ".xlsx", ".png", ".jpg", ".jpeg"
    };

    public DocumentsController(
        AppDbContext context,
        IWebHostEnvironment environment,
        NotificationService notificationService)
    {
        _context = context;
        _environment = environment;
        _notificationService = notificationService;
    }

    private static string NormalizeRoleText(string? role)
        {
            return (role ?? string.Empty)
                .Trim()
                .ToLowerInvariant()
                .Replace("-", "_")
                .Replace(" ", "_");
        }

    private static bool IsExecutiveRole(string? role)
    {
        var r = NormalizeRoleText(role);
        return r == "executive" || r == "admin";
    }

    private static bool IsDepartmentHeadRole(string? role)
    {
        var r = NormalizeRoleText(role);
        return r == "dept_head" || r == "department_head";
    }

    private static bool IsApproverRole(string? role)
    {
        return IsExecutiveRole(role) || IsDepartmentHeadRole(role);
    }

    private static bool IsNormalSubmitterRole(string? role)
    {
        var r = NormalizeRoleText(role);
        return r == "staff" || r == "user" || r == "unit_head";
    }

    private async Task<AppUser?> GetCurrentUser()
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

        if (string.IsNullOrWhiteSpace(userEmail))
            return null;

        return await _context.Users
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Email == userEmail);
    }

    private string GetCurrentRole()
    {
        var claim = User.FindFirst(ClaimTypes.Role)?.Value;
        return AppRoles.Normalize(claim);
    }

    private static string SafeFolderName(string value)
    {
        var invalidChars = Path.GetInvalidFileNameChars();

        var cleaned = new string(
            (value ?? "")
                .Where(ch => !invalidChars.Contains(ch))
                .ToArray()
        ).Trim();

        return string.IsNullOrWhiteSpace(cleaned)
            ? "Unknown_Department"
            : cleaned.Replace(" ", "_");
    }

    private string GetDocumentFilePath(Document document)
    {
        if (!string.IsNullOrWhiteSpace(document.FolderPath))
        {
            return Path.Combine(
                _environment.ContentRootPath,
                document.FolderPath,
                document.StoredFileName
            );
        }

        return Path.Combine(
            _environment.ContentRootPath,
            "Uploads",
            "Documents",
            document.StoredFileName
        );
    }

    private static object MapDocument(Document d)
    {
        return new
        {
            id = d.Id,
            title = d.Title,
            document_type = d.DocumentType,
            description = d.Description,

            uploader_name = d.UploaderName,
            uploader_email = d.UploaderEmail,
            position = d.Position,

            file_name = d.FileName,
            stored_file_name = d.StoredFileName,
            content_type = d.ContentType,
            file_size = d.FileSize,
            folder_path = d.FolderPath,

            department_id = d.DepartmentId,
            departmentName = d.Department != null ? d.Department.Name : null,
            department = d.Department != null ? new
            {
                id = d.Department.Id,
                name = d.Department.Name,
                code = d.Department.Code
            } : null,

            letter_type = d.LetterType,
            subject = d.Subject,
            document_date = d.DocumentDate,
            priority = d.Priority,
            status = d.Status,
            fiscal_year = d.FiscalYear,
            reference_number = d.ReferenceNumber,
            tags = d.Tags,

            uploaded_by_user_id = d.UploadedByUserId,
            uploaded_by = d.UploadedByUser == null ? null : new
            {
                id = d.UploadedByUser.Id,
                full_name = d.UploadedByUser.FullName,
                email = d.UploadedByUser.Email
            },

            approved_by_user_id = d.ApprovedByUserId,
            approved_at = d.ApprovedAt,
            approval_remarks = d.ApprovalRemarks,
            approved_by = d.ApprovedByUser == null ? null : new
            {
                id = d.ApprovedByUser.Id,
                full_name = d.ApprovedByUser.FullName,
                email = d.ApprovedByUser.Email
            },

            created_at = d.CreatedAt,
            updated_at = d.UpdatedAt
        };
    }

    [Authorize]
    [HttpGet]
    public async Task<IActionResult> GetDocuments()
    {
        var user = await GetCurrentUser();
        var userRole = GetCurrentRole();

        if (user == null)
            return Unauthorized(new { message = "User not found" });

        var query = _context.Documents
            .Include(d => d.Department)
            .Include(d => d.UploadedByUser)
            .Include(d => d.ApprovedByUser)
            .AsQueryable();

        if (IsExecutiveRole(userRole))
        {
            // Executive sees all documents.
        }
        else if (IsDepartmentHeadRole(userRole))
        {
            if (!user.DepartmentId.HasValue)
                return Ok(new List<object>());

            query = query.Where(d => d.DepartmentId == user.DepartmentId.Value);
        }
        else
        {
            if (!user.DepartmentId.HasValue)
                return Ok(new List<object>());

            query = query.Where(d =>
                d.DepartmentId == user.DepartmentId.Value &&
                (
                    d.Status == "Approved" ||
                    d.UploadedByUserId == user.Id
                )
            );
        }

        var documents = await query
            .OrderByDescending(d => d.CreatedAt)
            .ToListAsync();

        return Ok(documents.Select(MapDocument));
    }

    [Authorize]
    [HttpPost]
    [RequestSizeLimit(10_000_000)]
    public async Task<IActionResult> CreateDocument([FromForm] DocumentCreateDto dto)
    {
        var user = await GetCurrentUser();
        var userRole = GetCurrentRole();

        if (user == null)
            return Unauthorized(new { message = "User not found." });

        if (string.IsNullOrWhiteSpace(dto.Title))
            return BadRequest(new { message = "Document title is required." });

        if (string.IsNullOrWhiteSpace(dto.Document_Type))
            return BadRequest(new { message = "Document type is required." });

        if (string.IsNullOrWhiteSpace(dto.Description))
            return BadRequest(new { message = "Description is required." });

        if (string.IsNullOrWhiteSpace(dto.Uploader_Name))
            return BadRequest(new { message = "Uploader name is required." });

        if (string.IsNullOrWhiteSpace(dto.Uploader_Email))
            return BadRequest(new { message = "Uploader email is required." });

        if (string.IsNullOrWhiteSpace(dto.Position))
            return BadRequest(new { message = "Position is required." });

        if (dto.File == null || dto.File.Length == 0)
            return BadRequest(new { message = "File is required." });

        if (dto.File.Length > 10_000_000)
            return BadRequest(new { message = "Max file size is 10MB." });

        var department = await _context.Departments.FindAsync(dto.Department_Id);
        if (department == null)
            return BadRequest(new { message = "Invalid department." });

        var ext = Path.GetExtension(dto.File.FileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(ext))
            return BadRequest(new { message = "Unsupported file type." });

        if (!IsExecutiveRole(userRole))
        {
            if (!user.DepartmentId.HasValue || user.DepartmentId.Value != dto.Department_Id)
                return Forbid();
        }

        var isApprover = IsApproverRole(userRole);
        var initialStatus = isApprover ? "Approved" : "Pending";

        var departmentFolderName = SafeFolderName(department.Code ?? department.Name);

        var uploadsRoot = Path.Combine(
            _environment.ContentRootPath,
            "Uploads",
            "Documents",
            departmentFolderName
        );

        Directory.CreateDirectory(uploadsRoot);

        var storedFileName = $"{Guid.NewGuid()}{ext}";
        var filePath = Path.Combine(uploadsRoot, storedFileName);

        await using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await dto.File.CopyToAsync(stream);
        }

        var relativeFolderPath = Path.Combine(
            "Uploads",
            "Documents",
            departmentFolderName
        );

        var document = new Document
        {
            Title = dto.Title.Trim(),
            DocumentType = dto.Document_Type.Trim(),
            Description = dto.Description.Trim(),

            UploaderName = dto.Uploader_Name.Trim(),
            UploaderEmail = dto.Uploader_Email.Trim().ToLowerInvariant(),
            Position = dto.Position.Trim(),

            FileName = dto.File.FileName,
            StoredFileName = storedFileName,
            ContentType = dto.File.ContentType ?? "application/octet-stream",
            FileSize = dto.File.Length,
            FolderPath = relativeFolderPath,

            DepartmentId = dto.Department_Id,
            UploadedByUserId = user.Id,

            LetterType = dto.LetterType,
            Subject = dto.Subject,
            DocumentDate = dto.DocumentDate,
            Priority = string.IsNullOrWhiteSpace(dto.Priority) ? "Normal" : dto.Priority,
            Status = initialStatus,
            FiscalYear = dto.FiscalYear,
            ReferenceNumber = dto.ReferenceNumber,
            Tags = dto.Tags,

            ApprovedByUserId = isApprover ? user.Id : null,
            ApprovedAt = isApprover ? DateTime.UtcNow : null,
            ApprovalRemarks = isApprover ? "Auto-approved because uploader is approver." : null,

            CreatedAt = DateTime.UtcNow
        };

        _context.Documents.Add(document);
        await _context.SaveChangesAsync();

        await _notificationService.NotifyDocumentUploadedAsync(
            document,
            user,
            HttpContext.RequestAborted
        );

        return Ok(new
        {
            message = initialStatus == "Approved"
                ? "Document uploaded and approved successfully."
                : "Document submitted successfully and is pending approval.",
            document_id = document.Id,
            status = document.Status
        });
    }

    [Authorize]
    [HttpPut("{id}")]
    [RequestSizeLimit(10_000_000)]
    public async Task<IActionResult> UpdateDocument(int id, [FromForm] DocumentUpdateDto dto)
    {
        var user = await GetCurrentUser();
        var userRole = GetCurrentRole();

        if (user == null)
            return Unauthorized(new { message = "User not found." });

        var document = await _context.Documents
            .Include(d => d.Department)
            .FirstOrDefaultAsync(d => d.Id == id);

        if (document == null)
            return NotFound(new { message = "Document not found." });

        if (!IsExecutiveRole(userRole))
        {
            if (!user.DepartmentId.HasValue || document.DepartmentId != user.DepartmentId.Value)
                return Forbid();
        }

        if (!IsApproverRole(userRole) && document.UploadedByUserId != user.Id)
        {
            return Forbid();
        }

        if (string.IsNullOrWhiteSpace(dto.Title))
            return BadRequest(new { message = "Document title is required." });

        if (string.IsNullOrWhiteSpace(dto.Document_Type))
            return BadRequest(new { message = "Document type is required." });

        if (string.IsNullOrWhiteSpace(dto.Description))
            return BadRequest(new { message = "Description is required." });

        if (string.IsNullOrWhiteSpace(dto.Uploader_Name))
            return BadRequest(new { message = "Uploader name is required." });

        if (string.IsNullOrWhiteSpace(dto.Uploader_Email))
            return BadRequest(new { message = "Uploader email is required." });

        if (string.IsNullOrWhiteSpace(dto.Position))
            return BadRequest(new { message = "Position is required." });

        var department = await _context.Departments.FindAsync(dto.Department_Id);
        if (department == null)
            return BadRequest(new { message = "Invalid department." });

        document.Title = dto.Title.Trim();
        document.DocumentType = dto.Document_Type.Trim();
        document.Description = dto.Description.Trim();
        document.UploaderName = dto.Uploader_Name.Trim();
        document.UploaderEmail = dto.Uploader_Email.Trim().ToLowerInvariant();
        document.Position = dto.Position.Trim();
        document.DepartmentId = dto.Department_Id;

        document.LetterType = dto.LetterType;
        document.Subject = dto.Subject;
        document.DocumentDate = dto.DocumentDate;
        document.Priority = string.IsNullOrWhiteSpace(dto.Priority) ? "Normal" : dto.Priority;
        document.FiscalYear = dto.FiscalYear;
        document.ReferenceNumber = dto.ReferenceNumber;
        document.Tags = dto.Tags;

        if (IsApproverRole(userRole) && !string.IsNullOrWhiteSpace(dto.Status))
        {
            document.Status = dto.Status;
        }

        document.UpdatedAt = DateTime.UtcNow;

        if (dto.File != null && dto.File.Length > 0)
        {
            if (dto.File.Length > 10_000_000)
                return BadRequest(new { message = "Max file size is 10MB." });

            var ext = Path.GetExtension(dto.File.FileName).ToLowerInvariant();
            if (!AllowedExtensions.Contains(ext))
                return BadRequest(new { message = "Unsupported file type." });

            var oldPath = GetDocumentFilePath(document);
            if (System.IO.File.Exists(oldPath))
                System.IO.File.Delete(oldPath);

            var departmentFolderName = SafeFolderName(department.Code ?? department.Name);

            var uploadsRoot = Path.Combine(
                _environment.ContentRootPath,
                "Uploads",
                "Documents",
                departmentFolderName
            );

            Directory.CreateDirectory(uploadsRoot);

            var storedFileName = $"{Guid.NewGuid()}{ext}";
            var newPath = Path.Combine(uploadsRoot, storedFileName);

            await using (var stream = new FileStream(newPath, FileMode.Create))
            {
                await dto.File.CopyToAsync(stream);
            }

            document.FileName = dto.File.FileName;
            document.StoredFileName = storedFileName;
            document.ContentType = dto.File.ContentType ?? "application/octet-stream";
            document.FileSize = dto.File.Length;
            document.FolderPath = Path.Combine("Uploads", "Documents", departmentFolderName);
        }

        await _context.SaveChangesAsync();

        return Ok(new { message = "Document updated successfully." });
    }

    [Authorize]
    [HttpPost("{id}/approve")]
    public async Task<IActionResult> ApproveDocument(int id, [FromBody] DocumentApprovalDto dto)
    {
        var user = await GetCurrentUser();
        var userRole = GetCurrentRole();

        if (user == null)
            return Unauthorized(new { message = "User not found." });

        if (!IsApproverRole(userRole))
            return Forbid();

        var document = await _context.Documents.FirstOrDefaultAsync(d => d.Id == id);
        if (document == null)
            return NotFound(new { message = "Document not found." });

        if (!IsExecutiveRole(userRole))
        {
            if (!user.DepartmentId.HasValue || document.DepartmentId != user.DepartmentId.Value)
                return Forbid();
        }

        document.Status = "Approved";
        document.ApprovedByUserId = user.Id;
        document.ApprovedAt = DateTime.UtcNow;
        document.ApprovalRemarks = dto.Remarks;
        document.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Document approved successfully." });
    }

    [Authorize]
    [HttpPost("{id}/reject")]
    public async Task<IActionResult> RejectDocument(int id, [FromBody] DocumentApprovalDto dto)
    {
        var user = await GetCurrentUser();
        var userRole = GetCurrentRole();

        if (user == null)
            return Unauthorized(new { message = "User not found." });

        if (!IsApproverRole(userRole))
            return Forbid();

        var document = await _context.Documents.FirstOrDefaultAsync(d => d.Id == id);
        if (document == null)
            return NotFound(new { message = "Document not found." });

        if (!IsExecutiveRole(userRole))
        {
            if (!user.DepartmentId.HasValue || document.DepartmentId != user.DepartmentId.Value)
                return Forbid();
        }

        document.Status = "Rejected";
        document.ApprovedByUserId = user.Id;
        document.ApprovedAt = DateTime.UtcNow;
        document.ApprovalRemarks = dto.Remarks;
        document.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Document rejected successfully." });
    }

    [Authorize]
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteDocument(int id)
    {
        var user = await GetCurrentUser();
        var userRole = GetCurrentRole();

        if (user == null)
            return Unauthorized(new { message = "User not found." });

        var document = await _context.Documents.FindAsync(id);
        if (document == null)
            return NotFound(new { message = "Document not found." });

        if (!IsExecutiveRole(userRole))
        {
            if (!user.DepartmentId.HasValue || document.DepartmentId != user.DepartmentId.Value)
                return Forbid();
        }

        if (!IsApproverRole(userRole) && document.UploadedByUserId != user.Id)
            return Forbid();

        var filePath = GetDocumentFilePath(document);

        if (System.IO.File.Exists(filePath))
            System.IO.File.Delete(filePath);

        _context.Documents.Remove(document);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Document deleted successfully." });
    }

    [Authorize]
    [HttpGet("{id}/blob")]
    public async Task<IActionResult> GetDocumentBlob(int id)
    {
        var user = await GetCurrentUser();
        var userRole = GetCurrentRole();

        if (user == null)
            return Unauthorized(new { message = "User not found." });

        var document = await _context.Documents.FirstOrDefaultAsync(d => d.Id == id);
        if (document == null)
            return NotFound(new { message = "Document not found." });

        if (!IsExecutiveRole(userRole))
        {
            if (!user.DepartmentId.HasValue || document.DepartmentId != user.DepartmentId.Value)
                return Forbid();
        }

        if (!IsApproverRole(userRole) &&
            document.Status != "Approved" &&
            document.UploadedByUserId != user.Id)
        {
            return Forbid();
        }

        var filePath = GetDocumentFilePath(document);

        if (!System.IO.File.Exists(filePath))
            return NotFound(new { message = "File not found on server." });

        await LogDocumentAction(document.Id, "preview");

        var bytes = await System.IO.File.ReadAllBytesAsync(filePath);
        return File(bytes, document.ContentType, enableRangeProcessing: true);
    }

    [Authorize]
    [HttpGet("{id}/download")]
    public async Task<IActionResult> DownloadDocument(int id)
    {
        var user = await GetCurrentUser();
        var userRole = GetCurrentRole();

        if (user == null)
            return Unauthorized(new { message = "User not found." });

        var document = await _context.Documents.FirstOrDefaultAsync(d => d.Id == id);
        if (document == null)
            return NotFound(new { message = "Document not found." });

        if (!IsExecutiveRole(userRole))
        {
            if (!user.DepartmentId.HasValue || document.DepartmentId != user.DepartmentId.Value)
                return Forbid();
        }

        if (!IsApproverRole(userRole) &&
            document.Status != "Approved" &&
            document.UploadedByUserId != user.Id)
        {
            return Forbid();
        }

        var filePath = GetDocumentFilePath(document);

        if (!System.IO.File.Exists(filePath))
            return NotFound(new { message = "File not found on server." });

        await LogDocumentAction(document.Id, "download");

        var bytes = await System.IO.File.ReadAllBytesAsync(filePath);
        return File(bytes, document.ContentType, document.FileName);
    }

    [Authorize]
    [HttpGet("{id}/views")]
    public async Task<IActionResult> GetDocumentViews(int id)
    {
        var userRole = GetCurrentRole();

        if (!IsApproverRole(userRole))
            return Forbid();

        var exists = await _context.Documents.AnyAsync(d => d.Id == id);
        if (!exists)
            return NotFound(new { message = "Document not found." });

        var history = await _context.DocumentViews
            .Include(v => v.User)
            .Where(v => v.DocumentId == id)
            .OrderByDescending(v => v.ViewedAt)
            .Select(v => new
            {
                id = v.Id,
                action = v.Action,
                viewed_at = v.ViewedAt,
                ip_address = v.IpAddress,
                user_agent = v.UserAgent,
                user = v.User == null ? null : new
                {
                    id = v.User.Id,
                    full_name = v.User.FullName,
                    email = v.User.Email
                }
            })
            .ToListAsync();

        return Ok(new
        {
            total = history.Count,
            history
        });
    }

    private async Task LogDocumentAction(int documentId, string action)
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;
        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail);
        if (user == null) return;

        var entry = new DocumentView
        {
            DocumentId = documentId,
            UserId = user.Id,
            Action = action,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString(),
            UserAgent = Request.Headers.UserAgent.ToString(),
            ViewedAt = DateTime.UtcNow
        };

        _context.DocumentViews.Add(entry);
        await _context.SaveChangesAsync();
    }
}