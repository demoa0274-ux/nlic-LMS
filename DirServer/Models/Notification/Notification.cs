namespace AuthDemo.Api.Models;

public class Notification
{
    public int Id { get; set; }

    public string Title { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string Type { get; set; } = "document_uploaded";

    public int? DocumentId { get; set; }
    public Document? Document { get; set; }

    public int RecipientUserId { get; set; }
    public AppUser? RecipientUser { get; set; }

    public bool IsRead { get; set; } = false;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ReadAt { get; set; }

    public string? ActionUrl { get; set; }
}