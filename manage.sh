#!/bin/bash

#===============================================================================
#
#   MECANICII - Script de Management
#   
#   Platformă de verificare video pentru service auto
#
#   Utilizare: ./manage.sh [comandă] [opțiuni]
#
#   Comenzi disponibile:
#     dev           - Pornește backend și frontend în mod dezvoltare
#     dev:backend   - Pornește doar backend-ul
#     dev:frontend  - Pornește doar frontend-ul
#     docker:up     - Pornește cu Docker Compose
#     docker:down   - Oprește containerele Docker
#     docker:build  - Rebuild containerele Docker
#     docker:logs   - Afișează log-urile Docker
#     migrate       - Rulează migrațiile bazei de date
#     migrate:new   - Creează o nouă migrație
#     install       - Instalează dependențele (backend + frontend)
#     clean         - Curăță fișierele temporare și cache
#     test          - Rulează testele
#     help          - Afișează acest mesaj de ajutor
#
#===============================================================================

set -e  # Oprește scriptul la prima eroare

# Culori pentru output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Directorul rădăcină al proiectului
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

#===============================================================================
# Funcții de utilitate
#===============================================================================

# Afișează mesaj informativ
info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

# Afișează mesaj de succes
success() {
    echo -e "${GREEN}[OK]${NC} $1"
}

# Afișează mesaj de avertizare
warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

# Afișează mesaj de eroare
error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Verifică dacă o comandă există
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Afișează banner-ul aplicației
show_banner() {
    echo -e "${CYAN}"
    echo "╔═══════════════════════════════════════════════════════════════╗"
    echo "║                                                               ║"
    echo "║   ███╗   ███╗███████╗ ██████╗ █████╗ ███╗   ██╗██╗ ██████╗   ║"
    echo "║   ████╗ ████║██╔════╝██╔════╝██╔══██╗████╗  ██║██║██╔════╝   ║"
    echo "║   ██╔████╔██║█████╗  ██║     ███████║██╔██╗ ██║██║██║        ║"
    echo "║   ██║╚██╔╝██║██╔══╝  ██║     ██╔══██║██║╚██╗██║██║██║        ║"
    echo "║   ██║ ╚═╝ ██║███████╗╚██████╗██║  ██║██║ ╚████║██║╚██████╗   ║"
    echo "║   ╚═╝     ╚═╝╚══════╝ ╚═════╝╚═╝  ╚═╝╚═╝  ╚═══╝╚═╝ ╚═════╝   ║"
    echo "║                                                               ║"
    echo "║            Video Verification Platform                        ║"
    echo "║                                                               ║"
    echo "╚═══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

# Afișează ajutorul
show_help() {
    show_banner
    echo -e "${YELLOW}Utilizare:${NC} ./manage.sh [comandă] [opțiuni]"
    echo ""
    echo -e "${YELLOW}Comenzi de dezvoltare:${NC}"
    echo "  dev              Pornește backend și frontend în mod dezvoltare"
    echo "  dev:backend      Pornește doar backend-ul (FastAPI)"
    echo "  dev:frontend     Pornește doar frontend-ul (Next.js)"
    echo ""
    echo -e "${YELLOW}Comenzi Docker:${NC}"
    echo "  docker:up        Pornește aplicația cu Docker Compose"
    echo "  docker:down      Oprește containerele Docker"
    echo "  docker:build     Rebuild și pornește containerele"
    echo "  docker:logs      Afișează log-urile (urmărire în timp real)"
    echo "  docker:restart   Repornește containerele"
    echo ""
    echo -e "${YELLOW}Comenzi bază de date:${NC}"
    echo "  migrate          Rulează migrațiile Alembic"
    echo "  migrate:new      Creează o nouă migrație (necesită mesaj)"
    echo "  migrate:down     Revine la migrația anterioară"
    echo ""
    echo -e "${YELLOW}Comenzi de setup:${NC}"
    echo "  install          Instalează toate dependențele"
    echo "  install:backend  Instalează dependențele backend"
    echo "  install:frontend Instalează dependențele frontend"
    echo "  setup            Setup complet (install + migrate)"
    echo ""
    echo -e "${YELLOW}Comenzi utilitare:${NC}"
    echo "  clean            Curăță fișierele temporare și cache"
    echo "  status           Verifică statusul serviciilor"
    echo "  logs             Afișează ultimele log-uri"
    echo "  help             Afișează acest mesaj"
    echo ""
    echo -e "${YELLOW}Exemple:${NC}"
    echo "  ./manage.sh dev                    # Dezvoltare locală"
    echo "  ./manage.sh docker:up              # Producție cu Docker"
    echo "  ./manage.sh migrate:new 'add_field' # Nouă migrație"
    echo ""
}

#===============================================================================
# Funcții de verificare
#===============================================================================

# Verifică cerințele sistemului
check_requirements() {
    info "Verificare cerințe sistem..."
    
    local missing=()
    
    if ! command_exists python3; then
        missing+=("python3")
    fi
    
    if ! command_exists node; then
        missing+=("node")
    fi
    
    if ! command_exists npm; then
        missing+=("npm")
    fi
    
    if [ ${#missing[@]} -gt 0 ]; then
        error "Lipsesc următoarele programe: ${missing[*]}"
        echo "Instalați-le înainte de a continua."
        exit 1
    fi
    
    success "Toate cerințele sunt îndeplinite"
}

# Verifică dacă Docker este instalat și rulează
check_docker() {
    if ! command_exists docker; then
        error "Docker nu este instalat"
        exit 1
    fi
    
    if ! docker info >/dev/null 2>&1; then
        error "Docker daemon nu rulează"
        exit 1
    fi
    
    if ! command_exists docker-compose && ! docker compose version >/dev/null 2>&1; then
        error "Docker Compose nu este instalat"
        exit 1
    fi
    
    success "Docker este disponibil"
}

# Verifică dacă virtual environment există
check_venv() {
    if [ ! -d "$BACKEND_DIR/venv" ]; then
        warn "Virtual environment nu există. Creez unul nou..."
        cd "$BACKEND_DIR"
        
        # Preferă Python 3.12 sau 3.11 (versiuni stabile)
        if command_exists python3.12; then
            python3.12 -m venv venv
        elif command_exists python3.11; then
            python3.11 -m venv venv
        elif [ -f /opt/homebrew/bin/python3.12 ]; then
            /opt/homebrew/bin/python3.12 -m venv venv
        else
            python3 -m venv venv
        fi
        
        success "Virtual environment creat"
    fi
}

#===============================================================================
# Funcții de instalare
#===============================================================================

# Instalează dependențele backend
install_backend() {
    info "Instalare dependențe backend..."
    
    check_venv
    
    cd "$BACKEND_DIR"
    source venv/bin/activate
    pip install --upgrade pip
    pip install -r requirements.txt
    
    success "Dependențe backend instalate"
}

# Instalează dependențele frontend
install_frontend() {
    info "Instalare dependențe frontend..."
    
    cd "$FRONTEND_DIR"
    npm install
    
    success "Dependențe frontend instalate"
}

# Instalează toate dependențele
install_all() {
    info "Instalare toate dependențele..."
    install_backend
    install_frontend
    success "Toate dependențele au fost instalate"
}

#===============================================================================
# Funcții de dezvoltare
#===============================================================================

# Pornește backend-ul în mod dezvoltare
start_backend() {
    info "Pornire backend (FastAPI)..."
    
    check_venv
    
    cd "$BACKEND_DIR"
    source venv/bin/activate
    
    # Creează directorul uploads dacă nu există
    mkdir -p uploads/videos
    
    echo -e "${GREEN}Backend rulează la: ${CYAN}http://localhost:8000${NC}"
    echo -e "${GREEN}API Docs: ${CYAN}http://localhost:8000/docs${NC}"
    echo ""
    
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
}

# Pornește frontend-ul în mod dezvoltare
start_frontend() {
    info "Pornire frontend (Next.js)..."
    
    cd "$FRONTEND_DIR"
    
    echo -e "${GREEN}Frontend rulează la: ${CYAN}http://localhost:3000${NC}"
    echo ""
    
    npm run dev
}

# Pornește ambele în paralel
start_dev() {
    info "Pornire mediu de dezvoltare..."
    
    check_requirements
    
    # Verifică dacă dependențele sunt instalate
    if [ ! -d "$BACKEND_DIR/venv" ] || [ ! -d "$FRONTEND_DIR/node_modules" ]; then
        warn "Dependențele nu sunt instalate. Rulez instalarea..."
        install_all
    fi
    
    echo ""
    echo -e "${YELLOW}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  Aplicația pornește...${NC}"
    echo ""
    echo -e "  Backend:  ${CYAN}http://localhost:8000${NC}"
    echo -e "  Frontend: ${CYAN}http://localhost:3000${NC}"
    echo -e "  API Docs: ${CYAN}http://localhost:8000/docs${NC}"
    echo ""
    echo -e "  Admin:    ${CYAN}http://localhost:3000/admin${NC}"
    echo -e "  Login:    admin@mecanicii.ro / admin123"
    echo ""
    echo -e "${YELLOW}═══════════════════════════════════════════════════════════════${NC}"
    echo ""
    echo -e "${YELLOW}Apasă Ctrl+C pentru a opri${NC}"
    echo ""
    
    # Pornește backend în background
    cd "$BACKEND_DIR"
    source venv/bin/activate
    mkdir -p uploads/videos
    uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
    BACKEND_PID=$!
    
    # Așteaptă puțin pentru backend
    sleep 2
    
    # Pornește frontend
    cd "$FRONTEND_DIR"
    npm run dev &
    FRONTEND_PID=$!
    
    # Funcție de cleanup la exit
    cleanup() {
        echo ""
        info "Oprire servicii..."
        kill $BACKEND_PID 2>/dev/null || true
        kill $FRONTEND_PID 2>/dev/null || true
        success "Servicii oprite"
        exit 0
    }
    
    trap cleanup SIGINT SIGTERM
    
    # Așteaptă procesele
    wait
}

#===============================================================================
# Funcții Docker
#===============================================================================

# Docker Compose command (compatibil cu versiuni vechi și noi)
docker_compose() {
    if docker compose version >/dev/null 2>&1; then
        docker compose "$@"
    else
        docker-compose "$@"
    fi
}

# Pornește cu Docker
docker_up() {
    info "Pornire cu Docker Compose..."
    check_docker
    
    cd "$PROJECT_ROOT"
    docker_compose up -d
    
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  Aplicația rulează în Docker!${NC}"
    echo ""
    echo -e "  Backend:  ${CYAN}http://localhost:8000${NC}"
    echo -e "  Frontend: ${CYAN}http://localhost:3000${NC}"
    echo ""
    echo -e "  Pentru log-uri: ${YELLOW}./manage.sh docker:logs${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
}

# Oprește Docker
docker_down() {
    info "Oprire containere Docker..."
    check_docker
    
    cd "$PROJECT_ROOT"
    docker_compose down
    
    success "Containerele au fost oprite"
}

# Rebuild Docker
docker_build() {
    info "Rebuild și pornire Docker..."
    check_docker
    
    cd "$PROJECT_ROOT"
    docker_compose down
    docker_compose build --no-cache
    docker_compose up -d
    
    success "Rebuild complet"
}

# Afișează log-uri Docker
docker_logs() {
    check_docker
    
    cd "$PROJECT_ROOT"
    docker_compose logs -f
}

# Repornește Docker
docker_restart() {
    info "Repornire containere Docker..."
    check_docker
    
    cd "$PROJECT_ROOT"
    docker_compose restart
    
    success "Containerele au fost repornite"
}

#===============================================================================
# Funcții bază de date
#===============================================================================

# Rulează migrațiile
run_migrations() {
    info "Rulare migrații bază de date..."
    
    check_venv
    
    cd "$BACKEND_DIR"
    source venv/bin/activate
    
    alembic upgrade head
    
    success "Migrațiile au fost aplicate"
}

# Creează o nouă migrație
create_migration() {
    local message="$1"
    
    if [ -z "$message" ]; then
        error "Specificați un mesaj pentru migrație"
        echo "Exemplu: ./manage.sh migrate:new 'add user table'"
        exit 1
    fi
    
    info "Creare migrație nouă: $message"
    
    check_venv
    
    cd "$BACKEND_DIR"
    source venv/bin/activate
    
    alembic revision --autogenerate -m "$message"
    
    success "Migrație creată"
}

# Revine la migrația anterioară
migrate_down() {
    info "Revenire la migrația anterioară..."
    
    check_venv
    
    cd "$BACKEND_DIR"
    source venv/bin/activate
    
    alembic downgrade -1
    
    success "Revenire efectuată"
}

#===============================================================================
# Funcții utilitare
#===============================================================================

# Setup complet
full_setup() {
    show_banner
    info "Setup complet al aplicației..."
    
    check_requirements
    install_all
    
    # Creează fișierele .env dacă nu există
    if [ ! -f "$BACKEND_DIR/.env" ]; then
        warn "Fișierul backend/.env nu există. Copiez din exemplu..."
        cp "$BACKEND_DIR/env.example" "$BACKEND_DIR/.env"
        echo -e "${YELLOW}IMPORTANT: Editați backend/.env cu setările voastre!${NC}"
    fi
    
    if [ ! -f "$FRONTEND_DIR/.env.local" ]; then
        warn "Fișierul frontend/.env.local nu există. Copiez din exemplu..."
        cp "$FRONTEND_DIR/env.example" "$FRONTEND_DIR/.env.local"
    fi
    
    # Rulează migrațiile
    run_migrations
    
    echo ""
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
    echo -e "${GREEN}  Setup complet!${NC}"
    echo ""
    echo -e "  Pornește aplicația cu: ${CYAN}./manage.sh dev${NC}"
    echo ""
    echo -e "  Credențiale admin:"
    echo -e "    Email:    ${CYAN}admin@mecanicii.ro${NC}"
    echo -e "    Parolă:   ${CYAN}admin123${NC}"
    echo -e "${GREEN}═══════════════════════════════════════════════════════════════${NC}"
}

# Curățare
clean() {
    info "Curățare fișiere temporare..."
    
    # Backend
    cd "$BACKEND_DIR"
    find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
    find . -type f -name "*.pyc" -delete 2>/dev/null || true
    find . -type f -name "*.pyo" -delete 2>/dev/null || true
    rm -rf .pytest_cache .mypy_cache .coverage htmlcov 2>/dev/null || true
    
    # Frontend
    cd "$FRONTEND_DIR"
    rm -rf .next out 2>/dev/null || true
    
    success "Fișiere temporare curățate"
}

# Verifică statusul
check_status() {
    info "Verificare status servicii..."
    echo ""
    
    # Backend
    if curl -s http://localhost:8000/health >/dev/null 2>&1; then
        echo -e "  Backend:  ${GREEN}●${NC} Rulează (http://localhost:8000)"
    else
        echo -e "  Backend:  ${RED}●${NC} Oprit"
    fi
    
    # Frontend
    if curl -s http://localhost:3000 >/dev/null 2>&1; then
        echo -e "  Frontend: ${GREEN}●${NC} Rulează (http://localhost:3000)"
    else
        echo -e "  Frontend: ${RED}●${NC} Oprit"
    fi
    
    # Docker
    if docker ps 2>/dev/null | grep -q mecanicii; then
        echo -e "  Docker:   ${GREEN}●${NC} Containere active"
    else
        echo -e "  Docker:   ${YELLOW}●${NC} Fără containere"
    fi
    
    echo ""
}

#===============================================================================
# Main - Procesare comenzi
#===============================================================================

# Dacă nu există argument, afișează help
if [ $# -eq 0 ]; then
    show_help
    exit 0
fi

# Procesează comanda
case "$1" in
    # Dezvoltare
    dev)
        start_dev
        ;;
    dev:backend)
        start_backend
        ;;
    dev:frontend)
        start_frontend
        ;;
    
    # Docker
    docker:up)
        docker_up
        ;;
    docker:down)
        docker_down
        ;;
    docker:build)
        docker_build
        ;;
    docker:logs)
        docker_logs
        ;;
    docker:restart)
        docker_restart
        ;;
    
    # Bază de date
    migrate)
        run_migrations
        ;;
    migrate:new)
        create_migration "$2"
        ;;
    migrate:down)
        migrate_down
        ;;
    
    # Instalare
    install)
        install_all
        ;;
    install:backend)
        install_backend
        ;;
    install:frontend)
        install_frontend
        ;;
    setup)
        full_setup
        ;;
    
    # Utilitare
    clean)
        clean
        ;;
    status)
        check_status
        ;;
    help|--help|-h)
        show_help
        ;;
    
    *)
        error "Comandă necunoscută: $1"
        echo ""
        echo "Rulați './manage.sh help' pentru lista de comenzi"
        exit 1
        ;;
esac
