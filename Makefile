# Grafana RBAC Plugin Makefile

# Variables
PLUGIN_NAME = rbac-manager-plugin
GO_VERSION = 1.21
NODE_VERSION = 18

# Default target
.PHONY: all
all: build

# Development setup
.PHONY: setup
setup:
	@echo "Setting up development environment..."
	npm install
	go mod tidy
	@echo "Development environment setup complete!"

# Build targets
.PHONY: build
build: build-frontend build-backend
	@echo "Build complete!"

.PHONY: build-frontend
build-frontend:
	@echo "Building frontend..."
	npm run build

.PHONY: build-backend
build-backend:
	@echo "Building backend..."
	go build -o dist/gpx_$(PLUGIN_NAME) ./pkg

# Development targets
.PHONY: dev
dev:
	@echo "Starting development mode..."
	npm run dev

.PHONY: watch
watch:
	@echo "Starting watch mode..."
	npm run watch

# Testing targets
.PHONY: test
test: test-frontend test-backend

.PHONY: test-frontend
test-frontend:
	@echo "Running frontend tests..."
	npm run test

.PHONY: test-backend
test-backend:
	@echo "Running backend tests..."
	go test ./pkg/...

# Linting targets
.PHONY: lint
lint: lint-frontend lint-backend

.PHONY: lint-frontend
lint-frontend:
	@echo "Linting frontend..."
	npm run lint

.PHONY: lint-backend
lint-backend:
	@echo "Linting backend..."
	golangci-lint run

# Docker targets
.PHONY: docker-up
docker-up:
	@echo "Starting Docker services..."
	docker-compose up -d

.PHONY: docker-down
docker-down:
	@echo "Stopping Docker services..."
	docker-compose down

.PHONY: docker-logs
docker-logs:
	docker-compose logs -f

# Database targets
.PHONY: db-init
db-init:
	@echo "Initializing database..."
	docker-compose exec postgres psql -U postgres -d rbac_db -f /docker-entrypoint-initdb.d/init.sql

.PHONY: db-reset
db-reset:
	@echo "Resetting database..."
	docker-compose down -v
	docker-compose up -d postgres
	sleep 5
	make db-init

# Clean targets
.PHONY: clean
clean:
	@echo "Cleaning build artifacts..."
	rm -rf dist/
	rm -rf node_modules/.cache/
	go clean

.PHONY: clean-all
clean-all: clean
	@echo "Cleaning all dependencies..."
	rm -rf node_modules/
	go clean -modcache

# Package targets
.PHONY: package
package: build
	@echo "Creating plugin package..."
	tar -czf $(PLUGIN_NAME).tar.gz dist/

# Install targets
.PHONY: install
install: package
	@echo "Installing plugin to Grafana..."
	# Add installation commands here

# Help target
.PHONY: help
help:
	@echo "Available targets:"
	@echo "  setup          - Set up development environment"
	@echo "  build          - Build frontend and backend"
	@echo "  build-frontend - Build frontend only"
	@echo "  build-backend  - Build backend only"
	@echo "  dev            - Start development mode"
	@echo "  watch          - Start watch mode"
	@echo "  test           - Run all tests"
	@echo "  test-frontend  - Run frontend tests"
	@echo "  test-backend   - Run backend tests"
	@echo "  lint           - Run all linters"
	@echo "  lint-frontend  - Run frontend linter"
	@echo "  lint-backend   - Run backend linter"
	@echo "  docker-up      - Start Docker services"
	@echo "  docker-down    - Stop Docker services"
	@echo "  docker-logs    - Show Docker logs"
	@echo "  db-init        - Initialize database"
	@echo "  db-reset       - Reset database"
	@echo "  clean          - Clean build artifacts"
	@echo "  clean-all      - Clean all dependencies"
	@echo "  package        - Create plugin package"
	@echo "  install        - Install plugin to Grafana"
	@echo "  help           - Show this help message"