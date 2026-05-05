using AuthDemo.Api.DTOs;
using Microsoft.AspNetCore.SignalR;

namespace AuthDemo.Api.Services;

public class NotificationHubService
{
    private readonly IHubContext<NotificationHub> _hubContext;

    public NotificationHubService(IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }

    public async Task SendNotificationToUserAsync(
        string userKey,
        NotificationDto notification,
        CancellationToken cancellationToken = default)
    {
        await _hubContext.Clients
            .Group($"user:{userKey}")
            .SendAsync("notificationReceived", notification, cancellationToken);
    }

    public async Task SendUnreadCountAsync(
        string userKey,
        int unreadCount,
        CancellationToken cancellationToken = default)
    {
        await _hubContext.Clients
            .Group($"user:{userKey}")
            .SendAsync("notificationUnreadCountChanged", unreadCount, cancellationToken);
    }
}