import { useCallback } from 'react';
import { checkPermission } from '../services/permissionService';

export const usePermissions = (session: any | null) => {
  const can = useCallback(
    (capability: string): boolean => {
      // The session object is passed as `any` from various components due to type inconsistencies.
      // The `checkPermission` service is designed to handle this.
      return checkPermission(session, capability as any);
    },
    [session]
  );

  return { can };
};
