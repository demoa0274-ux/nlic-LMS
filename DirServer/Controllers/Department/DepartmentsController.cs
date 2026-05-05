using System.Security.Claims;
using AuthDemo.Api.Data;
using AuthDemo.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DepartmentsController : ControllerBase
{
    private readonly AppDbContext _context;

    public DepartmentsController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetDepartments()
    {
        var departments = await _context.Departments
            .OrderBy(d => d.Name)
            .Select(d => new
            {
                id = d.Id,
                name = d.Name,
                code = d.Code
            })
            .ToListAsync();

        return Ok(departments);
    }

    [Authorize]
    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDepartmentDashboard()
    {
        var email = User.FindFirst(ClaimTypes.Email)?.Value;

        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Email == email);

        if (user == null)
        {
            return NotFound(new { message = "User not found" });
        }

        var role = AppRoles.Normalize(user.Role?.Name);

        if (!AppRoles.HasMinRole(role, AppRoles.UnitHead))
        {
            return Forbid();
        }

        return Ok(new
        {
            fullName = user.FullName,
            email = user.Email,
            role,
            department = user.Department == null
                ? null
                : new
                {
                    id = user.Department.Id,
                    name = user.Department.Name,
                    code = user.Department.Code
                }
        });
    }
}