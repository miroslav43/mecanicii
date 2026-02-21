#===============================================================================
#
#   MECANICII - Makefile
#   
#   Alternativă la manage.sh pentru cei care preferă make
#
#   Utilizare: make [target]
#
#===============================================================================

.PHONY: help dev backend frontend docker-up docker-down docker-build \
        install migrate setup clean status

# Default target
.DEFAULT_GOAL := help

# Variabile
BACKEND_DIR := backend
FRONTEND_DIR := frontend
VENV := $(BACKEND_DIR)/venv
PYTHON := $(VENV)/bin/python
PIP := $(VENV)/bin/pip

#===============================================================================
# Help
#===============================================================================

help: ## Afișează acest mesaj de ajutor
	@echo ""
	@echo "  MECANICII - Video Verification Platform"
	@echo ""
	@echo "  Comenzi disponibile:"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "    \033[36m%-18s\033[0m %s\n", $$1, $$2}'
	@echo ""

#===============================================================================
# Dezvoltare
#===============================================================================

dev: ## Pornește backend și frontend (paralel)
	@./manage.sh dev

backend: ## Pornește doar backend-ul
	@./manage.sh dev:backend

frontend: ## Pornește doar frontend-ul
	@./manage.sh dev:frontend

#===============================================================================
# Docker
#===============================================================================

docker-up: ## Pornește cu Docker Compose
	@./manage.sh docker:up

docker-down: ## Oprește containerele Docker
	@./manage.sh docker:down

docker-build: ## Rebuild containerele Docker
	@./manage.sh docker:build

docker-logs: ## Afișează log-uri Docker
	@./manage.sh docker:logs

docker-restart: ## Repornește containerele
	@./manage.sh docker:restart

#===============================================================================
# Bază de date
#===============================================================================

migrate: ## Rulează migrațiile
	@./manage.sh migrate

migrate-new: ## Creează migrație nouă (folosiți: make migrate-new MSG="mesaj")
	@./manage.sh migrate:new "$(MSG)"

migrate-down: ## Revenire la migrația anterioară
	@./manage.sh migrate:down

#===============================================================================
# Setup & Install
#===============================================================================

install: ## Instalează toate dependențele
	@./manage.sh install

install-backend: ## Instalează dependențe backend
	@./manage.sh install:backend

install-frontend: ## Instalează dependențe frontend
	@./manage.sh install:frontend

setup: ## Setup complet (install + migrate)
	@./manage.sh setup

#===============================================================================
# Utilitare
#===============================================================================

clean: ## Curăță fișiere temporare
	@./manage.sh clean

status: ## Verifică statusul serviciilor
	@./manage.sh status

#===============================================================================
# Scurtături
#===============================================================================

run: dev ## Alias pentru dev
up: docker-up ## Alias pentru docker-up
down: docker-down ## Alias pentru docker-down
logs: docker-logs ## Alias pentru docker-logs
