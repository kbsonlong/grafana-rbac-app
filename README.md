# Grafana RBAC Manager Plugin

一个用于 Grafana 的自定义权限管理插件，提供细粒度的基于角色的访问控制 (RBAC) 功能。

## 功能特性

- 🔐 **自定义角色管理** - 创建和管理自定义角色
- 👥 **用户权限分配** - 灵活的用户权限分配和管理
- 📊 **权限矩阵视图** - 可视化权限关系和冲突检测
- 📝 **审计日志** - 完整的权限变更历史记录
- ⚡ **高性能缓存** - Redis 缓存提升权限检查性能
- 🔍 **实时权限验证** - 中间件级别的权限验证

## 技术栈

### 前端
- React 18 + TypeScript
- Grafana UI 组件库
- Emotion CSS-in-JS
- React Router DOM
- Axios HTTP 客户端

### 后端
- Go 1.21
- Gin Web 框架
- PostgreSQL 数据库
- Redis 缓存
- Grafana Plugin SDK

## 快速开始

### 环境要求

- Node.js 18+
- Go 1.21+
- Docker & Docker Compose
- Grafana 9.0+

### 安装步骤

1. **克隆项目**
   ```bash
   git clone <repository-url>
   cd rbac-manager-plugin
   ```

2. **启动开发环境**
   ```bash
   # 启动数据库和缓存服务
   make docker-up
   
   # 安装依赖
   make setup
   
   # 初始化数据库
   make db-init
   ```

3. **开发模式**
   ```bash
   # 启动前端开发服务器
   make dev
   
   # 或者使用 watch 模式
   make watch
   ```

4. **构建插件**
   ```bash
   # 构建前后端
   make build
   
   # 创建插件包
   make package
   ```

## 项目结构

```
rbac-manager-plugin/
├── src/                    # 前端源码
│   ├── components/         # React 组件
│   ├── pages/             # 页面组件
│   ├── services/          # API 服务
│   ├── types/             # TypeScript 类型定义
│   └── module.ts          # 插件入口
├── pkg/                   # 后端源码
│   └── plugin/            # 插件核心逻辑
│       ├── plugin.go      # 主插件文件
│       ├── database.go    # 数据库操作
│       ├── cache.go       # 缓存操作
│       └── handlers.go    # API 处理器
├── sql/                   # 数据库脚本
│   └── init.sql          # 初始化脚本
├── docker-compose.yml     # Docker 服务配置
├── plugin.json           # 插件配置
├── package.json          # 前端依赖
├── go.mod               # Go 模块
├── Makefile             # 构建脚本
└── README.md            # 项目说明
```

## 开发指南

### 前端开发

插件前端使用 React + TypeScript 开发，主要页面包括：

- **概览页面** (`DashboardPage`) - 显示统计信息和快速操作
- **角色管理** (`RolesPage`) - 创建和管理角色
- **用户权限** (`UsersPage`) - 用户权限分配
- **权限矩阵** (`MatrixPage`) - 权限关系可视化
- **审计日志** (`AuditPage`) - 操作历史记录

### 后端开发

后端使用 Go + Gin 框架，提供 RESTful API：

- `/api/roles` - 角色管理 API
- `/api/users` - 用户管理 API
- `/api/permissions` - 权限管理 API
- `/api/matrix` - 权限矩阵 API
- `/api/audit` - 审计日志 API

### 数据库设计

主要数据表：
- `roles` - 角色表
- `permissions` - 权限表
- `users` - 用户表
- `user_roles` - 用户角色关联表
- `role_permissions` - 角色权限关联表
- `user_permissions` - 用户直接权限表
- `audit_logs` - 审计日志表

## 配置说明

### 插件配置

在 Grafana 的插件配置页面中，可以配置：

- **数据库连接** - PostgreSQL 连接字符串
- **Redis 连接** - Redis 连接字符串
- **调试模式** - 启用详细日志
- **缓存超时** - 权限缓存过期时间

### 环境变量

```bash
# 数据库配置
DATABASE_URL=postgres://postgres:password@localhost:5432/rbac_db?sslmode=disable

# Redis 配置
REDIS_URL=redis://localhost:6379

# 调试模式
DEBUG_MODE=true
```

## API 文档

### 角色管理

```bash
# 获取角色列表
GET /api/plugins/rbac-manager-plugin/roles?page=1&pageSize=20

# 创建角色
POST /api/plugins/rbac-manager-plugin/roles
{
  "name": "Dashboard Editor",
  "description": "可以创建和编辑仪表板"
}

# 更新角色
PUT /api/plugins/rbac-manager-plugin/roles/{id}

# 删除角色
DELETE /api/plugins/rbac-manager-plugin/roles/{id}
```

### 用户管理

```bash
# 获取用户列表
GET /api/plugins/rbac-manager-plugin/users

# 分配角色
POST /api/plugins/rbac-manager-plugin/users/assign-role
{
  "userId": "user-id",
  "roleId": "role-id"
}

# 撤销角色
DELETE /api/plugins/rbac-manager-plugin/users/{userId}/roles/{roleId}
```

## 测试

```bash
# 运行所有测试
make test

# 前端测试
make test-frontend

# 后端测试
make test-backend
```

## 部署

1. **构建插件**
   ```bash
   make build
   make package
   ```

2. **安装到 Grafana**
   ```bash
   # 复制到 Grafana 插件目录
   cp -r dist/ /var/lib/grafana/plugins/rbac-manager-plugin/
   
   # 重启 Grafana
   systemctl restart grafana-server
   ```

3. **配置插件**
   - 在 Grafana 管理界面启用插件
   - 配置数据库和 Redis 连接
   - 初始化数据库表结构

## 故障排除

### 常见问题

1. **数据库连接失败**
   - 检查 PostgreSQL 服务是否运行
   - 验证连接字符串配置
   - 确认数据库用户权限

2. **Redis 连接失败**
   - 检查 Redis 服务状态
   - 验证 Redis URL 配置
   - 检查网络连接

3. **插件加载失败**
   - 检查 Grafana 日志
   - 验证插件文件权限
   - 确认 Go 二进制文件可执行

### 日志查看

```bash
# Grafana 日志
tail -f /var/log/grafana/grafana.log

# Docker 服务日志
make docker-logs

# 插件调试日志
# 在插件配置中启用调试模式
```

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/amazing-feature`)
3. 提交更改 (`git commit -m 'Add some amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 创建 Pull Request

## 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情。

## 支持

如有问题或建议，请：

- 创建 [Issue](../../issues)
- 发送邮件到 support@example.com
- 查看 [Wiki](../../wiki) 文档

---

**注意**: 这是一个开发中的项目，某些功能可能尚未完全实现。请查看项目的 Issues 和 Milestones 了解开发进度。