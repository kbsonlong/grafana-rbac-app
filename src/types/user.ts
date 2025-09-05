export interface User {
  id: string;
  grafanaUserId: string;
  email: string;
  name: string;
  roles: UserRole[];
  directPermissions: UserPermission[];
  createdAt: string;
  updatedAt: string;
}

export interface UserRole {
  id: string;
  userId: string;
  roleId: string;
  roleName: string;
  assignedAt: string;
  expiresAt?: string;
  assignedBy: string;
}

export interface UserPermission {
  id: string;
  userId: string;
  permissionId: string;
  permission: {
    action: string;
    resource: string;
    scope: string;
  };
  grantedAt: string;
  expiresAt?: string;
  grantedBy: string;
}

export interface AssignRoleRequest {
  userId: string;
  roleIds: string[];
  expiresAt?: string;
}

export interface GrantPermissionRequest {
  userId: string;
  permissionIds: string[];
  expiresAt?: string;
}

export interface UserListResponse {
  users: User[];
  total: number;
  page: number;
  limit: number;
}

export interface UserPermissionsResponse {
  userId: string;
  permissions: string[];
  roles: string[];
}