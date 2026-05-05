using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace AuthDemo.Api.Services;

[Authorize]
public class NotificationHub : Hub
{
    public override async Task OnConnectedAsync()
    {
        var userKey = Context.UserIdentifier;

        if (!string.IsNullOrWhiteSpace(userKey))
        {
            await Groups.AddToGroupAsync(Context.ConnectionId, $"user:{userKey}");
        }

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userKey = Context.UserIdentifier;

        if (!string.IsNullOrWhiteSpace(userKey))
        {
            await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"user:{userKey}");
        }

        await base.OnDisconnectedAsync(exception);
    }
}