# Grafana RBAC 插件安装和配置指引

## 1. 概述

本文档提供了 Grafana RBAC 插件的完整安装和配置指引。该插件为 Grafana OSS 版本提供企业级的自定义权限管理功能，包括角色管理、用户权限分配、权限矩阵展示和审计日志等功能。

### 1.1 系统要求

- **操作系统**: macOS 10.15+, Linux, Windows 10+
- **Grafana**: 8.0.0 或更高版本
- **Docker**: 20.10+ (用于运行数据库服务)
- **Node.js**: 16.0+ (用于前端开发)
- **Go**: 1.19+ (用于后端开发)
- **内存**: 最少 4GB RAM
- **存储**: 最少 2GB 可用空间

### 1.2 架构概览

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Grafana UI    │───▶│  RBAC Plugin    │───▶│   Supabase DB   │
│                 │    │  (Frontend +    │    │   + Redis       │
│                 │    │   Backend)      │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 2. 环境准备

### 2.1 安装 Docker

#### macOS 安装
```bash
# 下载并安装 Docker Desktop for Mac
# 访问: https://docs.docker.com/desktop/mac/install/

# 验证安装
docker --version
docker-compose --version
```

#### Linux 安装
```bash
# Ubuntu/Debian
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 启动 Docker 服务
sudo systemctl start docker
sudo systemctl enable docker

# 添加用户到 docker 组
sudo usermod -aG docker $USER
```

### 2.2 安装 Node.js

```bash
# 使用 nvm 安装 (推荐)
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash
source ~/.bashrc

# 安装 Node.js 18
nvm install 18
nvm use 18

# 验证安装
node --version
npm --version
```

### 2.3 安装 Go

#### macOS 安装
```bash
# 使用 Homebrew
brew install go

# 或下载安装包
# 访问: https://golang.org/dl/
```

#### Linux 安装
```bash
# 下载并安装 Go 1.21
wget https://go.dev/dl/go1.21.0.linux-amd64.tar.gz
sudo tar -C /usr/local -xzf go1.21.0.linux-amd64.tar.gz

# 添加到 PATH
echo 'export PATH=$PATH:/usr/local/go/bin' >> ~/.bashrc
source ~/.bashrc
```

验证 Go 安装：
```bash
go version
```

### 2.4 安装 Grafana Plugin SDK

```bash
# 安装 Grafana Plugin SDK 工具
go install github.com/grafana/grafana-plugin-sdk-go/cmd/plugincheck2@latest

# 安装前端构建工具
npm install -g @grafana/toolkit
```

## 3. 数据库环境搭建

### 3.1 创建 Docker Compose 配置

在项目根目录创建 `docker-compose.yml` 文件：

```yaml
version: '3.8'

services:
  # Supabase PostgreSQL 数据库
  postgres:
    image: supabase/postgres:15.1.0.117
    container_name: rbac-postgres
    environment:
      POSTGRES_DB: rbac_plugin
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: your_secure_password
      POSTGRES_HOST_AUTH_METHOD: trust
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./sql/init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - rbac-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis 缓存
  redis:
    image: redis:7-alpine
    container_name: rbac-redis
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - rbac-network
    command: redis-server --appendonly yes --requirepass your_redis_password
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Supabase API (可选，用于管理界面)
  supabase-api:
    image: supabase/gotrue:v2.99.0
    container_name: rbac-supabase-api
    environment:
      GOTRUE_API_HOST: 0.0.0.0
      GOTRUE_API_PORT: 9999
      GOTRUE_DB_DRIVER: postgres
      GOTRUE_DB_DATABASE_URL: postgres://postgres:your_secure_password@postgres:5432/rbac_plugin?sslmode=disable
      GOTRUE_SITE_URL: http://localhost:3000
      GOTRUE_JWT_SECRET: your-super-secret-jwt-token-with-at-least-32-characters-long
    ports:
      - "9999:9999"
    depends_on:
      postgres:
        condition: service_healthy
    networks:
      - rbac-network

volumes:
  postgres_data:
  redis_data:

networks:
  rbac-network:
    driver: bridge
```

### 3.2 创建数据库初始化脚本

创建 `sql/init.sql` 文件：

```sql
-- 创建 RBAC 插件数据库表结构

-- 角色表
CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_active BOOLEAN DEFAULT true
);

-- 权限表
CREATE TABLE IF NOT EXISTS permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    scope VARCHAR(200) DEFAULT '*',
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(action, resource, scope)
);

-- 用户角色关联表
CREATE TABLE IF NOT EXISTS user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    assigned_by VARCHAR(100) NOT NULL,
    UNIQUE(user_id, role_id)
);

-- 角色权限关联表
CREATE TABLE IF NOT EXISTS role_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(role_id, permission_id)
);

-- 用户直接权限表
CREATE TABLE IF NOT EXISTS user_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    granted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    granted_by VARCHAR(100) NOT NULL,
    UNIQUE(user_id, permission_id)
);

-- 审计日志表
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(200),
    details JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ip_address INET
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_roles_name ON roles(name);
CREATE INDEX IF NOT EXISTS idx_roles_created_at ON roles(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_permissions_action ON permissions(action);
CREATE INDEX IF NOT EXISTS idx_permissions_resource ON permissions(resource);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_expires_at ON user_roles(expires_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);

-- 插入基础权限数据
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
('folders', 'write', '*', '管理文件夹'),
('rbac', 'read', '*', '查看权限配置'),
('rbac', 'write', '*', '管理权限配置')
ON CONFLICT (action, resource, scope) DO NOTHING;

-- 插入默认角色
INSERT INTO roles (name, description, created_by) VALUES
('Dashboard Viewer', '仪表板查看者，只能查看仪表板', 'system'),
('Dashboard Editor', '仪表板编辑者，可以创建和编辑仪表板', 'system'),
('Data Source Manager', '数据源管理者，可以管理数据源', 'system'),
('User Manager', '用户管理者，可以管理用户和团队', 'system'),
('RBAC Admin', 'RBAC 管理员，可以管理所有权限', 'system')
ON CONFLICT (name) DO NOTHING;

-- 为默认角色分配权限
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'Dashboard Viewer' AND p.action = 'dashboards' AND p.resource = 'read'
ON CONFLICT (role_id, permission_id) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'Dashboard Editor' AND p.action IN ('dashboards') AND p.resource IN ('read', 'write')
ON CONFLICT (role_id, permission_id) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.name = 'RBAC Admin' AND p.action = 'rbac'
ON CONFLICT (role_id, permission_id) DO NOTHING;
```

### 3.3 启动数据库服务

```bash
# 启动所有服务
docker-compose up -d

# 查看服务状态
docker-compose ps

# 查看日志
docker-compose logs -f postgres
docker-compose logs -f redis

# 测试数据库连接
docker exec -it rbac-postgres psql -U postgres -d rbac_plugin -c "\dt"

# 测试 Redis 连接
docker exec -it rbac-redis redis-cli -a your_redis_password ping
```

## 4. 插件安装

### 4.1 下载插件源码

```bash
# 克隆插件仓库 (假设已创建)
git clone https://github.com/your-org/grafana-rbac-plugin.git
cd grafana-rbac-plugin

# 或者创建新的插件项目
mkdir grafana-rbac-plugin
cd grafana-rbac-plugin
```

### 4.2 创建插件配置文件

创建 `plugin.json` 文件：

```json
{
  "type": "app",
  "name": "RBAC Manager",
  "id": "rbac-manager",
  "info": {
    "description": "Advanced Role-Based Access Control for Grafana OSS",
    "author": {
      "name": "RBAC Team",
      "email": "rbac@yourcompany.com"
    },
    "keywords": ["rbac", "permissions", "roles", "security"],
    "version": "1.0.0",
    "updated": "2024-01-01"
  },
  "includes": [
    {
      "type": "page",
      "name": "RBAC Manager",
      "path": "/plugins/rbac-manager",
      "role": "Admin",
      "addToNav": true,
      "defaultNav": true
    },
    {
      "type": "page",
      "name": "Roles",
      "path": "/plugins/rbac-manager/roles",
      "role": "Admin"
    },
    {
      "type": "page",
      "name": "Users",
      "path": "/plugins/rbac-manager/users",
      "role": "Admin"
    },
    {
      "type": "page",
      "name": "Matrix",
      "path": "/plugins/rbac-manager/matrix",
      "role": "Admin"
    },
    {
      "type": "page",
      "name": "Audit",
      "path": "/plugins/rbac-manager/audit",
      "role": "Admin"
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

### 4.3 安装前端依赖

创建 `package.json` 文件：

```json
{
  "name": "grafana-rbac-plugin",
  "version": "1.0.0",
  "description": "Advanced RBAC plugin for Grafana OSS",
  "scripts": {
    "build": "grafana-toolkit plugin:build",
    "dev": "grafana-toolkit plugin:dev",
    "test": "grafana-toolkit plugin:test",
    "watch": "grafana-toolkit plugin:dev --watch",
    "sign": "grafana-toolkit plugin:sign"
  },
  "devDependencies": {
    "@grafana/data": "latest",
    "@grafana/runtime": "latest",
    "@grafana/toolkit": "latest",
    "@grafana/ui": "latest",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "typescript": "^4.8.0"
  },
  "dependencies": {
    "@emotion/css": "^11.0.0",
    "react-router-dom": "^6.0.0",
    "axios": "^1.0.0",
    "date-fns": "^2.29.0",
    "lodash": "^4.17.21"
  }
}
```

安装依赖：

```bash
npm install
```

### 4.4 创建 Go 模块

创建 `go.mod` 文件：

```go
module github.com/your-org/grafana-rbac-plugin

go 1.19

require (
    github.com/grafana/grafana-plugin-sdk-go v0.178.0
    github.com/gin-gonic/gin v1.9.1
    github.com/lib/pq v1.10.9
    github.com/go-redis/redis/v8 v8.11.5
    github.com/google/uuid v1.3.0
    github.com/golang-jwt/jwt/v4 v4.5.0
)
```

初始化 Go 模块：

```bash
go mod init github.com/your-org/grafana-rbac-plugin
go mod tidy
```

## 5. 插件配置

### 5.1 创建配置文件

创建 `config/config.yaml` 文件：

```yaml
# RBAC 插件配置
app:
  name: "RBAC Manager"
  version: "1.0.0"
  debug: true

# 数据库配置
database:
  host: "localhost"
  port: 5432
  user: "postgres"
  password: "your_secure_password"
  dbname: "rbac_plugin"
  sslmode: "disable"
  max_open_conns: 25
  max_idle_conns: 5
  conn_max_lifetime: "1h"

# Redis 配置
redis:
  host: "localhost"
  port: 6379
  password: "your_redis_password"
  db: 0
  pool_size: 10
  min_idle_conns: 5

# 缓存配置
cache:
  user_permissions_ttl: "5m"
  role_permissions_ttl: "30m"
  permission_check_ttl: "1m"

# 安全配置
security:
  jwt_secret: "your-super-secret-jwt-token-with-at-least-32-characters-long"
  session_timeout: "24h"
  max_login_attempts: 5
  lockout_duration: "15m"

# 审计配置
audit:
  enabled: true
  log_level: "info"
  retention_days: 90
  max_log_size: "100MB"

# API 配置
api:
  rate_limit: 100
  timeout: "30s"
  max_request_size: "10MB"
```

### 5.2 环境变量配置

创建 `.env` 文件：

```bash
# 数据库配置
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_NAME=rbac_plugin
DB_SSLMODE=disable

# Redis 配置
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password
REDIS_DB=0

# 安全配置
JWT_SECRET=your-super-secret-jwt-token-with-at-least-32-characters-long

# 应用配置
APP_ENV=development
APP_DEBUG=true
APP_PORT=3000

# Grafana 配置
GRAFANA_URL=http://localhost:3000
GRAFANA_API_KEY=your_grafana_api_key
```

## 6. 开发环境搭建

### 6.1 创建开发脚本

创建 `scripts/dev.sh` 文件：

```bash
#!/bin/bash

# 开发环境启动脚本

set -e

echo "🚀 启动 RBAC 插件开发环境..."

# 检查 Docker 是否运行
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker 未运行，请先启动 Docker"
    exit 1
fi

# 启动数据库服务
echo "📦 启动数据库服务..."
docker-compose up -d postgres redis

# 等待数据库启动
echo "⏳ 等待数据库启动..."
sleep 10

# 检查数据库连接
echo "🔍 检查数据库连接..."
docker exec rbac-postgres pg_isready -U postgres

# 运行数据库迁移
echo "🗄️ 运行数据库迁移..."
# go run cmd/migrate/main.go

# 启动后端开发服务器
echo "🔧 启动后端服务..."
go run pkg/main.go &
BACKEND_PID=$!

# 启动前端开发服务器
echo "🎨 启动前端开发服务..."
npm run dev &
FRONTEND_PID=$!

echo "✅ 开发环境启动完成！"
echo "📊 Grafana: http://localhost:3000"
echo "🔧 后端 API: http://localhost:8080"
echo "🎨 前端开发: http://localhost:3001"
echo ""
echo "按 Ctrl+C 停止所有服务"

# 等待中断信号
trap 'echo "\n🛑 停止开发环境..."; kill $BACKEND_PID $FRONTEND_PID; docker-compose down; exit 0' INT
wait
```

创建 `scripts/build.sh` 文件：

```bash
#!/bin/bash

# 构建脚本

set -e

echo "🔨 构建 RBAC 插件..."

# 清理旧的构建文件
echo "🧹 清理旧文件..."
rm -rf dist/
mkdir -p dist/

# 构建前端
echo "🎨 构建前端..."
npm run build

# 构建后端
echo "🔧 构建后端..."
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o dist/gpx_rbac-manager_linux_amd64 ./pkg/main.go
CGO_ENABLED=0 GOOS=darwin GOARCH=amd64 go build -o dist/gpx_rbac-manager_darwin_amd64 ./pkg/main.go
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -o dist/gpx_rbac-manager_windows_amd64.exe ./pkg/main.go

# 复制配置文件
echo "📋 复制配置文件..."
cp plugin.json dist/
cp README.md dist/
cp -r config/ dist/

# 创建符号链接 (用于开发)
if [[ "$1" == "--dev" ]]; then
    echo "🔗 创建开发符号链接..."
    ln -sf dist/gpx_rbac-manager_$(uname -s | tr '[:upper:]' '[:lower:]')_amd64 dist/gpx_rbac-manager
fi

echo "✅ 构建完成！"
echo "📦 构建文件位于: ./dist/"
```

设置脚本权限：

```bash
chmod +x scripts/dev.sh
chmod +x scripts/build.sh
```

### 6.2 创建 Makefile

创建 `Makefile` 文件：

```makefile
.PHONY: help dev build test clean install docker-up docker-down migrate

# 默认目标
help:
	@echo "可用命令:"
	@echo "  dev        - 启动开发环境"
	@echo "  build      - 构建插件"
	@echo "  test       - 运行测试"
	@echo "  clean      - 清理构建文件"
	@echo "  install    - 安装到 Grafana"
	@echo "  docker-up  - 启动 Docker 服务"
	@echo "  docker-down- 停止 Docker 服务"
	@echo "  migrate    - 运行数据库迁移"

# 启动开发环境
dev:
	./scripts/dev.sh

# 构建插件
build:
	./scripts/build.sh

# 运行测试
test:
	npm test
	go test ./...

# 清理构建文件
clean:
	rm -rf dist/
	rm -rf node_modules/
	go clean

# 安装到 Grafana
install: build
	@echo "安装插件到 Grafana..."
	@if [ -d "/var/lib/grafana/plugins" ]; then \
		sudo cp -r dist/ /var/lib/grafana/plugins/rbac-manager/; \
		sudo systemctl restart grafana-server; \
		echo "✅ 插件已安装并重启 Grafana"; \
	else \
		echo "❌ Grafana 插件目录不存在"; \
	fi

# 启动 Docker 服务
docker-up:
	docker-compose up -d

# 停止 Docker 服务
docker-down:
	docker-compose down

# 运行数据库迁移
migrate:
	@echo "运行数据库迁移..."
	go run cmd/migrate/main.go
```

## 7. Grafana 配置

### 7.1 修改 Grafana 配置

编辑 Grafana 配置文件 `/etc/grafana/grafana.ini` (或 `custom.ini`)：

```ini
[paths]
# 插件目录
plugins = /var/lib/grafana/plugins

[plugins]
# 允许加载未签名插件
allow_loading_unsigned_plugins = rbac-manager

# 启用插件
enable_alpha = true

[security]
# 允许嵌入
allow_embedding = true

[auth]
# 禁用登录表单 (可选)
disable_login_form = false

[users]
# 允许用户注册
allow_sign_up = true

# 默认角色
auto_assign_org_role = Viewer

[rbac-manager]
# 插件特定配置
database_url = postgresql://postgres:your_secure_password@localhost:5432/rbac_plugin?sslmode=disable
redis_url = redis://:your_redis_password@localhost:6379/0
cache_ttl = 300
enable_audit_log = true
debug = true
```

### 7.2 重启 Grafana

```bash
# systemd 系统
sudo systemctl restart grafana-server

# 或者使用 Docker
docker restart grafana

# 检查状态
sudo systemctl status grafana-server
```

## 8. 插件激活和测试

### 8.1 构建和安装插件

```bash
# 构建插件
make build

# 安装到 Grafana
make install

# 或者手动安装
sudo mkdir -p /var/lib/grafana/plugins/rbac-manager
sudo cp -r dist/* /var/lib/grafana/plugins/rbac-manager/
sudo chown -R grafana:grafana /var/lib/grafana/plugins/rbac-manager
sudo systemctl restart grafana-server
```

### 8.2 验证插件安装

1. **检查插件列表**：
   ```bash
   # 通过 API 检查
   curl -H "Authorization: Bearer YOUR_API_KEY" \
        http://localhost:3000/api/plugins
   
   # 检查插件目录
   ls -la /var/lib/grafana/plugins/rbac-manager/
   ```

2. **查看 Grafana 日志**：
   ```bash
   sudo tail -f /var/log/grafana/grafana.log
   ```

3. **访问插件页面**：
   - 打开浏览器访问：`http://localhost:3000`
   - 登录 Grafana (admin/admin)
   - 导航到 "Configuration" > "Plugins"
   - 查找 "RBAC Manager" 插件
   - 点击插件进入配置页面

### 8.3 初始配置

1. **启用插件**：
   - 在插件页面点击 "Enable"
   - 配置数据库连接信息
   - 设置 Redis 连接参数

2. **创建初始管理员角色**：
   ```bash
   # 通过 API 创建
   curl -X POST http://localhost:3000/api/plugins/rbac-manager/api/roles \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer YOUR_API_KEY" \
        -d '{
          "name": "Super Admin",
          "description": "超级管理员角色",
          "permissions": ["*:*:*"]
        }'
   ```

3. **分配角色给用户**：
   ```bash
   # 为当前用户分配角色
   curl -X POST http://localhost:3000/api/plugins/rbac-manager/api/users/1/roles \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer YOUR_API_KEY" \
        -d '{
          "roleIds": ["role-uuid-here"]
        }'
   ```

### 8.4 功能测试

1. **测试权限管理界面**：
   - 访问：`http://localhost:3000/plugins/rbac-manager`
   - 验证角色管理功能
   - 测试用户权限分配
   - 查看权限矩阵

2. **测试 API 接口**：
   ```bash
   # 获取角色列表
   curl -H "Authorization: Bearer YOUR_API_KEY" \
        http://localhost:3000/api/plugins/rbac-manager/api/roles
   
   # 验证权限
   curl -X POST http://localhost:3000/api/plugins/rbac-manager/api/verify \
        -H "Content-Type: application/json" \
        -H "Authorization: Bearer YOUR_API_KEY" \
        -d '{
          "userId": "1",
          "action": "dashboards",
          "resource": "read"
        }'
   ```

3. **测试缓存功能**：
   ```bash
   # 检查 Redis 缓存
   docker exec -it rbac-redis redis-cli -a your_redis_password
   > KEYS user_permissions:*
   > GET user_permissions:1
   ```

## 9. 故障排除

### 9.1 常见问题

#### 问题 1: 插件无法加载

**症状**：Grafana 日志显示插件加载失败

**解决方案**：
```bash
# 检查插件文件权限
sudo chown -R grafana:grafana /var/lib/grafana/plugins/rbac-manager
sudo chmod +x /var/lib/grafana/plugins/rbac-manager/gpx_rbac-manager

# 检查插件配置
cat /var/lib/grafana/plugins/rbac-manager/plugin.json

# 查看详细错误日志
sudo tail -f /var/log/grafana/grafana.log | grep rbac
```

#### 问题 2: 数据库连接失败

**症状**：插件无法连接到 PostgreSQL

**解决方案**：
```bash
# 检查数据库服务状态
docker-compose ps postgres

# 测试数据库连接
docker exec -it rbac-postgres psql -U postgres -d rbac_plugin -c "SELECT 1;"

# 检查网络连接
telnet localhost 5432

# 查看数据库日志
docker-compose logs postgres
```

#### 问题 3: Redis 连接失败

**症状**：缓存功能不工作

**解决方案**：
```bash
# 检查 Redis 服务
docker-compose ps redis

# 测试 Redis 连接
docker exec -it rbac-redis redis-cli -a your_redis_password ping

# 检查 Redis 配置
docker exec -it rbac-redis redis-cli -a your_redis_password CONFIG GET "*"
```

#### 问题 4: 前端资源加载失败

**症状**：插件页面显示空白或 JavaScript 错误

**解决方案**：
```bash
# 重新构建前端
npm run build

# 检查构建文件
ls -la dist/

# 清除浏览器缓存
# 在浏览器中按 Ctrl+Shift+R 强制刷新

# 检查浏览器控制台错误
# 打开开发者工具查看错误信息
```

### 9.2 调试技巧

#### 启用调试模式

在 `grafana.ini` 中添加：
```ini
[log]
level = debug

[rbac-manager]
debug = true
```

#### 查看详细日志

```bash
# Grafana 日志
sudo tail -f /var/log/grafana/grafana.log

# 插件日志
sudo journalctl -u grafana-server -f | grep rbac

# Docker 服务日志
docker-compose logs -f
```

#### 性能监控

```bash
# 监控数据库性能
docker exec -it rbac-postgres psql -U postgres -d rbac_plugin -c "
  SELECT query, calls, total_time, mean_time 
  FROM pg_stat_statements 
  ORDER BY total_time DESC LIMIT 10;"

# 监控 Redis 性能
docker exec -it rbac-redis redis-cli -a your_redis_password --latency

# 监控系统资源
top -p $(pgrep grafana)
```

### 9.3 备份和恢复

#### 数据库备份

```bash
# 创建备份
docker exec rbac-postgres pg_dump -U postgres rbac_plugin > backup_$(date +%Y%m%d_%H%M%S).sql

# 恢复备份
docker exec -i rbac-postgres psql -U postgres rbac_plugin < backup_20240101_120000.sql
```

#### 配置备份

```bash
# 备份插件配置
cp -r /var/lib/grafana/plugins/rbac-manager /backup/rbac-manager_$(date +%Y%m%d)

# 备份 Grafana 配置
cp /etc/grafana/grafana.ini /backup/grafana.ini_$(date +%Y%m%d)
```

## 10. 生产环境部署

### 10.1 生产环境配置

#### 安全配置

```ini
# grafana.ini 生产环境配置
[security]
# 使用强密钥
secret_key = your-very-long-and-secure-secret-key

# 禁用不安全功能
disable_gravatar = true
cookie_secure = true
cookie_samesite = strict

[auth]
# 禁用匿名访问
anonymous_enabled = false

[rbac-manager]
# 生产环境数据库
database_url = postgresql://rbac_user:secure_password@prod-db:5432/rbac_plugin?sslmode=require
redis_url = redis://:secure_redis_password@prod-redis:6379/0
debug = false
enable_audit_log = true
```

#### 数据库优化

```sql
-- 生产环境数据库优化
-- 在 postgresql.conf 中设置
shared_buffers = 256MB
effective_cache_size = 1GB
work_mem = 4MB
maintenance_work_mem = 64MB
max_connections = 100

-- 创建额外索引
CREATE INDEX CONCURRENTLY idx_audit_logs_created_at_user_id ON audit_logs(created_at DESC, user_id);
CREATE INDEX CONCURRENTLY idx_user_roles_expires_at_active ON user_roles(expires_at) WHERE expires_at IS NOT NULL;
```

### 10.2 监控和告警

#### Prometheus 监控

创建 `monitoring/prometheus.yml`：

```yaml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'grafana'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/metrics'
    
  - job_name: 'rbac-plugin'
    static_configs:
      - targets: ['localhost:8080']
    metrics_path: '/api/plugins/rbac-manager/metrics'
    
  - job_name: 'postgres'
    static_configs:
      - targets: ['localhost:9187']
      
  - job_name: 'redis'
    static_configs:
      - targets: ['localhost:9121']
```

#### 告警规则

创建 `monitoring/alerts.yml`：

```yaml
groups:
  - name: rbac-plugin
    rules:
      - alert: RBACPluginDown
        expr: up{job="rbac-plugin"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "RBAC Plugin is down"
          
      - alert: DatabaseConnectionFailed
        expr: rbac_database_connections_failed_total > 10
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "Database connection failures detected"
          
      - alert: HighPermissionCheckLatency
        expr: rbac_permission_check_duration_seconds > 0.5
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "Permission check latency is high"
```

### 10.3 部署脚本

创建 `deploy/production.sh`：

```bash
#!/bin/bash

# 生产环境部署脚本

set -e

echo "🚀 开始生产环境部署..."

# 检查环境变量
if [[ -z "$GRAFANA_HOME" ]]; then
    echo "❌ 请设置 GRAFANA_HOME 环境变量"
    exit 1
fi

# 备份现有插件
if [[ -d "$GRAFANA_HOME/plugins/rbac-manager" ]]; then
    echo "📦 备份现有插件..."
    sudo mv "$GRAFANA_HOME/plugins/rbac-manager" "$GRAFANA_HOME/plugins/rbac-manager.backup.$(date +%Y%m%d_%H%M%S)"
fi

# 构建插件
echo "🔨 构建插件..."
make build

# 部署插件
echo "📋 部署插件..."
sudo mkdir -p "$GRAFANA_HOME/plugins/rbac-manager"
sudo cp -r dist/* "$GRAFANA_HOME/plugins/rbac-manager/"
sudo chown -R grafana:grafana "$GRAFANA_HOME/plugins/rbac-manager"
sudo chmod +x "$GRAFANA_HOME/plugins/rbac-manager/gpx_rbac-manager"

# 运行数据库迁移
echo "🗄️ 运行数据库迁移..."
go run cmd/migrate/main.go --env=production

# 重启 Grafana
echo "🔄 重启 Grafana..."
sudo systemctl restart grafana-server

# 等待服务启动
echo "⏳ 等待服务启动..."
sleep 10

# 健康检查
echo "🔍 执行健康检查..."
if curl -f http://localhost:3000/api/health; then
    echo "✅ 部署成功！"
else
    echo "❌ 健康检查失败"
    exit 1
fi

echo "🎉 生产环境部署完成！"
```

## 11. 维护和更新

### 11.1 定期维护任务

创建 `scripts/maintenance.sh`：

```bash
#!/bin/bash

# 定期维护脚本

echo "🔧 开始系统维护..."

# 清理过期的用户会话
echo "🧹 清理过期会话..."
psql -h localhost -U postgres -d rbac_plugin -c "
  DELETE FROM user_roles WHERE expires_at < NOW();
  DELETE FROM user_permissions WHERE expires_at < NOW();"

# 清理旧的审计日志
echo "📝 清理审计日志..."
psql -h localhost -U postgres -d rbac_plugin -c "
  DELETE FROM audit_logs WHERE created_at < NOW() - INTERVAL '90 days';"

# 优化数据库
echo "⚡ 优化数据库..."
psql -h localhost -U postgres -d rbac_plugin -c "VACUUM ANALYZE;"

# 清理 Redis 缓存
echo "🗑️ 清理缓存..."
redis-cli -a your_redis_password FLUSHDB

# 备份数据库
echo "💾 创建数据库备份..."
pg_dump -h localhost -U postgres rbac_plugin > "/backup/rbac_plugin_$(date +%Y%m%d_%H%M%S).sql"

echo "✅ 维护完成！"
```

### 11.2 更新流程

```bash
# 1. 下载新版本
git pull origin main

# 2. 检查更新日志
cat CHANGELOG.md

# 3. 备份当前版本
cp -r /var/lib/grafana/plugins/rbac-manager /backup/rbac-manager_backup

# 4. 构建新版本
make build

# 5. 运行测试
make test

# 6. 部署更新
make install

# 7. 验证更新
curl -f http://localhost:3000/api/plugins/rbac-manager/health
```

## 12. 支持和帮助

### 12.1 获取帮助

- **文档**: [插件文档](https://github.com/your-org/grafana-rbac-plugin/docs)
- **问题报告**: [GitHub Issues](https://github.com/your-org/grafana-rbac-plugin/issues)
- **社区讨论**: [GitHub Discussions](https://github.com/your-org/grafana-rbac-plugin/discussions)
- **邮件支持**: rbac-support@yourcompany.com

### 12.2 贡献指南

如果您想为项目做出贡献，请参考 [CONTRIBUTING.md](CONTRIBUTING.md) 文件。

### 12.3 许可证

本插件采用 [Apache 2.0 许可证](LICENSE)。

---

**注意**: 本指南中的密码和密钥仅为示例，在生产环境中请使用强密码和安全的密钥管理方案。

**最后更新**: 2024年1月1日
**版本**: 1.0.0