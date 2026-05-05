

export const ROLES = {
  STAFF:      "staff",        
  UNIT_HEAD:  "unit_head",   
  DEPT_HEAD:  "dept_head",   
  EXECUTIVE:  "executive",  
};

export const ROLE_LABELS = {
  [ROLES.STAFF]:     "Staff / Branch Staff",
  [ROLES.UNIT_HEAD]: "Unit Head / Branch Mgr",
  [ROLES.DEPT_HEAD]: "Dept Head / Regional Mgr",
  [ROLES.EXECUTIVE]: "Executive / Higher Layer",
};

export const ROLE_COLORS = {
  [ROLES.STAFF]:     { bg: "rgba(100,116,139,.1)",  text: "#475569", border: "rgba(100,116,139,.2)"  },
  [ROLES.UNIT_HEAD]: { bg: "rgba(11,92,171,.1)",    text: "#0B5CAB", border: "rgba(11,92,171,.2)"    },
  [ROLES.DEPT_HEAD]: { bg: "rgba(124,58,237,.1)",   text: "#7C3AED", border: "rgba(124,58,237,.2)"   },
  [ROLES.EXECUTIVE]: { bg: "rgba(200,32,46,.1)",    text: "#C8202E", border: "rgba(200,32,46,.2)"    },
};

/** Normalise any raw role value from the API into one of the ROLES keys */
export const normaliseRole = (raw) => {
  if (!raw) return ROLES.STAFF;
  const r = String(raw?.name || raw).trim().toLowerCase().replace(/[\s-]/g, "_");

  if (r === "executive" || r === "exec" || r === "higher_layer" || r === "admin") return ROLES.EXECUTIVE;
  if (r === "dept_head" || r === "department_head" || r === "regional_mgr" || r === "regional_manager") return ROLES.DEPT_HEAD;
  if (r === "unit_head" || r === "branch_mgr" || r === "branch_manager" || r === "ops_incharge" || r === "operations_incharge" || r === "sub_admin" || r === "departmentuser" || r === "department_user") return ROLES.UNIT_HEAD;
  return ROLES.STAFF;
};

/** Ordered hierarchy: higher index = higher privilege */
const HIERARCHY = [ROLES.STAFF, ROLES.UNIT_HEAD, ROLES.DEPT_HEAD, ROLES.EXECUTIVE];

export const roleLevel = (role) => HIERARCHY.indexOf(normaliseRole(role));

export const hasMinRole = (userRole, minRole) =>
  roleLevel(userRole) >= HIERARCHY.indexOf(minRole);

/* ─── Granular permission checks ─────────────────────────────────── */

/** View documents in own scope (department) */
export const canViewOwnDocs = () => true; // all roles

/** View ALL documents across the organisation */
export const canViewAllDocs = (role) => hasMinRole(role, ROLES.EXECUTIVE);

/** Upload new documents */
export const canUploadDocs = () => true; // all roles

/** Edit documents they own */
export const canEditOwnDocs = () => true; // all roles

/** Share documents */
export const canShareDocs = () => true; // all roles

/** Manage users within own scope */
export const canManageUsers = (role) => hasMinRole(role, ROLES.UNIT_HEAD);

/** Full department / branch control (create, edit, delete departments) */
export const canControlDepartment = (role) => hasMinRole(role, ROLES.DEPT_HEAD);

/** Access admin panel & system settings */
export const canAccessAdmin = (role) => hasMinRole(role, ROLES.EXECUTIVE);