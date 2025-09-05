# Grafana RBAC 插件技术架构文档

## 1. 产品概述

本插件旨在为 Grafana OSS 版本提供企业级的自定义权限管理功能，弥补 OSS 版本在 RBAC 方面的不足。插件将以 Grafana 原生插件形式实现，提供完整的权限管理界面和权限验证中间件，与 Grafana 核心系统无缝集成。

- **目标用户**：需要细粒度权限控制的企业和组织
- **解决问题**：OSS 版本缺乏自定义角色和细粒度权限控制
- **核心价值**：在不升级到 Enterprise 版本的情况下获得高级权限管理功能

## 2. 核心功能

### 2.1 用户角色

| 角色 | 注册方式 | 核心权限 |
|------|----------|----------|
| 系统管理员 | Grafana Admin 权限 | 完整的插件配置和权限管理 |
| 权限管理员 | 系统管理员分配 | 角色和权限的创建、分配和管理 |
| 普通用户 | 继承现有 Grafana 用户 | 根据分配的自定义角色获得权限 |

### 2.2 功能模块

本插件包含以下核心页面：

1. **权限管理主页**：权限概览、快速操作入口、权限统计仪表板
2. **角色管理页面**：自定义角色创建、编辑、删除、权限分配
3. **用户权限页面**：用户角色分配、权限查看、批量操作
4. **权限矩阵页面**：权限可视化展示、权限冲突检测
5. **审计日志页面**：权限操作记录、安全审计

### 2.3 页面详情

| 页面名称 | 模块名称 | 功能描述 |
|----------|----------|----------|
| 权限管理主页 | 概览仪表板 | 显示权限统计、最近操作、系统状态 |
| 权限管理主页 | 快速操作 | 提供常用权限操作的快捷入口 |
| 角色管理页面 | 角色列表 | 展示所有自定义角色，支持搜索、筛选、排序 |
| 角色管理页面 | 角色编辑器 | 创建和编辑角色，配置权限集合 |
| 角色管理页面 | 权限选择器 | 可视化权限选择界面，支持权限继承 |
| 用户权限页面 | 用户列表 | 显示所有用户及其当前权限状态 |
| 用户权限页面 | 权限分配 | 为用户分配角色和直接权限 |
| 用户权限页面 | 批量操作 | 支持批量用户权限分配和撤销 |
| 权限矩阵页面 | 权限矩阵 | 以表格形式展示用户-权限关系 |
| 权限矩阵页面 | 冲突检测 | 检测和解决权限冲突 |
| 审计日志页面 | 日志查看器 | 查看权限操作历史记录 |
| 审计日志页面 | 日志筛选 | 按时间、用户、操作类型筛选日志 |

## 3. 核心流程

### 3.1 权限管理员流程

1. **角色创建** → 定义角色名称和描述 → 选择权限集合 → 设置权限作用域 → 保存角色
2. **用户权限分配** → 选择用户 → 分配角色 → 设置生效时间 → 确认分配
3. **权限审计** → 查看权限矩阵 → 检测权限冲突 → 查看操作日志 → 生成审计报告

### 3.2 普通用户流程

1. **权限查看** → 登录系统 → 查看个人权限 → 了解可执行操作
2. **权限申请** → 发起权限申请 → 等待审批 → 获得权限通知

```mermaid
graph TD
    A[权限管理主页] --> B[角色管理页面]
    A --> C[用户权限页面]
    A --> D[权限矩阵页面]
    A --> E[审计日志页面]
    B --> F[角色编辑器]
    C --> G[权限分配界面]
    D --> H[冲突检测工具]
    E --> I[日志详情页面]
```

## 4. 用户界面设计

### 4.1 设计风格

- **主色调**：继承 Grafana 主题色彩（#FF6600 橙色，#1F1F1F 深色）
- **辅助色**：#52C41A 成功绿，#FF4D4F 错误红，#1890FF 信息蓝
- **按钮风格**：圆角按钮，与 Grafana 原生组件保持一致
- **字体**：Inter 字体，14px 主要文本，12px 辅助文本
- **布局风格**：卡片式布局，左侧导航，响应式设计
- **图标风格**：使用 Grafana 内置图标库和 Lucide React 图标

### 4.2 页面设计概览

| 页面名称 | 模块名称 | UI 元素 |
|----------|----------|----------|
| 权限管理主页 | 概览仪表板 | 统计卡片、图表组件、快速操作按钮 |
| 角色管理页面 | 角色列表 | 数据表格、搜索框、筛选器、操作按钮 |
| 角色管理页面 | 权限选择器 | 树形选择器、权限分组、继承关系图 |
| 用户权限页面 | 用户列表 | 用户头像、权限标签、状态指示器 |
| 权限矩阵页面 | 权限矩阵 | 交互式表格、颜色编码、工具提示 |
| 审计日志页面 | 日志查看器 | 时间轴、操作类型图标、详情抽屉 |

### 4.3 响应式设计

- **桌面优先**：主要针对桌面端管理界面设计
- **平板适配**：支持 768px 以上屏幕，调整布局密度
- **移动端**：基础查看功能，简化操作界面

## 5. 技术架构

### 5.1 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[Grafana 前端]
    B --> C[RBAC 插件前端]
    C --> D[Grafana Plugin SDK]
    D --> E[Grafana 后端 API]
    E --> F[RBAC 插件后端]
    F --> G[权限验证中间件]
    F --> H[Supabase 数据库]
    F --> I[Redis 缓存]
    
    subgraph "前端层"
        B
        C
    end
    
    subgraph "插件层"
        D
        F
        G
    end
    
    subgraph "数据层"
        H
        I
    end
    
    subgraph "Grafana 核心"
        E
    end
```

### 5.2 技术栈描述

- **前端**：React@18 + TypeScript + @grafana/ui + @grafana/data + Emotion CSS
- **后端**：Go + Grafana Plugin SDK + Gin Framework
- **数据库**：Supabase (PostgreSQL)
- **缓存**：Redis (Docker)
- **构建工具**：Webpack + @grafana/toolkit

### 5.3 路由定义

| 路由 | 用途 |
|------|------|
| /plugins/rbac-manager | 插件主页，权限管理概览 |
| /plugins/rbac-manager/roles | 角色管理页面 |
| /plugins/rbac-manager/users | 用户权限管理页面 |
| /plugins/rbac-manager/matrix | 权限矩阵展示页面 |
| /plugins/rbac-manager/audit | 审计日志查看页面 |
| /plugins/rbac-manager/settings | 插件配置页面 |

## 6. API 定义

### 6.1 核心 API

#### 角色管理相关

```
GET /api/plugins/rbac-manager/roles
```

**请求参数：**
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| page | number | false | 页码，默认 1 |
| limit | number | false | 每页数量，默认 20 |
| search | string | false | 搜索关键词 |

**响应：**
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| roles | Role[] | 角色列表 |
| total | number | 总数量 |
| page | number | 当前页码 |

**示例：**
```json
{
  "roles": [
    {
      "id": "role_001",
      "name": "Dashboard Manager",
      "description": "管理仪表板的角色",
      "permissions": ["dashboards:read", "dashboards:write"],
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "total": 1,
  "page": 1
}
```

#### 权限分配相关

```
POST /api/plugins/rbac-manager/users/{userId}/roles
```

**请求参数：**
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| userId | string | true | 用户 ID |
| roleIds | string[] | true | 角色 ID 列表 |
| expiresAt | string | false | 过期时间 |

**响应：**
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| success | boolean | 操作是否成功 |
| message | string | 操作结果消息 |

#### 权限验证相关

```
POST /api/plugins/rbac-manager/verify
```

**请求参数：**
| 参数名 | 参数类型 | 是否必需 | 描述 |
|--------|----------|----------|------|
| userId | string | true | 用户 ID |
| action | string | true | 权限操作 |
| resource | string | true | 资源标识 |

**响应：**
| 参数名 | 参数类型 | 描述 |
|--------|----------|------|
| allowed | boolean | 是否允许访问 |
| reason | string | 拒绝原因（如果适用） |

## 7. 插件架构设计

### 7.1 插件结构

```
rbac-manager-plugin/
├── src/
│   ├── components/          # React 组件
│   │   ├── RoleManager/     # 角色管理组件
│   │   ├── UserPermissions/ # 用户权限组件
│   │   ├── PermissionMatrix/# 权限矩阵组件
│   │   └── AuditLog/        # 审计日志组件
│   ├── pages/               # 页面组件
│   │   ├── RolesPage.tsx
│   │   ├── UsersPage.tsx
│   │   ├── MatrixPage.tsx
│   │   └── AuditPage.tsx
│   ├── services/            # API 服务
│   │   ├── roleService.ts
│   │   ├── userService.ts
│   │   └── permissionService.ts
│   ├── types/               # TypeScript 类型定义
│   │   ├── role.ts
│   │   ├── user.ts
│   │   └── permission.ts
│   ├── utils/               # 工具函数
│   │   ├── permissions.ts
│   │   └── validation.ts
│   └── module.ts            # 插件入口
├── pkg/                     # Go 后端代码
│   ├── plugin/              # 插件主逻辑
│   │   ├── app.go
│   │   ├── routes.go
│   │   └── middleware.go
│   ├── models/              # 数据模型
│   │   ├── role.go
│   │   ├── user.go
│   │   └── permission.go
│   ├── services/            # 业务逻辑
│   │   ├── role_service.go
│   │   ├── user_service.go
│   │   └── permission_service.go
│   └── storage/             # 数据存储
│       ├── database.go
│       └── cache.go
├── plugin.json              # 插件配置
├── docker-compose.yml       # 开发环境
└── README.md
```

### 7.2 插件配置 (plugin.json)

```json
{
  "type": "app",
  "name": "RBAC Manager",
  "id": "rbac-manager",
  "info": {
    "description": "Advanced Role-Based Access Control for Grafana OSS",
    "author": {
      "name": "RBAC Team"
    },
    "version": "1.0.0",
    "updated": "2024-01-01"
  },
  "includes": [
    {
      "type": "page",
      "name": "RBAC Manager",
      "path": "/plugins/rbac-manager",
      "role": "Admin",
      "addToNav": true
    }
  ],
  "dependencies": {
    "grafanaVersion": ">=8.0.0",
    "plugins": []
  },
  "backend": true,
  "executable": "gpx_rbac-manager",
  "routes": [
    {
      "path": "api/*",
      "method": "*",
      "reqRole": "Admin"
    }
  ]
}
```

## 8. 数据模型

### 8.1 数据模型定义

```mermaid
erDiagram
    ROLES ||--o{ USER_ROLES : has
    USERS ||--o{ USER_ROLES : belongs_to
    ROLES ||--o{ ROLE_PERMISSIONS : contains
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted_by
    USERS ||--o{ USER_PERMISSIONS : has_direct
    PERMISSIONS ||--o{ USER_PERMISSIONS : granted_to
    USERS ||--o{ AUDIT_LOGS : performs
    
    ROLES {
        string id PK
        string name
        string description
        string created_by
        timestamp created_at
        timestamp updated_at
        boolean is_active
    }
    
    USERS {
        string id PK
        string grafana_user_id
        string email
        string name
        timestamp created_at
        timestamp updated_at
    }
    
    PERMISSIONS {
        string id PK
        string action
        string resource
        string scope
        string description
        timestamp created_at
    }
    
    USER_ROLES {
        string id PK
        string user_id FK
        string role_id FK
        timestamp assigned_at
        timestamp expires_at
        string assigned_by
    }
    
    ROLE_PERMISSIONS {
        string id PK
        string role_id FK
        string permission_id FK
        timestamp created_at
    }
    
    USER_PERMISSIONS {
        string id PK
        string user_id FK
        string permission_id FK
        timestamp granted_at
        timestamp expires_at
        string granted_by
    }
    
    AUDIT_LOGS {
        string id PK
        string user_id FK
        string action
        string resource
        string details
        timestamp created_at
        string ip_address
    }
```

### 8.2 数据定义语言 (DDL)

#### 角色表 (roles)
```sql
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

CREATE INDEX idx_roles_name ON roles(name);
CREATE INDEX idx_roles_created_at ON roles(created_at DESC);
```

#### 权限表 (permissions)
```sql
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    scope VARCHAR(200) DEFAULT '*',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(action, resource, scope)
);

CREATE INDEX idx_permissions_action ON permissions(action);
CREATE INDEX idx_permissions_resource ON permissions(resource);
```

#### 用户角色关联表 (user_roles)
```sql
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    assigned_by VARCHAR(100) NOT NULL,
    UNIQUE(user_id, role_id)
);

CREATE INDEX idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX idx_user_roles_role_id ON user_roles(role_id);
CREATE INDEX idx_user_roles_expires_at ON user_roles(expires_at);
```

#### 审计日志表 (audit_logs)
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(200),
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET
);

CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
```

#### 初始数据
```sql
-- 插入基础权限
INSERT INTO permissions (action, resource, scope, description) VALUES
('dashboards', 'read', '*', '查看所有仪表板'),
('dashboards', 'write', '*', '编辑所有仪表板'),
('dashboards', 'delete', '*', '删除所有仪表板'),
('datasources', 'read', '*', '查看所有数据源'),
('datasources', 'write', '*', '编辑所有数据源'),
('users', 'read', '*', '查看用户信息'),
('users', 'write', '*', '管理用户'),
('teams', 'read', '*', '查看团队信息'),
('teams', 'write', '*', '管理团队'),
('folders', 'read', '*', '查看文件夹'),
('folders', 'write', '*', '管理文件夹');

-- 插入默认角色
INSERT INTO roles (name, description, created_by) VALUES
('Dashboard Viewer', '仪表板查看者，只能查看仪表板', 'system'),
('Dashboard Editor', '仪表板编辑者，可以创建和编辑仪表板', 'system'),
('Data Source Manager', '数据源管理者，可以管理数据源', 'system'),
('User Manager', '用户管理者，可以管理用户和团队', 'system');
```

## 9. 与 Grafana 核心系统集成

### 9.1 权限验证中间件集成

#### Go 中间件实现
```go
package middleware

import (
    "context"
    "net/http"
    "github.com/grafana/grafana-plugin-sdk-go/backend"
)

type PermissionMiddleware struct {
    permissionService *PermissionService
    cache            *Cache
}

func (m *PermissionMiddleware) CheckPermission(action, resource string) func(http.Handler) http.Handler {
    return func(next http.Handler) http.Handler {
        return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
            // 从请求中获取用户信息
            user := getUserFromContext(r.Context())
            if user == nil {
                http.Error(w, "Unauthorized", http.StatusUnauthorized)
                return
            }
            
            // 检查权限
            allowed, err := m.permissionService.CheckPermission(user.ID, action, resource)
            if err != nil {
                http.Error(w, "Permission check failed", http.StatusInternalServerError)
                return
            }
            
            if !allowed {
                http.Error(w, "Forbidden", http.StatusForbidden)
                return
            }
            
            next.ServeHTTP(w, r)
        })
    }
}
```

### 9.2 Grafana 用户系统集成

#### 用户同步机制
```go
type UserSyncService struct {
    grafanaAPI *GrafanaAPIClient
    storage    *Storage
}

func (s *UserSyncService) SyncUsers() error {
    // 从 Grafana API 获取用户列表
    grafanaUsers, err := s.grafanaAPI.GetUsers()
    if err != nil {
        return err
    }
    
    // 同步到插件数据库
    for _, user := range grafanaUsers {
        err := s.storage.UpsertUser(&User{
            GrafanaUserID: user.ID,
            Email:        user.Email,
            Name:         user.Name,
        })
        if err != nil {
            return err
        }
    }
    
    return nil
}
```

### 9.3 权限缓存策略

#### Redis 缓存实现
```go
type PermissionCache struct {
    redis  *redis.Client
    ttl    time.Duration
}

func (c *PermissionCache) GetUserPermissions(userID string) ([]Permission, error) {
    key := fmt.Sprintf("user_permissions:%s", userID)
    
    // 尝试从缓存获取
    cached, err := c.redis.Get(key).Result()
    if err == nil {
        var permissions []Permission
        json.Unmarshal([]byte(cached), &permissions)
        return permissions, nil
    }
    
    return nil, redis.Nil
}

func (c *PermissionCache) SetUserPermissions(userID string, permissions []Permission) error {
    key := fmt.Sprintf("user_permissions:%s", userID)
    data, _ := json.Marshal(permissions)
    return c.redis.Set(key, data, c.ttl).Err()
}
```

## 10. 开发步骤

### 10.1 环境准备

1. **开发环境搭建**
   ```bash
   # 安装 Grafana Plugin SDK
   go install github.com/grafana/grafana-plugin-sdk-go/cmd/plugincheck2@latest
   
   # 安装前端依赖
   npm install -g @grafana/toolkit
   
   # 启动开发环境
   docker-compose up -d
   ```

2. **数据库初始化**
   ```bash
   # 启动 Supabase
   docker run -d --name supabase-db \
     -e POSTGRES_PASSWORD=password \
     -e POSTGRES_DB=rbac_plugin \
     -p 5432:5432 \
     supabase/postgres
   
   # 启动 Redis
   docker run -d --name redis \
     -p 6379:6379 \
     redis:alpine
   ```

### 10.2 开发阶段

#### 第一阶段：基础架构 (1-2 周)
- 创建插件基础结构
- 实现数据模型和数据库连接
- 开发基础 API 接口
- 实现权限验证中间件

#### 第二阶段：核心功能 (2-3 周)
- 开发角色管理功能
- 实现用户权限分配
- 创建权限验证逻辑
- 集成 Grafana 用户系统

#### 第三阶段：用户界面 (2-3 周)
- 开发 React 前端组件
- 实现权限管理界面
- 创建权限矩阵展示
- 开发审计日志功能

#### 第四阶段：集成测试 (1-2 周)
- 插件集成测试
- 性能优化
- 安全测试
- 文档完善

### 10.3 部署配置

#### 插件安装
```bash
# 构建插件
npm run build
go build -o dist/gpx_rbac-manager ./pkg

# 安装到 Grafana
cp -r dist/ /var/lib/grafana/plugins/rbac-manager/
sudo systemctl restart grafana-server
```

#### 配置文件
```ini
# grafana.ini
[plugins]
allow_loading_unsigned_plugins = rbac-manager

[rbac-manager]
database_url = postgresql://user:pass@localhost:5432/rbac_plugin
redis_url = redis://localhost:6379
cache_ttl = 300
enable_audit_log = true
```

## 11. 安全考虑

### 11.1 权限验证
- 所有 API 请求必须经过权限验证
- 实现最小权限原则
- 支持权限过期机制
- 防止权限提升攻击

### 11.2 数据安全
- 敏感数据加密存储
- API 请求签名验证
- SQL 注入防护
- XSS 攻击防护

### 11.3 审计日志
- 记录所有权限操作
- 支持日志导出和分析
- 异常行为检测
- 合规性报告生成

## 12. 性能优化

### 12.1 缓存策略
- 用户权限缓存 (TTL: 5分钟)
- 角色权限缓存 (TTL: 30分钟)
- 权限检查结果缓存 (TTL: 1分钟)

### 12.2 数据库优化
- 合理的索引设计
- 查询优化
- 连接池配置
- 读写分离支持

### 12.3 前端优化
- 组件懒加载
- 虚拟滚动
- 数据分页
- 防抖和节流

## 13. 监控和维护

### 13.1 监控指标
- 权限检查响应时间
- 缓存命中率
- API 调用频率
- 错误率统计

### 13.2 日志管理
- 结构化日志输出
- 日志级别配置
- 日志轮转策略
- 集中日志收集

### 13.3 备份策略
- 数据库定期备份
- 配置文件备份
- 灾难恢复计划

## 14. 总结

本插件架构设计提供了完整的 RBAC 解决方案，能够在 Grafana OSS 版本中实现企业级的权限管理功能。通过模块化设计、缓存优化和安全防护，确保系统的可扩展性、性能和安全性。

插件采用现代化的技术栈，与 Grafana 生态系统深度集成，为用户提供无缝的权限管理体验。通过分阶段的开发计划，可以逐步实现所有功能，并在生产环境中稳定运行。