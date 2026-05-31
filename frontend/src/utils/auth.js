export const normalizeRole = (role) => String(role || '').trim().toUpperCase();

export const hasRole = (user, role) => normalizeRole(user?.role) === normalizeRole(role);

export const hasAnyRole = (user, allowedRoles = []) => {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) {
    return true;
  }

  const userRole = normalizeRole(user?.role);
  return allowedRoles.some((role) => normalizeRole(role) === userRole);
};
