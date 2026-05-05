namespace AuthDemo.Api.Models;

public class Document
{
    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;
    public string DocumentType { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public string UploaderName { get; set; } = string.Empty;
    public string UploaderEmail { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;

    public string FileName { get; set; } = string.Empty;
    public string StoredFileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long FileSize { get; set; }

    public string FolderPath { get; set; } = string.Empty;

    public int DepartmentId { get; set; }
    public Department? Department { get; set; }

    public int UploadedByUserId { get; set; }
    public AppUser? UploadedByUser { get; set; }

    public string? LetterType { get; set; }
    public string? Subject { get; set; }
    public DateTime? DocumentDate { get; set; }
    public string? Priority { get; set; }
    public string? Status { get; set; } = "Pending";
    public string? FiscalYear { get; set; }
    public string? ReferenceNumber { get; set; }
    public string? Tags { get; set; }

    public int? ApprovedByUserId { get; set; }
    public AppUser? ApprovedByUser { get; set; }
    public DateTime? ApprovedAt { get; set; }
    public string? ApprovalRemarks { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    public ICollection<DocumentView> Views { get; set; } = new List<DocumentView>();
}