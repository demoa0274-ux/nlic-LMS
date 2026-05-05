namespace AuthDemo.Api.DTOs;

public class UpdateUserDto
{
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = "staff";
    public int? DepartmentId { get; set; }
}