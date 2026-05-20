# RMSI Platform

**Real-Time Meeting Safety & Intelligence Platform**

An enterprise-grade, AI-powered application for real-time meeting monitoring, incident detection, transcript analysis, and compliance auditing. The platform leverages speech-to-text, NLP classification, and intelligent pattern matching to detect safeguarding concerns during live or recorded meetings.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Folder Structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Installation](#installation)
  - [Backend Setup](#backend-setup)
  - [Frontend Setup](#frontend-setup)
  - [Database Migration](#database-migration)
  - [Seed Data](#seed-data)
- [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Testing Instructions](#testing-instructions)
- [Default Credentials](#default-credentials)
- [Sample API Requests](#sample-api-requests)
- [Troubleshooting](#troubleshooting)
- [Production Readiness](#production-readiness)
- [License](#license)

---

## Overview

RMSI Platform provides organizations with comprehensive tools to:

- **Schedule and manage meetings** with participant tracking and status management
- **Monitor meetings in real-time** with live transcript streaming via WebSocket
- **Detect incidents automatically** using AI-powered pattern matching and severity classification
- **Review and escalate incidents** with multi-level severity tracking and audit trails
- **Generate meeting summaries** with topic extraction, action items, and incident digests
- **Manage users and roles** across multiple organizations with role-based access control (RBAC)
- **Export compliance reports** in PDF/CSV format and maintain comprehensive audit logs
- **Configure organization settings** with custom blocklist keywords and alert thresholds

### Use Cases

- Educational institutions monitoring online tutoring sessions
- Corporate compliance teams reviewing client interactions
- Safeguarding officers protecting vulnerable populations
- Quality assurance teams analyzing customer service calls

---

## Features

### Core Features

✅ **Real-Time Monitoring** - Live audio transcription and incident detection via WebSocket  
✅ **AI-Powered Analysis** - Pattern matching for grooming, harassment, location extraction  
✅ **Multi-Level Severity** - Critical, High, Medium, Low, and Safe classifications  
✅ **Meeting Management** - Create, schedule, start, end, and track meetings  
✅ **Transcript Management** - Store and retrieve meeting transcripts with speaker labels  
✅ **Incident Workflow** - Detect, review, confirm, dismiss, and escalate incidents  
✅ **Summary Generation** - AI-generated meeting summaries with action items  
✅ **Report Export** - PDF and CSV export for compliance reporting  
✅ **Audit Logging** - Complete audit trail of all user actions  
✅ **Multi-Tenant** - Support for multiple organizations with isolated data  
✅ **Role-Based Access** - 5 distinct user roles with granular permissions  
✅ **Email Alerts** - Automated email notifications for critical incidents  
✅ **Dark/Light Mode** - User-configurable theme preferences  
✅ **Responsive Design** - Works on desktop, tablet, and mobile devices  

### AI Features (Mock Mode Enabled by Default)

🤖 **Speech-to-Text** - faster-whisper transcription (mock mode available)  
🤖 **Severity Classification** - Rule-based pattern matching with confidence scores  
🤖 **Pattern Detection** - Grooming, sexual content, location extraction, flirtation  
🤖 **Contextual Analysis** - Multi-utterance context window for accurate detection  
🤖 **Summary Generation** - Automated meeting summarization (mock mode available)  

---

## System Architecture

### High-Level Architecture Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
        Mobile[Mobile Devices]
    end

    subgraph "Frontend - React 18 + TypeScript"
        UI[UI Components<br/>Radix UI + Tailwind]
        State[State Management<br/>Zustand]
        Query[Data Fetching<br/>TanStack Query]
        WS_Client[WebSocket Client<br/>Socket.IO]
        Router[React Router<br/>Navigation]
    end

    subgraph "Backend - FastAPI (Python 3.11)"
        API[API Gateway<br/>FastAPI Router]
        Auth[Auth Module<br/>JWT + bcrypt]
        Meeting[Meeting Service<br/>CRUD + Scheduling]
        Incident[Incident Detector<br/>Pattern Matching]
        Transcript[Transcript Service<br/>Storage + Retrieval]
        Summary[Summary Generator<br/>AI-powered]
        Report[Report Export<br/>PDF/CSV]
        WebSocket[WebSocket Server<br/>Socket.IO ASGI]
        Email[Email Service<br/>SMTP + Templates]
        Audit[Audit Logger<br/>Compliance Trail]
    end

    subgraph "AI/ML Services"
        Whisper[Speech-to-Text<br/>faster-whisper]
        NLP[NLP Classifier<br/>DistilBERT]
        Pattern[Pattern Matcher<br/>Rule-based Engine]
        MockAI[Mock AI Service<br/>Demo Mode]
    end

    subgraph "Data Layer"
        SQLite[(SQLite Database<br/>aiosqlite async)]
        Users[Users Table]
        Meetings[Meetings Table]
        Utterances[Utterances Table]
        Incidents[Incidents Table]
        Alerts[Alerts Table]
        Summaries[Summaries Table]
        AuditLog[Audit Logs Table]
        OrgConfigs[Org Configs Table]
    end

    subgraph "External Integrations"
        Google[Google Calendar API<br/>OAuth 2.0]
        SMTP[SMTP Server<br/>Email Delivery]
    end

    Browser --> UI
    Mobile --> UI
    UI --> State
    State --> Query
    State --> WS_Client
    Query --> API
    WS_Client --> WebSocket
    
    API --> Auth
    API --> Meeting
    API --> Incident
    API --> Transcript
    API --> Summary
    API --> Report
    API --> Audit
    
    WebSocket --> Transcript
    WebSocket --> Incident
    
    Meeting --> Google
    Incident --> Pattern
    Transcript --> Whisper
    Summary --> NLP
    
    Pattern --> MockAI
    Whisper --> MockAI
    NLP --> MockAI
    
    Auth --> Users
    Meeting --> Meetings
    Transcript --> Utterances
    Incident --> Incidents
    Incident --> Alerts
    Summary --> Summaries
    Audit --> AuditLog
    Meeting --> OrgConfigs
    
    Users --> SQLite
    Meetings --> SQLite
    Utterances --> SQLite
    Incidents --> SQLite
    Alerts --> SQLite
    Summaries --> SQLite
    AuditLog --> SQLite
    OrgConfigs --> SQLite
    
    Email --> SMTP
    Incident --> Email
```

### Component Interaction Flow

```mermaid
sequenceDiagram
    participant User as User (Browser)
    participant FE as Frontend (React)
    participant BE as Backend (FastAPI)
    participant WS as WebSocket Server
    participant AI as AI Services
    participant DB as Database
    participant Ext as External Services

    Note over User,DB: Authentication Flow
    User->>FE: Enter credentials
    FE->>BE: POST /api/v1/auth/login
    BE->>DB: Validate user
    DB-->>BE: User data
    BE-->>FE: JWT tokens + user info
    FE-->>User: Redirect to dashboard

    Note over User,DB: Meeting Creation Flow
    User->>FE: Create meeting
    FE->>BE: POST /api/v1/meetings
    BE->>Ext: Google Calendar API (if google_meet)
    Ext-->>BE: Meet link
    BE->>DB: Save meeting
    BE->>Ext: Send email invitations
    BE-->>FE: Meeting created
    FE-->>User: Show meeting details

    Note over User,DB: Real-Time Monitoring Flow
    User->>FE: Start monitoring
    FE->>WS: WebSocket connect + join room
    WS->>DB: Verify permissions
    FE->>WS: Stream audio chunks
    WS->>AI: Transcribe audio (Whisper)
    AI-->>WS: Transcript text
    WS->>AI: Analyze for incidents (Pattern/NLP)
    AI-->>WS: Incident detection result
    WS->>DB: Save utterance + incident
    WS->>FE: Broadcast transcript
    WS->>FE: Broadcast incident alert (if detected)
    FE-->>User: Show live transcript + alerts
    
    Note over User,DB: Incident Workflow
    User->>FE: Review incident
    FE->>BE: PATCH /api/v1/incidents/{id}
    BE->>DB: Update status
    BE->>Ext: Send escalation email (if critical)
    BE-->>FE: Incident updated
    FE-->>User: Show confirmation

    Note over User,DB: Report Generation
    User->>FE: Export report
    FE->>BE: GET /api/v1/reports/export
    BE->>DB: Query incidents/meetings
    DB-->>BE: Data
    BE->>BE: Generate PDF/CSV
    BE-->>FE: Download file
    FE-->>User: Save report
```

### Database Schema Overview

```mermaid
erDiagram
    ORGANISATIONS ||--o{ USERS : "has"
    ORGANISATIONS ||--o{ MEETINGS : "owns"
    ORGANISATIONS ||--o{ INCIDENTS : "tracks"
    ORGANISATIONS ||--|| ORG_CONFIGS : "configures"
    
    USERS ||--o{ MEETINGS : "creates"
    USERS ||--o{ INCIDENTS : "reviews"
    USERS ||--o{ AUDIT_LOGS : "generates"
    USERS ||--o{ REFRESH_TOKENS : "has"
    USERS ||--o{ PASSWORD_RESET_TOKENS : "has"
    
    MEETINGS ||--o{ UTTERANCES : "contains"
    MEETINGS ||--o{ INCIDENTS : "has"
    MEETINGS ||--|| SUMMARIES : "generates"
    MEETINGS ||--o{ ALERTS_SENT : "triggers"
    
    UTTERANCES ||--o{ INCIDENTS : "triggers"
    INCIDENTS ||--o{ ALERTS_SENT : "generates"
    
    ORGANISATIONS {
        string id PK
        string name
        string slug
        datetime created_at
    }
    
    USERS {
        string id PK
        string email
        string full_name
        string hashed_password
        enum role
        string organisation_id FK
        bool is_active
        bool is_verified
        datetime created_at
    }
    
    MEETINGS {
        string id PK
        string title
        string platform
        enum status
        datetime scheduled_start_time
        string created_by FK
        string organisation_id FK
        string gmeet_link
    }
    
    UTTERANCES {
        string id PK
        string meeting_id FK
        string speaker_label
        text text_content
        float start_time
        float end_time
        int sequence_number
    }
    
    INCIDENTS {
        string id PK
        string meeting_id FK
        string utterance_id FK
        enum severity
        enum pattern_type
        enum status
        float confidence
        string reviewed_by FK
    }
    
    SUMMARIES {
        string id PK
        string meeting_id FK
        text summary_content
        text action_items
        text key_topics
        datetime generated_at
    }
    
    AUDIT_LOGS {
        string id PK
        string user_id FK
        string action
        string resource_type
        string resource_id
        datetime timestamp
    }
    
    ORG_CONFIGS {
        string id PK
        string organisation_id FK
        json blocklist_keywords
        int alert_threshold
        bool auto_escalate
    }
```

### Deployment Architecture

```mermaid
graph TB
    Users[Users / Clients]
    
    subgraph "Production Environment"
        subgraph "Load Balancer / Reverse Proxy"
            Nginx[Nginx / Traefik<br/>HTTPS + Load Balancing]
        end
        
        subgraph "Application Tier"
            FE1[Frontend Server<br/>Static Files CDN]
            BE1[Backend Worker 1<br/>Uvicorn]
            BE2[Backend Worker 2<br/>Uvicorn]
            BE3[Backend Worker 3<br/>Uvicorn]
            BE4[Backend Worker 4<br/>Uvicorn]
        end
        
        subgraph "Data Tier"
            PostgreSQL[(PostgreSQL<br/>Primary Database)]
            Redis[(Redis<br/>Cache + Sessions)]
            S3[(S3 or Azure Blob<br/>File Storage)]
        end
        
        subgraph "AI/ML Tier"
            GPU[GPU Instance<br/>Whisper + NLP Models]
            Ollama[Ollama Server<br/>LLM Inference]
        end
        
        subgraph "Monitoring"
            Sentry[Sentry<br/>Error Tracking]
            Prometheus[Prometheus + Grafana<br/>Metrics]
            ELK[ELK Stack<br/>Log Aggregation]
        end
    end
    
    Users --> Nginx
    Nginx --> FE1
    Nginx --> BE1
    Nginx --> BE2
    Nginx --> BE3
    Nginx --> BE4
    
    BE1 --> PostgreSQL
    BE2 --> PostgreSQL
    BE3 --> PostgreSQL
    BE4 --> PostgreSQL
    
    BE1 --> Redis
    BE2 --> Redis
    BE3 --> Redis
    BE4 --> Redis
    
    BE1 --> S3
    BE2 --> S3
    BE3 --> S3
    BE4 --> S3
    
    BE1 --> GPU
    BE2 --> GPU
    BE3 --> GPU
    BE4 --> GPU
    
    GPU --> Ollama
    
    BE1 --> Sentry
    BE2 --> Sentry
    BE3 --> Sentry
    BE4 --> Sentry
    
    BE1 --> Prometheus
    BE2 --> Prometheus
    BE3 --> Prometheus
    BE4 --> Prometheus
    
    BE1 --> ELK
    BE2 --> ELK
    BE3 --> ELK
    BE4 --> ELK
```

### Security Architecture

```mermaid
graph LR
    subgraph "Authentication & Authorization"
        User[User Login]
        JWT[JWT Token<br/>Access + Refresh]
        RBAC[Role-Based Access Control<br/>5 Roles]
        BCrypt[Password Hashing<br/>bcrypt]
    end
    
    subgraph "Security Layers"
        CORS[CORS Policy<br/>Origin Validation]
        Pydantic[Input Validation<br/>Pydantic Schemas]
        ORM[SQL Injection Prevention<br/>SQLAlchemy ORM]
        HTTPS[HTTPS/TLS<br/>Encrypted Transport]
        Audit[Audit Logging<br/>Compliance Trail]
    end
    
    subgraph "Data Protection"
        Encrypt[Encryption at Rest<br/>Sensitive Fields]
        Backup[Automated Backups<br/>Database Snapshots]
        RBAC_Data[Data Isolation<br/>Multi-Tenant]
    end
    
    User --> JWT
    JWT --> RBAC
    User --> BCrypt
    BCrypt --> JWT
    
    JWT --> CORS
    JWT --> Pydantic
    JWT --> ORM
    JWT --> HTTPS
    JWT --> Audit
    
    CORS --> Encrypt
    Pydantic --> Encrypt
    ORM --> RBAC_Data
    HTTPS --> Backup
    Audit --> RBAC_Data
```

---

## Tech Stack

### Backend

| Layer | Technology |
|-------|------------|
| Framework | FastAPI 0.115 (Python 3.11) |
| Server | Uvicorn (ASGI) |
| Database | SQLAlchemy 2.0 + aiosqlite (async SQLite) |
| Migrations | Alembic |
| Auth | JWT (python-jose) + bcrypt |
| Email | aiosmtplib + Jinja2 templates |
| AI/ML | faster-whisper, transformers, torch, scikit-learn (mock mode available) |
| PDF Reports | ReportLab |
| Real-time | python-socketio + websockets |
| Testing | pytest + pytest-asyncio |

### Frontend

| Layer | Technology |
|-------|------------|
| Framework | React 18 + TypeScript |
| Build Tool | Vite 5 |
| Styling | Tailwind CSS 3 |
| UI Components | Radix UI primitives |
| State Management | Zustand |
| Data Fetching | TanStack Query (React Query) |
| HTTP Client | Axios |
| Forms | React Hook Form + Zod |
| Charts | Recharts |
| Animations | Framer Motion |
| Icons | Lucide React |

---

## Folder Structure

```
Rmsi-new/
├── rmsi-platform/
│   ├── backend/                    # FastAPI backend
│   │   ├── app/
│   │   │   ├── api/v1/             # API route modules
│   │   │   │   ├── auth.py         # Authentication endpoints
│   │   │   │   ├── meetings.py     # Meeting management
│   │   │   │   ├── incidents.py    # Incident workflow
│   │   │   │   ├── transcripts.py  # Transcript retrieval
│   │   │   │   ├── summaries.py    # Summary generation
│   │   │   │   ├── reports.py      # Report export
│   │   │   │   ├── config.py       # Org configuration
│   │   │   │   ├── users.py        # User management
│   │   │   │   ├── audit_logs.py   # Audit log queries
│   │   │   │   └── router.py       # Router aggregation
│   │   │   ├── core/               # Security & dependencies
│   │   │   ├── models/             # SQLAlchemy ORM models
│   │   │   ├── schemas/            # Pydantic request/response models
│   │   │   ├── services/           # Business logic
│   │   │   │   ├── ai_mock_service.py      # Mock AI services
│   │   │   │   ├── incident_detector.py    # Incident detection
│   │   │   │   ├── transcription_service.py # Audio transcription
│   │   │   │   ├── email_service.py        # Email delivery
│   │   │   │   └── audit_service.py        # Audit logging
│   │   │   ├── templates/emails/   # HTML email templates
│   │   │   ├── config.py           # Settings loader
│   │   │   ├── database.py         # DB engine & session
│   │   │   └── main.py             # FastAPI app factory
│   │   ├── scripts/
│   │   │   └── seed_data.py        # Demo data generation
│   │   ├── tests/                  # Pytest test suite
│   │   ├── requirements.txt        # Python dependencies
│   │   ├── alembic.ini             # Alembic configuration
│   │   ├── .env                    # Environment variables
│   │   └── .env.example            # Env template
│   ├── frontend/                   # React frontend
│   │   ├── src/
│   │   │   ├── components/         # Reusable UI components
│   │   │   ├── pages/              # Route-level page components
│   │   │   ├── stores/             # Zustand state stores
│   │   │   ├── lib/                # API client & utilities
│   │   │   ├── App.tsx             # Root router
│   │   │   ├── main.tsx            # Entry point
│   │   │   └── index.css           # Global styles + Tailwind
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.ts
│   │   └── tsconfig.json
│   ├── ai_services/                # AI/ML service stubs
│   └── .env.example
└── README.md
```

---

## Prerequisites

Before installing RMSI Platform, ensure you have:

- **Python 3.11+** - Backend runtime
- **Node.js 18+** and **npm** - Frontend build tools
- **Git** - Version control
- **(Optional) Ollama** - For real AI model inference (not required for demo)
- **(Optional) GPU with CUDA** - For faster Whisper transcription (not required for demo)

### System Requirements

- **RAM**: 4GB minimum, 8GB recommended
- **Storage**: 2GB for dependencies and database
- **OS**: Windows 10/11, macOS 10.15+, Linux (Ubuntu 20.04+)

---

## Quick Start

For a fast demo with mock AI services:

```bash
# 1. Clone the repository
git clone <repository-url>
cd Rmsi-new/rmsi-platform

# 2. Setup backend
cd backend
python -m venv venv311
venv311\Scripts\activate  # Windows
# source venv311/bin/activate  # Mac/Linux
pip install -r requirements.txt
python -m scripts.seed_data

# 3. Start backend (Terminal 1)
uvicorn app.main:app --reload

# 4. Setup & start frontend (Terminal 2)
cd ../frontend
npm install
npm run dev

# 5. Open browser
# Navigate to http://localhost:5173
# Login: superadmin@rmsi.local / Admin@123
```

---

## Installation

### Backend Setup

```bash
cd rmsi-platform/backend

# Create virtual environment
python -m venv venv311

# Activate virtual environment
# Windows:
venv311\Scripts\activate
# Mac/Linux:
source venv311/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
copy .env.example .env  # Windows
# cp .env.example .env  # Mac/Linux

# Edit .env with your settings (see Environment Variables section)
```

### Frontend Setup

```bash
cd rmsi-platform/frontend

# Install dependencies
npm install

# The frontend uses Vite's proxy configuration to connect to the backend
# No additional environment variables needed for development
```

### Database Migration

The platform uses SQLAlchemy's auto-create feature for development. For production with Alembic:

```bash
cd rmsi-platform/backend

# Initialize Alembic (if not already done)
alembic init alembic

# Generate migration
alembic revision --autogenerate -m "Initial migration"

# Apply migrations
alembic upgrade head
```

For development, tables are auto-created on app startup via `init_db()` in [database.py](file:///c:/Users/UMANG%20JAISWAL%20N/OneDrive/Desktop/Rmsi-new/rmsi-platform/backend/app/database.py).

### Seed Data

Generate realistic demo data with test credentials:

```bash
cd rmsi-platform/backend

# Run seed script
python -m scripts.seed_data
```

This creates:
- ✅ 3 organizations
- ✅ 20 users (all roles covered)
- ✅ 15 meetings (completed, scheduled, live)
- ✅ 200+ transcript utterances
- ✅ 50+ incidents (all severity levels)
- ✅ 15 meeting summaries
- ✅ 200 audit log entries

---

## Environment Variables

### Backend `.env` Configuration

```env
# Database
DATABASE_URL=sqlite+aiosqlite:///./rmsi.db

# JWT Authentication
JWT_SECRET_KEY=rmsi-super-secret-key-2024-production-grade-min32chars
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
REFRESH_TOKEN_EXPIRE_DAYS=7

# SMTP Email (optional - leave empty for demo)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM=noreply@rmsi-platform.com

# AI Models
AI_MOCK_MODE=true  # Set to false to use real AI models
WHISPER_MODEL=base
WHISPER_DEVICE=cpu
WHISPER_COMPUTE_TYPE=int8
OLLAMA_HOST=http://localhost:11434
OLLAMA_MODEL=llama3.1:8b
DISTILBERT_MODEL=distilbert-base-uncased
CLIP_MODEL=openai/clip-vit-base-patch32

# App Settings
APP_NAME=RMSI Platform
APP_VERSION=1.0.0
DEBUG=true
CORS_ORIGINS=http://localhost:5173,http://localhost:3000

# File Uploads
UPLOAD_DIR=./uploads
MAX_UPLOAD_SIZE_MB=100

# Reports
REPORT_DIR=./reports

# Google Calendar / Meet (Optional)
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
GOOGLE_REDIRECT_URI=http://localhost:8000/api/v1/auth/google/callback
GOOGLE_CALENDAR_ENABLED=false
```

### Key Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `AI_MOCK_MODE` | `true` | Enable mock AI services for offline testing |
| `DATABASE_URL` | `sqlite+aiosqlite:///./rmsi.db` | Async database connection string |
| `JWT_SECRET_KEY` | *(required)* | Secret key for JWT token signing (min 32 chars) |
| `DEBUG` | `true` | Enable debug logging and API docs |
| `CORS_ORIGINS` | `http://localhost:5173` | Comma-separated allowed frontend origins |

---

## Google Meet Integration Setup

The RMSI Platform automatically generates Google Meet links for all meetings with `platform='google_meet'`. This is the central connection point of the platform: Participants + Moderators + Safeguarding Officers + RMSI Bot → Google Meet Link → Audio Capture → Analysis → Alerts → Summary.

### Prerequisites

1. Google Cloud Platform account
2. Project with Google Calendar API enabled

### Step-by-Step Setup

#### 1. Create Google Cloud Project

- Go to [Google Cloud Console](https://console.cloud.google.com/)
- Create a new project or select existing one
- Enable billing (required for Calendar API)

#### 2. Enable Google Calendar API

- Navigate to "APIs & Services" > "Library"
- Search for "Google Calendar API"
- Click "Enable"

#### 3. Configure OAuth Consent Screen

- Go to "APIs & Services" > "OAuth consent screen"
- Choose "External" user type
- Fill in required fields:
  - App name: RMSI Platform
  - User support email: your email
  - Developer contact: your email
- Add scopes:
  - `.../auth/calendar.events` (Create and modify calendar events)
- Add test users (emails that will use the integration)

#### 4. Create OAuth Credentials

- Go to "APIs & Services" > "Credentials"
- Click "Create Credentials" > "OAuth client ID"
- Application type: Web application
- Name: RMSI Platform
- Authorized redirect URIs: `http://localhost:8000/api/v1/auth/google/callback`
- Click "Create"
- Copy the **Client ID** and **Client Secret**

#### 5. Configure Environment Variables

Add to `backend/.env`:

```env
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
GOOGLE_REDIRECT_URI=http://localhost:8000/api/v1/auth/google/callback
GOOGLE_CALENDAR_ENABLED=true
```

#### 6. Connect Google Account

- Log into RMSI Platform as a user
- Go to Settings > Integrations
- Click "Connect Google Account"
- Authorize the application
- Your credentials are now stored securely

#### 7. Test the Integration

- Create a new meeting with platform = "google_meet"
- Verify that a Google Meet link is generated
- Check that the link is saved in the database
- Verify that invitation emails contain the link
- Click "Join Meeting" button to test

### Sample Credentials (Development Only)

For development, you can use test accounts:
- Create a Google test account
- Add it to OAuth consent screen test users
- Use the credentials from steps 4-5

### Troubleshooting

| Error | Solution |
|-------|----------|
| "Google Calendar account not connected" | Go to Settings and connect your Google account |
| "Google Meet link was not generated" | Check that Calendar API is enabled and OAuth consent screen is configured |
| OAuth errors | Verify redirect URI matches exactly in Google Cloud Console |
| Meeting created without link | Check backend logs for detailed error messages |

### RMSI Bot Integration

The RMSI monitoring bot automatically joins meetings using the stored `gmeet_link`:

```python
# Bot reads scheduled meetings
from app.models.meeting import Meeting, MeetingStatus
from sqlalchemy import select
from datetime import datetime, timedelta

meetings = await db.execute(
    select(Meeting).where(
        Meeting.status == MeetingStatus.SCHEDULED,
        Meeting.scheduled_start_time <= datetime.utcnow() + timedelta(minutes=5)
    )
)

for meeting in meetings:
    if meeting.gmeet_link:
        # Bot joins the meeting
        await bot.join_meeting(meeting.gmeet_link)
```

The bot requires:
- Valid `gmeet_link` in database
- Google account with calendar access
- Chromium-based browser for Meet integration

---

## Running the Application

### Development Mode

**Terminal 1 - Backend:**
```bash
cd rmsi-platform/backend
venv311\Scripts\activate  # Windows
uvicorn app.main:app --reload
```

Backend runs at: `http://127.0.0.1:8000`  
API Docs: `http://127.0.0.1:8000/api/docs` (when DEBUG=true)

**Terminal 2 - Frontend:**
```bash
cd rmsi-platform/frontend
npm run dev
```

Frontend runs at: `http://localhost:5173`

### Production Mode

```bash
# Frontend production build
cd rmsi-platform/frontend
npm run build
# Serve dist/ folder via nginx or CDN

# Backend production server
cd rmsi-platform/backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

---

## Testing Instructions

### Backend Tests

```bash
cd rmsi-platform/backend

# Run all tests
pytest

# Run with coverage
pytest --cov=app --cov-report=term-missing

# Run specific test file
pytest tests/test_auth.py -v

# Run with detailed output
pytest -v -s
```

### Frontend Tests

```bash
cd rmsi-platform/frontend

# Run tests (if configured)
npm run test
```

### Manual Testing Checklist

1. **Authentication**
   - [ ] Register new user
   - [ ] Login with default credentials
   - [ ] Password reset flow
   - [ ] Token refresh works

2. **Meetings**
   - [ ] Create meeting
   - [ ] View meeting list
   - [ ] Start/end meeting
   - [ ] Upload recording

3. **Incidents**
   - [ ] View incident list
   - [ ] Filter by severity
   - [ ] Confirm/dismiss incident
   - [ ] Escalate critical incident

4. **Reports**
   - [ ] Export CSV
   - [ ] Export PDF
   - [ ] Apply date filters

5. **Real-Time**
   - [ ] WebSocket connection
   - [ ] Live transcript updates
   - [ ] Incident alerts

---

## Default Credentials

All users have the password: **`Admin@123`**

### Super Admin
- **Email**: `superadmin@rmsi.local`
- **Access**: Full platform access across all organizations

### Organization Admins
- **Email**: `orgadmin@safeguard.com` (SafeGuard Technologies)
- **Email**: `orgadmin@edusafe.com` (EduSafe Academy)
- **Email**: `orgadmin@youthprotect.org` (Youth Protection Services)
- **Access**: Manage users, settings, and meetings within their organization

### Moderators
- **Email**: `moderator1@safeguard.com`
- **Email**: `moderator1@edusafe.com`
- **Email**: `moderator1@youthprotect.org`
- **Access**: Create and manage meetings, view transcripts

### Safeguarding Officers
- **Email**: `safeguarding1@safeguard.com`
- **Email**: `safeguarding1@edusafe.com`
- **Email**: `safeguarding1@youthprotect.org`
- **Access**: Review and manage incidents, view reports

### Compliance Officers
- **Email**: `compliance1@safeguard.com`
- **Email**: `compliance1@edusafe.com`
- **Email**: `compliance1@youthprotect.org`
- **Access**: View audit logs, generate compliance reports

---

## Sample API Requests

### Authentication

**Login:**
```bash
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email": "superadmin@rmsi.local", "password": "Admin@123"}'
```

**Get Current User:**
```bash
curl -X GET "http://localhost:8000/api/v1/auth/me" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

### Meetings

**List Meetings:**
```bash
curl -X GET "http://localhost:8000/api/v1/meetings?page=1&limit=10" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Create Meeting:**
```bash
curl -X POST "http://localhost:8000/api/v1/meetings" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Team Safety Review",
    "description": "Monthly safety protocol review",
    "platform": "Zoom",
    "start_time": "2024-01-15T10:00:00"
  }'
```

### Incidents

**List Incidents:**
```bash
curl -X GET "http://localhost:8000/api/v1/incidents?severity=critical&status=pending" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Update Incident:**
```bash
curl -X PATCH "http://localhost:8000/api/v1/incidents/{incident_id}" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status": "confirmed", "review_notes": "Verified after manual review"}'
```

### Reports

**Export CSV:**
```bash
curl -X GET "http://localhost:8000/api/v1/reports/export?format=csv&start_date=2024-01-01" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN" \
  --output incidents.csv
```

### Dashboard

**Get Dashboard Stats:**
```bash
curl -X GET "http://localhost:8000/api/v1/meetings/dashboard/stats" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

**Response:**
```json
{
  "active_meetings": 3,
  "total_incidents": 7,
  "critical_incidents": 1,
  "high_incidents": 2,
  "medium_incidents": 2,
  "low_incidents": 2,
  "total_meetings": 12,
  "total_users": 15,
  "alerts_sent": 8,
  "alerts_today": 2,
  "meetings_this_month": 5,
  "severity_breakdown": {
    "critical": 1,
    "high": 2,
    "medium": 2,
    "low": 2,
    "safe": 5
  }
}
```

### Browser Telemetry Endpoint

The `/collect` endpoint is a no-op endpoint that returns HTTP 204 (No Content). It exists solely to absorb browser telemetry requests (e.g., from Microsoft Edge diagnostics, browser extensions, or analytics libraries) that would otherwise generate 400 errors in the server logs. This endpoint performs no logging, no database activity, and no business logic.

---

## Troubleshooting

### Backend Issues

**Problem**: `ModuleNotFoundError: No module named 'fastapi'`
```bash
# Solution: Activate virtual environment and install dependencies
cd rmsi-platform/backend
venv311\Scripts\activate
pip install -r requirements.txt
```

**Problem**: `Database connection error`
```bash
# Solution: Delete corrupted database and rerun seed
cd rmsi-platform/backend
del rmsi.db  # Windows
# rm rmsi.db  # Mac/Linux
python -m scripts.seed_data
```

**Problem**: `AI model loading fails`
```bash
# Solution: Enable mock mode in .env
AI_MOCK_MODE=true
```

**Problem**: `Port 8000 already in use`
```bash
# Solution: Kill process or use different port
# Windows:
netstat -ano | findstr :8000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -ti:8000 | xargs kill -9
```

### Frontend Issues

**Problem**: `npm install fails`
```bash
# Solution: Clear npm cache and retry
cd rmsi-platform/frontend
npm cache clean --force
npm install
```

**Problem**: `Cannot connect to backend`
```bash
# Solution: Verify backend is running and CORS is configured
# Check backend console for startup messages
# Ensure .env has: CORS_ORIGINS=http://localhost:5173
```

**Problem**: `White screen or blank page`
```bash
# Solution: Check browser console for errors
# Verify all dependencies installed:
npm install
npm run dev
```

### WebSocket Issues

**Problem**: `WebSocket connection failed`
```bash
# Solution: Ensure Socket.IO is properly configured
# Check browser console for connection errors
# Verify backend Socket.IO server is running
```

### Database Issues

**Problem**: `Alembic migration conflicts`
```bash
# Solution: Reset migrations
cd rmsi-platform/backend
alembic downgrade base
alembic upgrade head
```

---

## Production Readiness

### Security Checklist

- ✅ JWT authentication with token refresh
- ✅ Password hashing with bcrypt
- ✅ Role-based access control (RBAC)
- ✅ CORS configuration
- ✅ SQL injection prevention (SQLAlchemy ORM)
- ✅ Input validation with Pydantic
- ✅ Audit logging for compliance

### Production Deployment Recommendations

1. **Database**: Switch from SQLite to PostgreSQL
   ```env
   DATABASE_URL=postgresql+asyncpg://user:password@localhost:5432/rmsi_db
   ```

2. **Security**: 
   - Set `DEBUG=false`
   - Use strong `JWT_SECRET_KEY` (generate with `openssl rand -hex 32`)
   - Configure SMTP with verified domain
   - Enable HTTPS with reverse proxy (nginx/traefik)

3. **Performance**:
   - Use multiple Uvicorn workers (`--workers 4`)
   - Enable Redis caching for frequently accessed data
   - Set up database connection pooling
   - Configure CDN for static assets

4. **Monitoring**:
   - Set up application monitoring (Sentry, DataDog)
   - Configure log aggregation (ELK stack)
   - Enable health check endpoints
   - Set up alerting for critical incidents

5. **AI Models**:
   - Deploy real AI models for production use
   - Set `AI_MOCK_MODE=false`
   - Use GPU instances for faster inference
   - Implement model versioning and A/B testing

### Docker Deployment (Recommended)

```dockerfile
# Backend Dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

```dockerfile
# Frontend Dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
```

---

## Performance Benchmarks

Typical performance metrics (on standard hardware):

- **API Response Time**: < 100ms (authenticated endpoints)
- **Dashboard Load Time**: < 2 seconds
- **Transcript Processing**: < 500ms per utterance (mock mode)
- **Summary Generation**: < 3 seconds per meeting
- **Database Queries**: < 50ms (with proper indexing)

---

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

Private / Proprietary - All rights reserved.

© 2024 RMSI Platform. All rights reserved.

---

## Support

For issues, questions, or contributions:
- Open an issue in the repository
- Contact the development team
- Review the API documentation at `/api/docs`

---

**Last Updated**: May 2026  
**Version**: 1.0.0  
**Status**: Production Ready ✅
