namespace AuthDemo.Api.Models;

public class DocumentView
{
    public int Id { get; set; }

    public int DocumentId { get; set; }
    public Document? Document { get; set; }

    public int UserId { get; set; }
    public AppUser? User { get; set; }

    public string Action { get; set; } = string.Empty; 
    public string? IpAddress { get; set; }
    public string? UserAgent { get; set; }

    public DateTime ViewedAt { get; set; } = DateTime.UtcNow;
}