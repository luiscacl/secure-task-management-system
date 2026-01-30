import { Role } from '@lcc/data';

export enum Permission {
  TaskCreate='task:create',
  TaskRead='task:read',
  TaskUpdate='task:update',
  TaskDelete='task:delete',
  AuditRead='audit:read',
}

const rolePermissions: Record<Role, Permission[]> = {
  [Role.Viewer]: [Permission.TaskRead],
  [Role.Admin]: [Permission.TaskRead, Permission.TaskCreate, Permission.TaskDelete, Permission.AuditRead],
  [Role.Owner]: [Permission.TaskRead, Permission.TaskCreate, Permission.TaskUpdate, Permission.TaskDelete, Permission.AuditRead],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return (rolePermissions[role] ?? []).includes(permission);
}
