import type { ReactNode } from 'react';

import { useSession } from '../auth/SessionProvider';
import { hasPermission } from './permissions';
import type { AccountRole, Permission } from './types';

export type RoleGateProps = {
  children: ReactNode;
  fallback?: ReactNode;
  roles?: readonly AccountRole[];
  permission?: Permission;
};

/**
 * Use this around role-specific screens or actions.
 * The route registry already hides disallowed sections, but a gate keeps
 * deep links and reused components safe as well.
 */
export function RoleGate({
  children,
  fallback = null,
  roles,
  permission,
}: RoleGateProps) {
  const { role } = useSession();

  if (!role) return <>{fallback}</>;
  if (roles && !roles.includes(role)) return <>{fallback}</>;
  if (permission && !hasPermission(role, permission)) return <>{fallback}</>;

  return <>{children}</>;
}
