using AuthDemo.Api.Data;
using AuthDemo.Api.DTOs;
using AuthDemo.Api.Models;
using AuthDemo.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace AuthDemo.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly PasswordService _passwordService;
    private readonly TokenService _tokenService;

    public AuthController(
        AppDbContext context,
        PasswordService passwordService,
        TokenService tokenService)
    {
        _context = context;
        _passwordService = passwordService;
        _tokenService = tokenService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterRequestDto dto)
    {
        var email = dto.Email.Trim().ToLower();

        var emailExists = await _context.Users.AnyAsync(u => u.Email.ToLower() == email);
        if (emailExists)
            return BadRequest(new { message = "Email already exists" });

        var normalizedRole = AppRoles.Normalize(dto.Role);

        var role = await _context.Roles.FirstOrDefaultAsync(r => r.Name == normalizedRole);
        if (role == null)
            return BadRequest(new { message = "Invalid role" });

        // Executive does NOT require department
        if (normalizedRole != AppRoles.Executive && dto.DepartmentId == null)
            return BadRequest(new { message = "Department is required for this role" });

        if (dto.DepartmentId.HasValue)
        {
            var departmentExists = await _context.Departments.AnyAsync(d => d.Id == dto.DepartmentId.Value);
            if (!departmentExists)
                return BadRequest(new { message = "Invalid department" });
        }

        var user = new AppUser
        {
            FullName = dto.FullName.Trim(),
            Email = email,
            PasswordHash = _passwordService.HashPassword(dto.Password),
            RoleId = role.Id,
            DepartmentId = normalizedRole == AppRoles.Executive ? null : dto.DepartmentId
        };

        _context.Users.Add(user);
        await _context.SaveChangesAsync();

        return Ok(new { message = "User registered successfully" });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginRequestDto dto)
    {
        var email = dto.Email.Trim().ToLower();

        var user = await _context.Users
            .Include(u => u.Role)
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Email.ToLower() == email);

        if (user == null)
            return Unauthorized(new { message = "Invalid email or password" });

        var isPasswordValid = _passwordService.VerifyPassword(dto.Password, user.PasswordHash);
        if (!isPasswordValid)
            return Unauthorized(new { message = "Invalid email or password" });

        var token = _tokenService.CreateToken(user, dto.RememberMe);
        var roleName = AppRoles.Normalize(user.Role?.Name);

        var response = new LoginResponseDto
        {
            Token = token,
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Role = roleName,
            Department = user.Department == null
                ? null
                : new
                {
                    id = user.Department.Id,
                    name = user.Department.Name,
                    code = user.Department.Code
                },
            Permissions = PermissionService.BuildPermissions(roleName)
        };

        return Ok(response);
    }
}