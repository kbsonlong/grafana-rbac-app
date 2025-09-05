export interface AppConfig {
  // Plugin configuration
  apiUrl?: string;
  enableAuditLog?: boolean;
  cacheTimeout?: number;
  
  // Database configuration
  databaseUrl?: string;
  redisUrl?: string;
  
  // Feature flags
  enablePermissionMatrix?: boolean;
  enableBulkOperations?: boolean;
  enableRoleInheritance?: boolean;
}

export interface PluginSettings {
  jsonData: AppConfig;
  secureJsonData?: {
    databasePassword?: string;
    redisPassword?: string;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface FilterParams {
  [key: string]: any;
}