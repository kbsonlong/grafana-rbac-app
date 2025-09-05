export interface Permission {
  id: string;
  action: string;
  resource: string;
  scope: string;
  description?: string;
  createdAt: string;
}

export interface CreatePermissionRequest {
  action: string;
  resource: string;
  scope?: string;
  description?: string;
}

export interface PermissionCheckRequest {
  userId: string;
  action: string;
  resource: string;
  scope?: string;
}

export interface PermissionCheckResponse {
  allowed: boolean;
  reason?: string;
}

export interface PermissionListResponse {
  permissions: Permission[];
  total: number;
  page: number;
  limit: number;
}

export interface PermissionMatrix {
  userId: string;
  userName: string;
  permissions: {
    [key: string]: boolean; // permission key -> allowed
  };
}

export interface PermissionMatrixResponse {
  matrix: PermissionMatrix[];
  permissions: Permission[];
}

export interface AuditLog {
  id: string;
  userId: string;
  userName?: string;
  action: string;
  resource?: string;
  details?: Record<string, any>;
  createdAt: string;
  ipAddress?: string;
}

export interface AuditLogListResponse {
  logs: AuditLog[];
  total: number;
  page: number;
  limit: number;
}

export interface AuditLogFilter {
  userId?: string;
  action?: string;
  resource?: string;
  startDate?: string;
  endDate?: string;
}