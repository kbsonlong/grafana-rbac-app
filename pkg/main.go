package main

import (
	"os"

	"github.com/grafana/grafana-plugin-sdk-go/backend"
	"github.com/grafana/grafana-plugin-sdk-go/backend/app"
	"github.com/grafana/grafana-plugin-sdk-go/backend/log"
	"github.com/rbac-team/grafana-rbac-plugin/pkg/plugin"
)

func main() {
	log.DefaultLogger.Info("Starting RBAC Manager Plugin")

	// Create app instance manager
	im := app.NewInstanceManager(plugin.NewRBACPlugin)

	// Start plugin
	if err := backend.Serve(backend.ServeOpts{
		CallResourceHandler: im,
	}); err != nil {
		log.DefaultLogger.Error("Failed to serve plugin", "error", err)
		os.Exit(1)
	}

	log.DefaultLogger.Info("Plugin stopped")
}