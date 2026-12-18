export const ROLES = {
  ADMIN: "Administrator",
  MANAGER: "Manager",
  SALES: "Sales Executive",
  SUPPORT: "Customer Support Executive",
};

export const ROLE_COLORS = {
  [ROLES.ADMIN]: "danger",
  [ROLES.MANAGER]: "primary",
  [ROLES.SALES]: "success",
  [ROLES.SUPPORT]: "warning",
};

export const PERMISSIONS = {
  [ROLES.ADMIN]: [
    "dashboard",
    "leads",
    "customers",
    "campaigns",
    "pipeline",
    "tasks",
    "tasks:create", // Admin can create tasks
    "communications",
    "analytics-hub",
    "users",
    "settings",
  ],
  [ROLES.MANAGER]: [
    "dashboard",
    "leads",
    "customers",
    "campaigns",
    "pipeline",
    "tasks",
    // Manager CANNOT create tasks (only Admin can)
    "communications",
    "analytics-hub",
    "users",
    "settings",
  ],
  [ROLES.SALES]: [
    "dashboard",
    "leads",
    "customers",
    "campaigns",
    "pipeline",
    "tasks",
    // Sales CANNOT create tasks (only Admin can)
    "communications",
    "analytics-hub",
    "settings",
  ],
  [ROLES.SUPPORT]: [
    "dashboard",
    "customers",
    // RBAC-01: Removed "campaigns" - Customer Support doesn't have backend access
    "tasks",
    // Support CANNOT create tasks (only Admin can)
    "communications",
    "settings",
  ],
};

export function canAccess(role, moduleId) {
  return PERMISSIONS[role]?.includes(moduleId) ?? false;
}
