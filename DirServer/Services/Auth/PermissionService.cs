using AuthDemo.Api.Models;

namespace AuthDemo.Api.Services;

public static class PermissionService
{
    public static object BuildPermissions(string? role) => new
    {
        canViewOwnDocs = true,
        canViewAllDocs = AppRoles.HasMinRole(role, AppRoles.Executive),
        canUploadDocs = true,
        canEditOwnDocs = true,
        canShareDocs = true,
        canManageUsers = AppRoles.HasMinRole(role, AppRoles.UnitHead),
        canControlDepartment = AppRoles.HasMinRole(role, AppRoles.DeptHead),
        canAccessAdmin = AppRoles.HasMinRole(role, AppRoles.Executive)
    };
}