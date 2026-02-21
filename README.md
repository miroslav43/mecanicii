# Mecanicii - Video Verification Platform

A full-stack video verification platform for auto services. Mechanics can upload vehicle inspection videos and automatically send unique links to clients via SMS and WhatsApp.

## Features

- **Admin Panel**: Manage mechanics, clients, and video reports
- **Video Upload**: Drag-and-drop video upload with progress tracking
- **SMS & WhatsApp**: Automatic notifications via Twilio
- **Secure Links**: UUID-based video access (unguessable)
- **Contact Form**: Clients can send messages through the video page
- **Responsive Design**: Mobile-first, works on all devices

## Tech Stack

### Backend
- Python 3.11+
- FastAPI
- SQLAlchemy (async)
- PostgreSQL (Neon)
- JWT Authentication
- Twilio API

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- Axios

## Project Structure

```
Mecanicii/
├── backend/
│   ├── app/
│   │   ├── api/           # API route handlers
│   │   ├── core/          # Config, security, messaging
│   │   ├── models/        # SQLAlchemy models
│   │   ├── schemas/       # Pydantic schemas
│   │   └── services/      # Storage service
│   ├── migrations/        # Alembic migrations
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── app/           # Next.js pages
│   │   ├── components/    # React components
│   │   └── lib/           # Utilities, API client
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Quick Start

### Prerequisites

- Python 3.11+
- Node.js 20+
- PostgreSQL (or use Neon cloud)
- Twilio account (for SMS/WhatsApp)

### Opțiunea 1: Script de Management (Recomandat)

```bash
cd Mecanicii

# Setup complet (instalare + migrații)
./manage.sh setup

# Pornește aplicația în mod dezvoltare
./manage.sh dev
```

**Comenzi disponibile:**

```bash
./manage.sh help          # Afișează toate comenzile

# Dezvoltare
./manage.sh dev           # Pornește backend + frontend
./manage.sh dev:backend   # Doar backend
./manage.sh dev:frontend  # Doar frontend

# Docker
./manage.sh docker:up     # Pornește cu Docker
./manage.sh docker:down   # Oprește Docker
./manage.sh docker:logs   # Vezi log-uri

# Bază de date
./manage.sh migrate       # Rulează migrațiile
./manage.sh migrate:new "mesaj"  # Nouă migrație

# Utilitare
./manage.sh status        # Verifică statusul
./manage.sh clean         # Curăță cache
```

### Opțiunea 2: Makefile

```bash
make help     # Vezi comenzile
make setup    # Setup complet
make dev      # Dezvoltare
make up       # Docker up
make down     # Docker down
```

### Opțiunea 3: Manual Setup

#### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp env.example .env
# Edit .env with your settings

# Run database migrations
alembic upgrade head

# Start the server
uvicorn app.main:app --reload --port 8000
```

#### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env.local file
cp env.example .env.local
# Edit if needed

# Start development server
npm run dev
```

### Access the Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs

### Default Admin Credentials

- Email: `admin@mecanicii.ro`
- Password: `admin123`

> **Important**: Change these credentials in production!

## Environment Variables

### Backend (.env)

```env
# Database
DATABASE_URL=postgresql+asyncpg://user:pass@host/db?ssl=require

# Security
SECRET_KEY=your-super-secret-key-change-in-production

# Twilio (SMS + WhatsApp)
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890
TWILIO_WHATSAPP_NUMBER=+14155238886

# Frontend URL (for video links)
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Docker Deployment

```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## API Endpoints

### Authentication
- `POST /auth/login` - Login with email/password
- `POST /auth/refresh` - Refresh access token
- `GET /auth/me` - Get current user info

### Admin (requires authentication)
- `GET/POST /admin/mechanics` - List/create mechanics
- `GET/PATCH/DELETE /admin/mechanics/{id}` - Manage mechanic
- `GET/POST /admin/clients` - List/create clients
- `GET/PATCH/DELETE /admin/clients/{id}` - Manage client
- `GET /admin/videos` - List video reports
- `PATCH /admin/videos/{id}` - Update video (e.g., deactivate)

### Upload
- `POST /upload/video` - Upload video (multipart/form-data)
- `GET /upload/mechanic/{id}` - Get mechanic info for upload page

### Public Video
- `GET /video/{uuid}` - Get video report by UUID
- `POST /video/{uuid}/contact` - Submit contact message

## Color Palette

The application uses a consistent color scheme:

- **Primary (Turquoise)**: `#49AEC3`
- **Dark Background**: `#2F2F2F`
- **Darker Accent**: `#1F1F1F`
- **Light Gray**: `#F5F5F5`
- **White**: `#FFFFFF`

## Twilio Setup

1. Create account at [twilio.com](https://twilio.com)
2. Get Account SID and Auth Token from Console
3. Purchase a phone number for SMS
4. For WhatsApp:
   - Development: Use Twilio Sandbox
   - Production: Apply for WhatsApp Business API

## Security Features

- JWT tokens with short expiry (15 min access, 7 days refresh)
- Password hashing with bcrypt
- UUID4 for video links (cryptographically random)
- File type validation (MIME + extension)
- CORS protection
- SQL injection prevention via ORM

## License

Private - All rights reserved.

---

Built with care for Romanian auto services.
# Mecanicii
# mecanicii
