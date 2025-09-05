package plugin

import (
	"database/sql"
	"fmt"

	"github.com/grafana/grafana-plugin-sdk-go/backend/log"
	_ "github.com/lib/pq"
)

// Database wraps the database connection and provides methods for RBAC operations
type Database struct {
	db *sql.DB
}

// NewDatabase creates a new database connection
func NewDatabase(databaseURL string) (*Database, error) {
	db, err := sql.Open("postgres", databaseURL)
	if err != nil {
		return nil, fmt.Errorf("failed to open database: %w", err)
	}

	// Test the connection
	if err := db.Ping(); err != nil {
		return nil, fmt.Errorf("failed to ping database: %w", err)
	}

	log.DefaultLogger.Info("Database connection established successfully")
	return &Database{db: db}, nil
}

// Close closes the database connection
func (d *Database) Close() error {
	if d.db != nil {
		return d.db.Close()
	}
	return nil
}

// Role represents a role in the database
type Role struct {
	ID          string   `json:"id" db:"id"`
	Name        string   `json:"name" db:"name"`
	Description string   `json:"description" db:"description"`
	Permissions []string `json:"permissions"`
	CreatedBy   string   `json:"createdBy" db:"created_by"`
	CreatedAt   string   `json:"createdAt" db:"created_at"`
	UpdatedAt   string   `json:"updatedAt" db:"updated_at"`
	IsActive    bool     `json:"isActive" db:"is_active"`
}

// User represents a user in the database
type User struct {
	ID        string `json:"id" db:"id"`
	Username  string `json:"username" db:"username"`
	Email     string `json:"email" db:"email"`
	CreatedAt string `json:"createdAt" db:"created_at"`
	UpdatedAt string `json:"updatedAt" db:"updated_at"`
	IsActive  bool   `json:"isActive" db:"is_active"`
}

// Permission represents a permission in the database
type Permission struct {
	ID          string `json:"id" db:"id"`
	Name        string `json:"name" db:"name"`
	Resource    string `json:"resource" db:"resource"`
	Action      string `json:"action" db:"action"`
	Scope       string `json:"scope" db:"scope"`
	Description string `json:"description" db:"description"`
	CreatedAt   string `json:"createdAt" db:"created_at"`
	UpdatedAt   string `json:"updatedAt" db:"updated_at"`
}

// GetRoles retrieves all roles from the database
func (d *Database) GetRoles(limit, offset int) ([]Role, int, error) {
	if d.db == nil {
		return nil, 0, fmt.Errorf("database not initialized")
	}

	// Get total count
	var total int
	err := d.db.QueryRow("SELECT COUNT(*) FROM roles WHERE is_active = true").Scan(&total)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get roles count: %w", err)
	}

	// Get roles with pagination
	query := `
		SELECT id, name, description, created_by, created_at, updated_at, is_active
		FROM roles 
		WHERE is_active = true 
		ORDER BY created_at DESC 
		LIMIT $1 OFFSET $2
	`

	rows, err := d.db.Query(query, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to query roles: %w", err)
	}
	defer rows.Close()

	var roles []Role
	for rows.Next() {
		var role Role
		err := rows.Scan(
			&role.ID,
			&role.Name,
			&role.Description,
			&role.CreatedBy,
			&role.CreatedAt,
			&role.UpdatedAt,
			&role.IsActive,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan role: %w", err)
		}

		// Get permissions for this role
		permissions, err := d.getRolePermissions(role.ID)
		if err != nil {
			log.DefaultLogger.Warn("Failed to get permissions for role", "roleId", role.ID, "error", err)
			permissions = []string{}
		}
		role.Permissions = permissions

		roles = append(roles, role)
	}

	if err = rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("error iterating roles: %w", err)
	}

	return roles, total, nil
}

// getRolePermissions retrieves permissions for a specific role
func (d *Database) getRolePermissions(roleID string) ([]string, error) {
	query := `
		SELECT p.name 
		FROM permissions p
		JOIN role_permissions rp ON p.id = rp.permission_id
		WHERE rp.role_id = $1
	`

	rows, err := d.db.Query(query, roleID)
	if err != nil {
		return nil, fmt.Errorf("failed to query role permissions: %w", err)
	}
	defer rows.Close()

	var permissions []string
	for rows.Next() {
		var permission string
		if err := rows.Scan(&permission); err != nil {
			return nil, fmt.Errorf("failed to scan permission: %w", err)
		}
		permissions = append(permissions, permission)
	}

	return permissions, nil
}

// CreateRole creates a new role in the database
func (d *Database) CreateRole(name, description, createdBy string) (*Role, error) {
	if d.db == nil {
		return nil, fmt.Errorf("database not initialized")
	}

	query := `
		INSERT INTO roles (name, description, created_by, is_active)
		VALUES ($1, $2, $3, true)
		RETURNING id, created_at, updated_at
	`

	var role Role
	role.Name = name
	role.Description = description
	role.CreatedBy = createdBy
	role.IsActive = true
	role.Permissions = []string{}

	err := d.db.QueryRow(query, name, description, createdBy).Scan(
		&role.ID,
		&role.CreatedAt,
		&role.UpdatedAt,
	)
	if err != nil {
		return nil, fmt.Errorf("failed to create role: %w", err)
	}

	return &role, nil
}

// GetUsers retrieves all users from the database
func (d *Database) GetUsers(limit, offset int) ([]User, int, error) {
	if d.db == nil {
		return nil, 0, fmt.Errorf("database not initialized")
	}

	// Get total count
	var total int
	err := d.db.QueryRow("SELECT COUNT(*) FROM users WHERE is_active = true").Scan(&total)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get users count: %w", err)
	}

	// Get users with pagination
	query := `
		SELECT id, username, email, created_at, updated_at, is_active
		FROM users 
		WHERE is_active = true 
		ORDER BY created_at DESC 
		LIMIT $1 OFFSET $2
	`

	rows, err := d.db.Query(query, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to query users: %w", err)
	}
	defer rows.Close()

	var users []User
	for rows.Next() {
		var user User
		err := rows.Scan(
			&user.ID,
			&user.Username,
			&user.Email,
			&user.CreatedAt,
			&user.UpdatedAt,
			&user.IsActive,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan user: %w", err)
		}
		users = append(users, user)
	}

	if err = rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("error iterating users: %w", err)
	}

	return users, total, nil
}

// GetPermissions retrieves all permissions from the database
func (d *Database) GetPermissions(limit, offset int) ([]Permission, int, error) {
	if d.db == nil {
		return nil, 0, fmt.Errorf("database not initialized")
	}

	// Get total count
	var total int
	err := d.db.QueryRow("SELECT COUNT(*) FROM permissions").Scan(&total)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to get permissions count: %w", err)
	}

	// Get permissions with pagination
	query := `
		SELECT id, name, resource, action, scope, description, created_at, updated_at
		FROM permissions 
		ORDER BY created_at DESC 
		LIMIT $1 OFFSET $2
	`

	rows, err := d.db.Query(query, limit, offset)
	if err != nil {
		return nil, 0, fmt.Errorf("failed to query permissions: %w", err)
	}
	defer rows.Close()

	var permissions []Permission
	for rows.Next() {
		var permission Permission
		err := rows.Scan(
			&permission.ID,
			&permission.Name,
			&permission.Resource,
			&permission.Action,
			&permission.Scope,
			&permission.Description,
			&permission.CreatedAt,
			&permission.UpdatedAt,
		)
		if err != nil {
			return nil, 0, fmt.Errorf("failed to scan permission: %w", err)
		}
		permissions = append(permissions, permission)
	}

	if err = rows.Err(); err != nil {
		return nil, 0, fmt.Errorf("error iterating permissions: %w", err)
	}

	return permissions, total, nil
}