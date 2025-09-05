import { getBackendSrv } from '@grafana/runtime';
import {
  Role,
  CreateRoleRequest,
  UpdateRoleRequest,
  RoleListResponse,
} from '../types/role';
import {
  User,
  AssignRoleRequest,
  GrantPermissionRequest,
  UserListResponse,
  UserPermissionsResponse,
} from '../types/user';
import {
  Permission,
  CreatePermissionRequest,
  PermissionCheckRequest,
  PermissionCheckResponse,
  PermissionListResponse,
  PermissionMatrixResponse,
  AuditLogListResponse,
  AuditLogFilter,
} from '../types/permission';
import { ApiResponse, PaginationParams } from '../types/config';

const API_BASE = '/api/plugins/rbac-manager-plugin';

export class RBACApiService {
  private static instance: RBACApiService;

  public static getInstance(): RBACApiService {
    if (!RBACApiService.instance) {
      RBACApiService.instance = new RBACApiService();
    }
    return RBACApiService.instance;
  }

  // Role Management
  async getRoles(params?: PaginationParams): Promise<RoleListResponse> {
    const response = await getBackendSrv().get(`${API_BASE}/roles`, params);
    return response;
  }

  async getRole(id: string): Promise<Role> {
    const response = await getBackendSrv().get(`${API_BASE}/roles/${id}`);
    return response;
  }

  async createRole(role: CreateRoleRequest): Promise<Role> {
    const response = await getBackendSrv().post(`${API_BASE}/roles`, role);
    return response;
  }

  async updateRole(id: string, role: UpdateRoleRequest): Promise<Role> {
    const response = await getBackendSrv().put(`${API_BASE}/roles/${id}`, role);
    return response;
  }

  async deleteRole(id: string): Promise<ApiResponse<null>> {
    const response = await getBackendSrv().delete(`${API_BASE}/roles/${id}`);
    return response;
  }

  // User Management
  async getUsers(params?: PaginationParams): Promise<UserListResponse> {
    const response = await getBackendSrv().get(`${API_BASE}/users`, params);
    return response;
  }

  async getUser(id: string): Promise<User> {
    const response = await getBackendSrv().get(`${API_BASE}/users/${id}`);
    return response;
  }

  async assignRole(request: AssignRoleRequest): Promise<ApiResponse<null>> {
    const response = await getBackendSrv().post(`${API_BASE}/users/assign-role`, request);
    return response;
  }

  async revokeRole(userId: string, roleId: string): Promise<ApiResponse<null>> {
    const response = await getBackendSrv().delete(`${API_BASE}/users/${userId}/roles/${roleId}`);
    return response;
  }

  async grantPermission(request: GrantPermissionRequest): Promise<ApiResponse<null>> {
    const response = await getBackendSrv().post(`${API_BASE}/users/grant-permission`, request);
    return response;
  }

  async revokePermission(userId: string, permissionId: string): Promise<ApiResponse<null>> {
    const response = await getBackendSrv().delete(`${API_BASE}/users/${userId}/permissions/${permissionId}`);
    return response;
  }

  async getUserPermissions(userId: string): Promise<UserPermissionsResponse> {
    const response = await getBackendSrv().get(`${API_BASE}/users/${userId}/permissions`);
    return response;
  }

  // Permission Management
  async getPermissions(params?: PaginationParams): Promise<PermissionListResponse> {
    const response = await getBackendSrv().get(`${API_BASE}/permissions`, params);
    return response;
  }

  async getPermission(id: string): Promise<Permission> {
    const response = await getBackendSrv().get(`${API_BASE}/permissions/${id}`);
    return response;
  }

  async createPermission(permission: CreatePermissionRequest): Promise<Permission> {
    const response = await getBackendSrv().post(`${API_BASE}/permissions`, permission);
    return response;
  }

  async deletePermission(id: string): Promise<ApiResponse<null>> {
    const response = await getBackendSrv().delete(`${API_BASE}/permissions/${id}`);
    return response;
  }

  async checkPermission(request: PermissionCheckRequest): Promise<PermissionCheckResponse> {
    const response = await getBackendSrv().post(`${API_BASE}/permissions/check`, request);
    return response;
  }

  // Permission Matrix
  async getPermissionMatrix(): Promise<PermissionMatrixResponse> {
    const response = await getBackendSrv().get(`${API_BASE}/matrix`);
    return response;
  }

  // Audit Logs
  async getAuditLogs(filter?: AuditLogFilter): Promise<AuditLogListResponse> {
    const response = await getBackendSrv().get(`${API_BASE}/audit`, filter);
    return response;
  }

  // Health Check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    const response = await getBackendSrv().get(`${API_BASE}/health`);
    return response;
  }
}

// Export singleton instance
export const apiService = RBACApiService.getInstance();