using AuthDemo.Api.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Controllers;

[ApiController]
[Route("api/memo-users")]
public class MemoUsersController : ControllerBase
{
    private readonly AppDbContext _context;

    public MemoUsersController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet("search")]
    public async Task<IActionResult> SearchUsers([FromQuery] string? q)
    {
        var search = q?.Trim().ToLower();

        var query = _context.Users
            .Include(u => u.Department)
            .Include(u => u.Role)
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(u =>
                u.FullName.ToLower().Contains(search) ||
                u.Email.ToLower().Contains(search) ||
                (u.Department != null && u.Department.Name.ToLower().Contains(search)) ||
                (u.Department != null && u.Department.Code.ToLower().Contains(search)) ||
                (u.Role != null && u.Role.Name.ToLower().Contains(search))
            );
        }

        var users = await query
            .OrderBy(u => u.FullName)
            .Take(50)
            .Select(u => new
            {
                id = u.Id,
                fullName = u.FullName,
                email = u.Email,
                department = u.Department == null ? "" : u.Department.Name,
                departmentCode = u.Department == null ? "" : u.Department.Code,
                role = u.Role == null ? "" : u.Role.Name
            })
            .ToListAsync();

        return Ok(users);
    }
}