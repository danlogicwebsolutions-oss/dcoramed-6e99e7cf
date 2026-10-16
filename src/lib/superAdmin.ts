
export const isSuperAdmin = (role: string) => role === 'hospital_admin' || role === 'hospital_admin' || role === 'super_admin';
export const canAccessPortal = (userRole: string, portal: string) => {
  if (isSuperAdmin(userRole)) return true;
  return true;
};
