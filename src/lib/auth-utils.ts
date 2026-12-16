export type AppRole = "customer" | "manager" | "admin";

export function isAppRole(value: unknown): value is AppRole {
  return value === "customer" || value === "manager" || value === "admin";
}

export function getDashboardPathForRole(role: unknown): string {
  if (role === "admin") return "/admin/dashboard";
  if (role === "manager") return "/manager/dashboard";
  return "/customer/dashboard";
}

export function getRoleLabel(role: unknown): string {
  if (role === "admin") return "Admin";
  if (role === "manager") return "Store Manager";
  return "Customer";
}

export function normalizeRole(value: unknown): AppRole {
  if (isAppRole(value)) return value;
  return "customer";
}
