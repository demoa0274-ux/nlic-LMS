using System.Security.Claims;
using AuthDemo.Api.Data;
using AuthDemo.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly NotificationService _notificationService;

    public NotificationsController(AppDbContext context, NotificationService notificationService)
    {
        _context = context;
        _notificationService = notificationService;
    }

    [HttpGet]
    public async Task<IActionResult> GetMyNotifications(CancellationToken cancellationToken)
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail, cancellationToken);
        if (user == null)
            return Unauthorized(new { message = "User not found." });

        var result = await _notificationService.GetMyNotificationsAsync(user.Id, cancellationToken);
        return Ok(result);
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount(CancellationToken cancellationToken)
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail, cancellationToken);
        if (user == null)
            return Unauthorized(new { message = "User not found." });

        var count = await _notificationService.GetUnreadCountAsync(user.Id, cancellationToken);
        return Ok(new { count });
    }

    [HttpPost("{id}/read")]
    public async Task<IActionResult> MarkAsRead(int id, CancellationToken cancellationToken)
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail, cancellationToken);
        if (user == null)
            return Unauthorized(new { message = "User not found." });

        await _notificationService.MarkAsReadAsync(id, user.Id, cancellationToken);
        return Ok(new { message = "Notification marked as read." });
    }

    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllAsRead(CancellationToken cancellationToken)
    {
        var userEmail = User.FindFirst(ClaimTypes.Email)?.Value;

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == userEmail, cancellationToken);
        if (user == null)
            return Unauthorized(new { message = "User not found." });

        await _notificationService.MarkAllAsReadAsync(user.Id, cancellationToken);
        return Ok(new { message = "All notifications marked as read." });
    }
}