import { ROLE_DEFINITIONS, SECTIONS } from './config';
import type {
  AccountRole,
  Permission,
  RoleDefinition,
  SectionDefinition,
} from './types';

export function getRoleDefinition(role: AccountRole): RoleDefinition {
  return ROLE_DEFINITIONS[role];
}

export function hasPermission(
  role: AccountRole,
  permission: Permission,
): boolean {
  return ROLE_DEFINITIONS[role].permissions.includes(permission);
}

export function hasAnyPermission(
  role: AccountRole,
  permissions: readonly Permission[],
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

export function getSectionsForRole(role: AccountRole): SectionDefinition[] {
  return SECTIONS.filter((section) => hasPermission(role, section.permission));
}
