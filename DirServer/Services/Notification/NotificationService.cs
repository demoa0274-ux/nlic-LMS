using AuthDemo.Api.Data;
using AuthDemo.Api.DTOs;
using AuthDemo.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Services;

public class NotificationService
{
    private readonly AppDbContext _context;
    private readonly NotificationHubService _hubService;
    private readonly EmailService _emailService;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(
        AppDbContext context,
        NotificationHubService hubService,
        EmailService emailService,
        ILogger<NotificationService> logger)
    {
        _context = context;
        _hubService = hubService;
        _emailService = emailService;
        _logger = logger;
    }

    public async Task NotifyDocumentUploadedAsync(
        Document document,
        AppUser uploadedBy,
        CancellationToken cancellationToken = default)
    {
        var recipients = await _context.Users
            .Where(u => u.Id != uploadedBy.Id)
            .Where(u => u.RoleId == 3 || u.RoleId == 4)
            .ToListAsync(cancellationToken);

        var departmentName = await _context.Departments
            .Where(d => d.Id == document.DepartmentId)
            .Select(d => d.Name)
            .FirstOrDefaultAsync(cancellationToken) ?? "Unknown Department";

        foreach (var recipient in recipients)
        {
            var notification = new Notification
            {
                Title = "New Document Uploaded",
                Message = $"{uploadedBy.FullName} uploaded '{document.Title}'",
                Type = "document_uploaded",
                DocumentId = document.Id,
                RecipientUserId = recipient.Id,
                ActionUrl = $"/documents/{document.Id}",
                CreatedAt = DateTime.UtcNow,
                IsRead = false
            };

            _context.Notifications.Add(notification);
            await _context.SaveChangesAsync(cancellationToken);

            var dto = new NotificationDto
            {
                Id = notification.Id,
                Title = notification.Title,
                Message = notification.Message,
                Type = notification.Type,
                DocumentId = notification.DocumentId,
                RecipientUserId = notification.RecipientUserId,
                IsRead = notification.IsRead,
                CreatedAt = notification.CreatedAt,
                ReadAt = notification.ReadAt,
                ActionUrl = notification.ActionUrl
            };

            if (!string.IsNullOrWhiteSpace(recipient.Email))
            {
                await _hubService.SendNotificationToUserAsync(recipient.Email, dto, cancellationToken);

                var unreadCount = await _context.Notifications
                    .CountAsync(n => n.RecipientUserId == recipient.Id && !n.IsRead, cancellationToken);

                await _hubService.SendUnreadCountAsync(recipient.Email, unreadCount, cancellationToken);
            }

            if (!string.IsNullOrWhiteSpace(recipient.Email))
            {
                try
                {
                    var uploadTime = document.CreatedAt.ToLocalTime().ToString("dd MMM yyyy, hh:mm tt");

                    var body = $@"
                        <div style='font-family: Arial, sans-serif; font-size: 14px; color: #1f2937; line-height: 1.6;'>
                            <p>Hi Sir/Madam,</p>

                            <p>
                                This is to inform you that a new document has been uploaded by 
                                <strong>{uploadedBy.FullName}</strong> from 
                                <strong>{departmentName}</strong> at 
                                <strong>{uploadTime}</strong>.
                            </p>

                            <table style='border-collapse: collapse; width: 100%; margin: 16px 0;'>
                                <tr>
                                    <td style='padding: 8px; border: 1px solid #d1d5db; width: 180px; background-color: #f9fafb;'><strong>Document Title</strong></td>
                                    <td style='padding: 8px; border: 1px solid #d1d5db;'>{document.Title}</td>
                                </tr>
                                <tr>
                                    <td style='padding: 8px; border: 1px solid #d1d5db; background-color: #f9fafb;'><strong>Description</strong></td>
                                    <td style='padding: 8px; border: 1px solid #d1d5db;'>{document.Description}</td>
                                </tr>
                                <tr>
                                    <td style='padding: 8px; border: 1px solid #d1d5db; background-color: #f9fafb;'><strong>Uploaded By</strong></td>
                                    <td style='padding: 8px; border: 1px solid #d1d5db;'>{uploadedBy.FullName}</td>
                                </tr>
                                <tr>
                                    <td style='padding: 8px; border: 1px solid #d1d5db; background-color: #f9fafb;'><strong>Department</strong></td>
                                    <td style='padding: 8px; border: 1px solid #d1d5db;'>{departmentName}</td>
                                </tr>
                                <tr>
                                    <td style='padding: 8px; border: 1px solid #d1d5db; background-color: #f9fafb;'><strong>Upload Time</strong></td>
                                    <td style='padding: 8px; border: 1px solid #d1d5db;'>{uploadTime}</td>
                                </tr>
                            </table>

                            <p>Please check the system notification panel for more details.</p>

                            <p>Regards,<br/>NLIC Library System</p>
                        </div>";

                    await _emailService.SendAsync(
                        recipient.Email,
                        $"Document Upload Notification - {document.Title}",
                        body,
                        cancellationToken);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Failed to send notification email to {Email}", recipient.Email);
                }
            }
        }
    }

    public async Task<List<NotificationDto>> GetMyNotificationsAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Notifications
            .Where(n => n.RecipientUserId == userId)
            .OrderByDescending(n => n.CreatedAt)
            .Select(n => new NotificationDto
            {
                Id = n.Id,
                Title = n.Title,
                Message = n.Message,
                Type = n.Type,
                DocumentId = n.DocumentId,
                RecipientUserId = n.RecipientUserId,
                IsRead = n.IsRead,
                CreatedAt = n.CreatedAt,
                ReadAt = n.ReadAt,
                ActionUrl = n.ActionUrl
            })
            .ToListAsync(cancellationToken);
    }

    public async Task<int> GetUnreadCountAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        return await _context.Notifications
            .CountAsync(n => n.RecipientUserId == userId && !n.IsRead, cancellationToken);
    }

    public async Task MarkAsReadAsync(
        int notificationId,
        int userId,
        CancellationToken cancellationToken = default)
    {
        var notification = await _context.Notifications
            .FirstOrDefaultAsync(n => n.Id == notificationId && n.RecipientUserId == userId, cancellationToken);

        if (notification == null)
            return;

        if (!notification.IsRead)
        {
            notification.IsRead = true;
            notification.ReadAt = DateTime.UtcNow;
            await _context.SaveChangesAsync(cancellationToken);
        }

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);
        if (user != null && !string.IsNullOrWhiteSpace(user.Email))
        {
            var unreadCount = await GetUnreadCountAsync(userId, cancellationToken);
            await _hubService.SendUnreadCountAsync(user.Email, unreadCount, cancellationToken);
        }
    }

    public async Task MarkAllAsReadAsync(
        int userId,
        CancellationToken cancellationToken = default)
    {
        var items = await _context.Notifications
            .Where(n => n.RecipientUserId == userId && !n.IsRead)
            .ToListAsync(cancellationToken);

        foreach (var item in items)
        {
            item.IsRead = true;
            item.ReadAt = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync(cancellationToken);

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId, cancellationToken);
        if (user != null && !string.IsNullOrWhiteSpace(user.Email))
        {
            await _hubService.SendUnreadCountAsync(user.Email, 0, cancellationToken);
        }
    }
}