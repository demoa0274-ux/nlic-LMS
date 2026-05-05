using System.Security.Claims;
using AuthDemo.Api.Data;
using AuthDemo.Api.DTOs;
using AuthDemo.Api.Models;
using AuthDemo.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PasswordService _passwordService;

    public UsersController(AppDbContext context, PasswordService passwordService)
    {
        _context = context;
        _passwordService = passwordService;
    }

    private string CurrentRole => AppRoles.Normalize(User.FindFirstValue(ClaimTypes.Role));

    private int CurrentUserId =>
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : 0;

    private int? CurrentDepartmentId =>
        int.TryParse(User.FindFirst("department_id")?.Value, out var deptId) ? deptId : null;

    [HttpGet("me")]
    public async Task<IActionResult> GetMyProfile()
    {
        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Id == CurrentUserId);

        if (user == null)
            return NotFound(new { message = "User not found" });

        var roleName = AppRoles.Normalize(user.Role?.Name);

        return Ok(new
        {
            id = user.Id,
            fullName = user.FullName,
            email = user.Email,
            role = roleName,
            department = user.Department == null
                ? null
                : new
                {
                    id = user.Department.Id,
                    name = user.Department.Name,
                    code = user.Department.Code
                },
            permissions = PermissionService.BuildPermissions(roleName)
        });
    }

    [HttpGet]
    public async Task<IActionResult> GetAllUsers()
    {
        if (!AppRoles.HasMinRole(CurrentRole, AppRoles.UnitHead))
            return Forbid();

        var query = _context.Users
            .Include(u => u.Role)
            .Include(u => u.Department)
            .AsQueryable();

        if (CurrentRole == AppRoles.UnitHead && CurrentDepartmentId.HasValue)
        {
            query = query.Where(u => u.DepartmentId == CurrentDepartmentId.Value);
        }

        var users = await query
            .OrderBy(u => u.FullName)
            .Select(u => new
            {
                id = u.Id,
                full_name = u.FullName,
                fullName = u.FullName,
                email = u.Email,
                role = new
                {
                    id = u.Role != null ? u.Role.Id : 0,
                    name = u.Role != null ? u.Role.Name : AppRoles.Staff
                },
                department = u.Department == null
                    ? null
                    : new
                    {
                        id = u.Department.Id,
                        name = u.Department.Name,
                        code = u.Department.Code
                    },
                is_active = true
            })
            .ToListAsync();

        return Ok(users);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateUser(int id, UpdateUserDto dto)
    {
        if (!AppRoles.HasMinRole(CurrentRole, AppRoles.UnitHead))
            return Forbid();

        if (string.IsNullOrWhiteSpace(dto.FullName))
            return BadRequest(new { message = "Full name is required" });

        if (string.IsNullOrWhiteSpace(dto.Email))
            return BadRequest(new { message = "Email is required" });

        var user = await _context.Users
            .Include(u => u.Role)
            .FirstOrDefaultAsync(u => u.Id == id);

        if (user == null)
            return NotFound(new { message = "User not found" });

        if (CurrentRole == AppRoles.UnitHead)
        {
            if (!CurrentDepartmentId.HasValue || user.DepartmentId != CurrentDepartmentId.Value)
                return Forbid();
        }

        var email = dto.Email.Trim().ToLower();

        var emailExists = await _context.Users
            .AnyAsync(u => u.Email.ToLower() == email && u.Id != id);

        if (emailExists)
            return BadRequest(new { message = "Email already exists" });

        var normalizedRole = AppRoles.Normalize(dto.Role);

        if (CurrentRole == AppRoles.UnitHead &&
            (normalizedRole == AppRoles.DeptHead || normalizedRole == AppRoles.Executive))
        {
            return BadRequest(new { message = "Unit Head cannot assign higher-level roles" });
        }

        if (CurrentRole == AppRoles.DeptHead && normalizedRole == AppRoles.Executive)
        {
            return BadRequest(new { message = "Dept Head cannot assign executive role" });
        }

        var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == normalizedRole);

        if (role == null)
            return BadRequest(new { message = "Invalid role" });

        if (normalizedRole != AppRoles.Executive && dto.DepartmentId == null)
            return BadRequest(new { message = "Department is required for this role" });

        if (dto.DepartmentId.HasValue)
        {
            var departmentExists = await _context.Departments
                .AnyAsync(d => d.Id == dto.DepartmentId.Value);

            if (!departmentExists)
                return BadRequest(new { message = "Invalid department" });
        }

        if (CurrentRole == AppRoles.UnitHead)
        {
            if (normalizedRole != AppRoles.Executive && dto.DepartmentId != CurrentDepartmentId)
                return BadRequest(new { message = "Unit Head can only manage users in own department" });
        }

        user.FullName = dto.FullName.Trim();
        user.Email = email;
        user.RoleId = role.Id;
        user.DepartmentId = normalizedRole == AppRoles.Executive ? null : dto.DepartmentId;

        await _context.SaveChangesAsync();

        return Ok(new { message = "User updated successfully" });
    }

    [HttpPut("{id}/reset-password")]
    public async Task<IActionResult> ResetPassword(int id, ResetPasswordDto dto)
    {
        if (!AppRoles.HasMinRole(CurrentRole, AppRoles.UnitHead))
            return Forbid();

        if (string.IsNullOrWhiteSpace(dto.NewPassword))
            return BadRequest(new { message = "New password is required" });

        if (dto.NewPassword.Length < 6)
            return BadRequest(new { message = "Password must be at least 6 characters" });

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);

        if (user == null)
            return NotFound(new { message = "User not found" });

        if (CurrentRole == AppRoles.UnitHead)
        {
            if (!CurrentDepartmentId.HasValue || user.DepartmentId != CurrentDepartmentId.Value)
                return Forbid();
        }

        user.PasswordHash = _passwordService.HashPassword(dto.NewPassword);

        await _context.SaveChangesAsync();

        return Ok(new { message = "Password reset successfully" });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteUser(int id)
    {
        if (!AppRoles.HasMinRole(CurrentRole, AppRoles.UnitHead))
            return Forbid();

        if (id == CurrentUserId)
            return BadRequest(new { message = "You cannot delete your own account" });

        var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == id);

        if (user == null)
            return NotFound(new { message = "User not found" });

        if (CurrentRole == AppRoles.UnitHead)
        {
            if (!CurrentDepartmentId.HasValue || user.DepartmentId != CurrentDepartmentId.Value)
                return Forbid();
        }

        var hasDocuments = await _context.Documents.AnyAsync(d => d.UploadedByUserId == id);
        var hasDocumentViews = await _context.DocumentViews.AnyAsync(v => v.UserId == id);
        var hasNotifications = await _context.Notifications.AnyAsync(n => n.RecipientUserId == id);
        var hasCreatedMemos = await _context.Memos.AnyAsync(m => m.CreatedByUserId == id);
        var hasMemoWorkflowSteps = await _context.MemoWorkflowSteps.AnyAsync(w => w.AssignedUserId == id);

        if (
            hasDocuments ||
            hasDocumentViews ||
            hasNotifications ||
            hasCreatedMemos ||
            hasMemoWorkflowSteps
        )
        {
            return BadRequest(new
            {
                message = "This user cannot be deleted because they are linked to documents, notifications, or memo workflow history."
            });
        }

        _context.Users.Remove(user);
        await _context.SaveChangesAsync();

        return Ok(new { message = "User deleted successfully" });
    }

    [HttpGet("admin-only")]
    public IActionResult AdminOnly()
    {
        if (!AppRoles.HasMinRole(CurrentRole, AppRoles.Executive))
            return Forbid();

        return Ok(new { message = "Welcome Executive" });
    }

    [HttpGet("unit-head-above")]
    public IActionResult UnitHeadAbove()
    {
        if (!AppRoles.HasMinRole(CurrentRole, AppRoles.UnitHead))
            return Forbid();

        return Ok(new { message = "Welcome Unit Head or above" });
    }

    [HttpGet("dept-head-above")]
    public IActionResult DeptHeadAbove()
    {
        if (!AppRoles.HasMinRole(CurrentRole, AppRoles.DeptHead))
            return Forbid();

        return Ok(new { message = "Welcome Dept Head or above" });
    }
}