// This service was created to centralize permission logic.

type Permission = 'LEAVE_MANAGE' | 'LOGIC_ENGINE_WRITE' | 'FIELD_PULSE_OVERRIDE';

export const checkPermission = (session: any | null, permission: Permission): boolean => {
  if (!session) return false;

  // Check for super admin status (from ClientSession or full Session)
  if (session.isSuperAdmin || session.internalRole === 'system_architect' || session.designation === 'owner') {
    return true;
  }

  // Handle specific permissions for other roles if they exist on the session object
  switch (permission) {
    case 'LEAVE_MANAGE':
      // Assume accountants or staff leads can manage leave.
      return session.designation === 'accountant' || session.designation === 'staff_lead';
    case 'LOGIC_ENGINE_WRITE':
      // This is a high-privilege action reserved for super admins.
      return false;
    case 'FIELD_PULSE_OVERRIDE':
      // Owners, Accountants, and Staff Leads (Team Leaders) can override
      return session.designation === 'owner' || session.designation === 'accountant' || session.designation === 'staff_lead';
    default:
      return false;
  }
};