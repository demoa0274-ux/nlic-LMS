namespace AuthDemo.Api.DTOs
{
    public class CreateNotificationDto
    {
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string Type { get; set; } = string.Empty;
        public Guid? ReferenceId { get; set; }
        public string? ReferenceType { get; set; }
        public string RecipientUserId { get; set; } = string.Empty;
        public string? ActionUrl { get; set; }
    }
}