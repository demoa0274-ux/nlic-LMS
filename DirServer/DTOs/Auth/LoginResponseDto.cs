namespace AuthDemo.Api.DTOs;

public class LoginResponseDto
{
    public string Token { get; set; } = string.Empty;

    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;

    public string Role { get; set; } = string.Empty;
    public object? Department { get; set; }
    public object? Permissions { get; set; }
}