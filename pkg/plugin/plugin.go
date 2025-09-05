package plugin

import (
	"context"
	"encoding/json"
	"fmt"
	"net/http"

	"github.com/grafana/grafana-plugin-sdk-go/backend"
	"github.com/grafana/grafana-plugin-sdk-go/backend/instancemgmt"
	"github.com/grafana/grafana-plugin-sdk-go/backend/log"
	"github.com/grafana/grafana-plugin-sdk-go/backend/resource/httpadapter"
	"github.com/gin-gonic/gin"
)

// Make sure RBACPlugin implements required interfaces.
var (
	_ backend.CallResourceHandler   = (*RBACPlugin)(nil)
	_ instancemgmt.InstanceDisposer = (*RBACPlugin)(nil)
)

// RBACPlugin implements backend.CallResourceHandler.
type RBACPlugin struct {
	backend.CallResourceResponseSender
	router *gin.Engine
	config *Config
	db     *Database
	cache  *Cache
}

// Config holds plugin configuration
type Config struct {
	DatabaseURL string `json:"databaseUrl"`
	RedisURL    string `json:"redisUrl"`
	DebugMode   bool   `json:"debugMode"`
}

// NewRBACPlugin creates a new plugin instance.
func NewRBACPlugin(ctx context.Context, settings backend.AppInstanceSettings) (instancemgmt.Instance, error) {
	log.DefaultLogger.Info("Creating new RBAC plugin instance")

	// Parse plugin settings
	config := &Config{}
	if settings.JSONData != nil {
		if err := json.Unmarshal(settings.JSONData, config); err != nil {
			log.DefaultLogger.Error("Failed to parse plugin settings", "error", err)
			return nil, fmt.Errorf("failed to parse plugin settings: %w", err)
		}
	}

	// Set default values
	if config.DatabaseURL == "" {
		config.DatabaseURL = "postgres://postgres:password@localhost:5432/rbac_db?sslmode=disable"
	}
	if config.RedisURL == "" {
		config.RedisURL = "redis://localhost:6379"
	}

	// Initialize database
	db, err := NewDatabase(config.DatabaseURL)
	if err != nil {
		log.DefaultLogger.Error("Failed to initialize database", "error", err)
		// Don't fail plugin initialization, just log the error
		db = nil
	}

	// Initialize cache
	cache, err := NewCache(config.RedisURL)
	if err != nil {
		log.DefaultLogger.Error("Failed to initialize cache", "error", err)
		// Don't fail plugin initialization, just log the error
		cache = nil
	}

	// Setup Gin router
	router := gin.New()
	if !config.DebugMode {
		gin.SetMode(gin.ReleaseMode)
	}

	plugin := &RBACPlugin{
		router: router,
		config: config,
		db:     db,
		cache:  cache,
	}

	// Setup routes
	plugin.setupRoutes()

	log.DefaultLogger.Info("RBAC plugin instance created successfully")
	return plugin, nil
}

// Dispose here tells plugin SDK that plugin wants to clean up resources when a new instance
// created. As soon as datasource settings change detected by SDK old datasource instance will
// be disposed and a new one will be created using NewSampleDatasource factory function.
func (p *RBACPlugin) Dispose() {
	log.DefaultLogger.Info("Disposing RBAC plugin instance")
	if p.db != nil {
		p.db.Close()
	}
	if p.cache != nil {
		p.cache.Close()
	}
}

// CallResource handles HTTP requests to the plugin.
func (p *RBACPlugin) CallResource(ctx context.Context, req *backend.CallResourceRequest, sender backend.CallResourceResponseSender) error {
	log.DefaultLogger.Debug("CallResource called", "path", req.Path, "method", req.Method)

	// Convert to standard HTTP request/response
	httpReq, err := httpadapter.New().ConvertRequest(req)
	if err != nil {
		log.DefaultLogger.Error("Failed to convert request", "error", err)
		return err
	}

	// Create response writer
	w := httpadapter.New().NewResponseWriter()

	// Handle request with Gin router
	p.router.ServeHTTP(w, httpReq)

	// Send response
	return httpadapter.New().SendResponse(sender, w)
}

// setupRoutes configures all API routes
func (p *RBACPlugin) setupRoutes() {
	api := p.router.Group("/api")

	// Health check
	api.GET("/health", p.healthCheck)

	// Role management routes
	roles := api.Group("/roles")
	{
		roles.GET("", p.getRoles)
		roles.POST("", p.createRole)
		roles.GET("/:id", p.getRole)
		roles.PUT("/:id", p.updateRole)
		roles.DELETE("/:id", p.deleteRole)
	}

	// User management routes
	users := api.Group("/users")
	{
		users.GET("", p.getUsers)
		users.GET("/:id", p.getUser)
		users.POST("/assign-role", p.assignRole)
		users.DELETE("/:userId/roles/:roleId", p.revokeRole)
		users.POST("/grant-permission", p.grantPermission)
		users.DELETE("/:userId/permissions/:permissionId", p.revokePermission)
		users.GET("/:id/permissions", p.getUserPermissions)
	}

	// Permission management routes
	permissions := api.Group("/permissions")
	{
		permissions.GET("", p.getPermissions)
		permissions.POST("", p.createPermission)
		permissions.GET("/:id", p.getPermission)
		permissions.DELETE("/:id", p.deletePermission)
		permissions.POST("/check", p.checkPermission)
	}

	// Permission matrix
	api.GET("/matrix", p.getPermissionMatrix)

	// Audit logs
	api.GET("/audit", p.getAuditLogs)
}

// Health check endpoint
func (p *RBACPlugin) healthCheck(c *gin.Context) {
	status := "ok"
	if p.db == nil {
		status = "database_unavailable"
	}
	if p.cache == nil {
		status = "cache_unavailable"
	}

	c.JSON(http.StatusOK, gin.H{
		"status":    status,
		"timestamp": "2024-01-01T00:00:00Z", // TODO: Use actual timestamp
	})
}