namespace AuthDemo.Api.DTOs.Memos;

public class MemoActionRequest
{
    public int UserId { get; set; }

    public string? Remarks { get; set; }

    public bool IsSigned { get; set; } = false;

    public string? SignatureHash { get; set; }

    public DateTime? SignedAt { get; set; }

    public string? SignatureMetadata { get; set; }
}