namespace AuthDemo.Api.Models;

public static class AppRoles
{
    public const string Staff = "staff";
    public const string UnitHead = "unit_head";
    public const string DeptHead = "dept_head";
    public const string Executive = "executive";

    public static readonly string[] Hierarchy =
    [
        Staff,
        UnitHead,
        DeptHead,
        Executive
    ];

    public static string Normalize(string? raw)
    {
        if (string.IsNullOrWhiteSpace(raw))
            return Staff;

        var r = raw.Trim().ToLower().Replace(" ", "_").Replace("-", "_");

        return r switch
        {
            "staff" => Staff,

            "unit_head" => UnitHead,
            "branch_mgr" => UnitHead,
            "branch_manager" => UnitHead,
            "ops_incharge" => UnitHead,
            "operations_incharge" => UnitHead,

            "dept_head" => DeptHead,
            "department_head" => DeptHead,
            "regional_mgr" => DeptHead,
            "regional_manager" => DeptHead,

            "executive" => Executive,
            "admin" => Executive,
            "exec" => Executive,
            "higher_layer" => Executive,

            _ => Staff
        };
    }

    public static int Level(string? role)
    {
        var normalized = Normalize(role);
        return Array.IndexOf(Hierarchy, normalized);
    }

    public static bool HasMinRole(string? userRole, string minRole)
    {
        return Level(userRole) >= Level(minRole);
    }
}