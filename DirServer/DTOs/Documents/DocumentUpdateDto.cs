using Microsoft.AspNetCore.Http;

namespace AuthDemo.Api.DTOs;

public class DocumentUpdateDto
{
    public string Title { get; set; } = string.Empty;
    public string Document_Type { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;

    public string Uploader_Name { get; set; } = string.Empty;
    public string Uploader_Email { get; set; } = string.Empty;
    public string Position { get; set; } = string.Empty;

    public int Department_Id { get; set; }
    public IFormFile? File { get; set; }

    // Professional metadata
    public string? LetterType { get; set; }
    public string? Subject { get; set; }
    public DateTime? DocumentDate { get; set; }
    public string? Priority { get; set; }
    public string? Status { get; set; }
    public string? FiscalYear { get; set; }
    public string? ReferenceNumber { get; set; }
    public string? Tags { get; set; }
}