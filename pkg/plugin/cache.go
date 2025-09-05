package plugin

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/go-redis/redis/v8"
	"github.com/grafana/grafana-plugin-sdk-go/backend/log"
)

// Cache wraps Redis client and provides caching methods for RBAC operations
type Cache struct {
	client *redis.Client
	ctx    context.Context
}

// NewCache creates a new Redis cache connection
func NewCache(redisURL string) (*Cache, error) {
	opt, err := redis.ParseURL(redisURL)
	if err != nil {
		return nil, fmt.Errorf("failed to parse Redis URL: %w", err)
	}

	client := redis.NewClient(opt)
	ctx := context.Background()

	// Test the connection
	_, err = client.Ping(ctx).Result()
	if err != nil {
		return nil, fmt.Errorf("failed to ping Redis: %w", err)
	}

	log.DefaultLogger.Info("Redis connection established successfully")
	return &Cache{
		client: client,
		ctx:    ctx,
	}, nil
}

// Close closes the Redis connection
func (c *Cache) Close() error {
	if c.client != nil {
		return c.client.Close()
	}
	return nil
}

// CacheKey generates cache keys with consistent prefixes
func (c *Cache) CacheKey(prefix, key string) string {
	return fmt.Sprintf("rbac:%s:%s", prefix, key)
}

// SetUserPermissions caches user permissions
func (c *Cache) SetUserPermissions(userID string, permissions []string, expiration time.Duration) error {
	if c.client == nil {
		return fmt.Errorf("cache not initialized")
	}

	key := c.CacheKey("user_permissions", userID)
	data, err := json.Marshal(permissions)
	if err != nil {
		return fmt.Errorf("failed to marshal permissions: %w", err)
	}

	err = c.client.Set(c.ctx, key, data, expiration).Err()
	if err != nil {
		return fmt.Errorf("failed to cache user permissions: %w", err)
	}

	log.DefaultLogger.Debug("Cached user permissions", "userId", userID, "count", len(permissions))
	return nil
}

// GetUserPermissions retrieves cached user permissions
func (c *Cache) GetUserPermissions(userID string) ([]string, error) {
	if c.client == nil {
		return nil, fmt.Errorf("cache not initialized")
	}

	key := c.CacheKey("user_permissions", userID)
	data, err := c.client.Get(c.ctx, key).Result()
	if err != nil {
		if err == redis.Nil {
			return nil, nil // Cache miss
		}
		return nil, fmt.Errorf("failed to get cached user permissions: %w", err)
	}

	var permissions []string
	err = json.Unmarshal([]byte(data), &permissions)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal cached permissions: %w", err)
	}

	log.DefaultLogger.Debug("Retrieved cached user permissions", "userId", userID, "count", len(permissions))
	return permissions, nil
}

// InvalidateUserPermissions removes cached user permissions
func (c *Cache) InvalidateUserPermissions(userID string) error {
	if c.client == nil {
		return fmt.Errorf("cache not initialized")
	}

	key := c.CacheKey("user_permissions", userID)
	err := c.client.Del(c.ctx, key).Err()
	if err != nil {
		return fmt.Errorf("failed to invalidate user permissions cache: %w", err)
	}

	log.DefaultLogger.Debug("Invalidated user permissions cache", "userId", userID)
	return nil
}

// SetRolePermissions caches role permissions
func (c *Cache) SetRolePermissions(roleID string, permissions []string, expiration time.Duration) error {
	if c.client == nil {
		return fmt.Errorf("cache not initialized")
	}

	key := c.CacheKey("role_permissions", roleID)
	data, err := json.Marshal(permissions)
	if err != nil {
		return fmt.Errorf("failed to marshal role permissions: %w", err)
	}

	err = c.client.Set(c.ctx, key, data, expiration).Err()
	if err != nil {
		return fmt.Errorf("failed to cache role permissions: %w", err)
	}

	log.DefaultLogger.Debug("Cached role permissions", "roleId", roleID, "count", len(permissions))
	return nil
}

// GetRolePermissions retrieves cached role permissions
func (c *Cache) GetRolePermissions(roleID string) ([]string, error) {
	if c.client == nil {
		return nil, fmt.Errorf("cache not initialized")
	}

	key := c.CacheKey("role_permissions", roleID)
	data, err := c.client.Get(c.ctx, key).Result()
	if err != nil {
		if err == redis.Nil {
			return nil, nil // Cache miss
		}
		return nil, fmt.Errorf("failed to get cached role permissions: %w", err)
	}

	var permissions []string
	err = json.Unmarshal([]byte(data), &permissions)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal cached role permissions: %w", err)
	}

	log.DefaultLogger.Debug("Retrieved cached role permissions", "roleId", roleID, "count", len(permissions))
	return permissions, nil
}

// InvalidateRolePermissions removes cached role permissions
func (c *Cache) InvalidateRolePermissions(roleID string) error {
	if c.client == nil {
		return fmt.Errorf("cache not initialized")
	}

	key := c.CacheKey("role_permissions", roleID)
	err := c.client.Del(c.ctx, key).Err()
	if err != nil {
		return fmt.Errorf("failed to invalidate role permissions cache: %w", err)
	}

	log.DefaultLogger.Debug("Invalidated role permissions cache", "roleId", roleID)
	return nil
}

// SetPermissionCheck caches permission check results
func (c *Cache) SetPermissionCheck(userID, permission string, allowed bool, expiration time.Duration) error {
	if c.client == nil {
		return fmt.Errorf("cache not initialized")
	}

	key := c.CacheKey("permission_check", fmt.Sprintf("%s:%s", userID, permission))
	err := c.client.Set(c.ctx, key, allowed, expiration).Err()
	if err != nil {
		return fmt.Errorf("failed to cache permission check: %w", err)
	}

	log.DefaultLogger.Debug("Cached permission check", "userId", userID, "permission", permission, "allowed", allowed)
	return nil
}

// GetPermissionCheck retrieves cached permission check result
func (c *Cache) GetPermissionCheck(userID, permission string) (*bool, error) {
	if c.client == nil {
		return nil, fmt.Errorf("cache not initialized")
	}

	key := c.CacheKey("permission_check", fmt.Sprintf("%s:%s", userID, permission))
	result, err := c.client.Get(c.ctx, key).Bool()
	if err != nil {
		if err == redis.Nil {
			return nil, nil // Cache miss
		}
		return nil, fmt.Errorf("failed to get cached permission check: %w", err)
	}

	log.DefaultLogger.Debug("Retrieved cached permission check", "userId", userID, "permission", permission, "allowed", result)
	return &result, nil
}

// InvalidateUserCache removes all cached data for a user
func (c *Cache) InvalidateUserCache(userID string) error {
	if c.client == nil {
		return fmt.Errorf("cache not initialized")
	}

	// Find all keys related to this user
	patterns := []string{
		c.CacheKey("user_permissions", userID),
		c.CacheKey("permission_check", userID+":*"),
	}

	for _, pattern := range patterns {
		keys, err := c.client.Keys(c.ctx, pattern).Result()
		if err != nil {
			log.DefaultLogger.Warn("Failed to find cache keys", "pattern", pattern, "error", err)
			continue
		}

		if len(keys) > 0 {
			err = c.client.Del(c.ctx, keys...).Err()
			if err != nil {
				log.DefaultLogger.Warn("Failed to delete cache keys", "keys", keys, "error", err)
			}
		}
	}

	log.DefaultLogger.Debug("Invalidated user cache", "userId", userID)
	return nil
}

// GetCacheStats returns basic cache statistics
func (c *Cache) GetCacheStats() (map[string]interface{}, error) {
	if c.client == nil {
		return nil, fmt.Errorf("cache not initialized")
	}

	info, err := c.client.Info(c.ctx, "memory").Result()
	if err != nil {
		return nil, fmt.Errorf("failed to get cache info: %w", err)
	}

	stats := map[string]interface{}{
		"connected": true,
		"info":      info,
	}

	return stats, nil
}