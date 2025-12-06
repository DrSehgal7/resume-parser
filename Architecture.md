# HR Resume Parser - System Architecture

## Overview

The HR Resume Parser is a full-stack web application that uses AI to automatically extract candidate information from resumes and manage document collection workflows.

## High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend - React"
        UI[User Interface]
        Dashboard[Dashboard Page]
        Profile[Profile Page]
        Components[Shared Components]
    end
    
    subgraph "Backend - Django"
        API[REST API]
        CandidateApp[Candidates App]
        AgentApp[Document Agent App]
    end
    
    subgraph "External Services"
        AI[Google Gemini AI]
        Email[Email Service]
    end
    
    subgraph "Database"
        DB[(PostgreSQL)]
    end
    
    UI --> API
    API --> CandidateApp
    API --> AgentApp
    AgentApp --> AI
    AgentApp --> Email
    CandidateApp --> DB
    AgentApp --> DB
```

## Technology Stack

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **File Upload**: react-dropzone
- **Styling**: CSS Variables (Pure Black Theme)
- **Build Tool**: Create React App

### Backend
- **Framework**: Django 5.0
- **API**: Django REST Framework
- **Database**: PostgreSQL
- **AI Integration**: LangChain + Google Gemini 2.5 Flash
- **File Storage**: Django FileField (local media)
- **Email**: Django Email Backend (Console/SMTP)

### Infrastructure
- **Development Server**: Django dev server (port 8000)
- **Frontend Dev Server**: React dev server (port 3000)
- **Database**: PostgreSQL (port 5432)

## System Components

### Frontend Structure

```
frontend/src/
├── pages/
│   ├── DashboardPage.tsx      # Main dashboard with upload & list
│   └── ProfilePage.tsx        # Candidate profile details
├── components/
│   ├── CandidateTable.tsx     # Table with delete functionality
│   ├── DragDropUploader.tsx   # Resume upload component
│   └── DocumentUploader.tsx   # Document submission component
├── services/
│   └── api.ts                 # API client functions
├── types/
│   └── Candidates.ts          # TypeScript interfaces
└── index.css                  # Global styles (pure black theme)
```

### Backend Structure

```
backend/
├── candidates/                 # Core candidate management
│   ├── models.py              # Candidate & DocumentRequestLog models
│   ├── views.py               # API ViewSet endpoints
│   └── serializers.py         # DRF serializers
├── document_agent/            # AI agent logic
│   ├── models.py              # Pydantic models for AI extraction
│   ├── services.py            # AI parsing & email generation
│   └── prompts.py             # AI prompt templates
└── candidate_parser/          # Django project settings
    ├── settings.py            # Configuration
    └── urls.py                # URL routing
```

## Data Models

### Database Models (Django)

**Candidate Model:**
```python
class Candidate(models.Model):
    name = CharField              # Extracted from resume
    email = EmailField            # Extracted from resume
    phone = CharField             # Extracted from resume
    resume = FileField            # Uploaded resume file
    extraction_status = CharField # PENDING/SUCCESS/FAILED
    extracted_data = JSONField    # Full AI extraction result
    pan_status = CharField        # NOT_REQUESTED/REQUESTED/SUBMITTED
    pan_document = FileField      # Uploaded PAN card
    aadhaar_status = CharField    # NOT_REQUESTED/REQUESTED/SUBMITTED
    aadhaar_document = FileField  # Uploaded Aadhaar card
    created_at = DateTimeField
    updated_at = DateTimeField
```

**DocumentRequestLog Model:**
```python
class DocumentRequestLog(models.Model):
    candidate = ForeignKey(Candidate)
    log_type = CharField          # EMAIL_DRAFT/EMAIL_SENT
    message_content = TextField   # Email content
    created_at = DateTimeField
```

### AI Extraction Models (Pydantic)

**CandidateProfile:**
```python
class CandidateProfile(BaseModel):
    name: str
    email: str
    phone: str
    work_experience: list[WorkExperience]
    skills: list[str]
    education: list[Education]
    confidence_score: float
```

**WorkExperience:**
```python
class WorkExperience(BaseModel):
    company: str
    title: str
    start_date: str
    end_date: str
    duration: Optional[str]
```

**Education:**
```python
class Education(BaseModel):
    degree: str
    institution: str
    field_of_study: str
    graduation_year: str
```

## API Endpoints

### Candidate Management

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/candidates/` | List all candidates |
| GET | `/api/candidates/{id}/` | Get candidate details |
| POST | `/api/candidates/upload/` | Upload resume & parse with AI |
| DELETE | `/api/candidates/{id}/` | Delete candidate |

### Document Requests

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/candidates/{id}/request-documents/` | Generate & send document request email |
| POST | `/api/candidates/{id}/submit-documents/` | Submit PAN/Aadhaar documents |

## Data Flow Diagrams

### Resume Upload & Parsing Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant AI as Gemini AI
    participant DB
    
    User->>Frontend: Upload Resume (PDF/DOCX)
    Frontend->>API: POST /api/candidates/upload/
    API->>API: Save resume file
    API->>AI: Extract candidate data
    AI-->>API: Structured JSON (name, email, work_experience, etc.)
    API->>DB: Save candidate with extracted_data
    DB-->>API: Candidate object
    API-->>Frontend: Candidate data
    Frontend-->>User: Show success & add to table
```

### Document Request Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant AI as Gemini AI
    participant Email
    participant DB
    
    User->>Frontend: Click "Request PAN"
    Frontend->>API: POST /api/candidates/{id}/request-documents/
    API->>AI: Generate personalized email
    AI-->>API: Email content
    API->>DB: Log email draft
    API->>Email: Send email to candidate
    Email-->>API: Success
    API->>DB: Update pan_status to REQUESTED
    API->>DB: Log email sent
    API-->>Frontend: Success message
    Frontend-->>User: Show confirmation
```

### Document Submission Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant DB
    
    User->>Frontend: Upload PAN & Aadhaar files
    Frontend->>API: POST /api/candidates/{id}/submit-documents/
    API->>API: Validate file types
    API->>DB: Save document files
    API->>DB: Update pan_status to SUBMITTED
    API->>DB: Update aadhaar_status to SUBMITTED
    DB-->>API: Updated candidate
    API-->>Frontend: Success response
    Frontend-->>User: Show success message
```

## AI Integration

### Resume Parsing

**Process:**
1. Extract text from PDF/DOCX using PyMuPDF/python-docx
2. Send text to Gemini AI with structured prompt
3. Use LangChain's PydanticOutputParser for JSON extraction
4. Validate against Pydantic models
5. Store in `extracted_data` JSON field

**Prompt Strategy:**
- System prompt defines extraction rules
- Human prompt provides resume text
- Format instructions ensure valid JSON
- Confidence score indicates extraction quality

### Email Generation

**Process:**
1. Use Gemini AI to generate personalized email
2. Provide candidate name and document type
3. AI creates professional, contextual message
4. Send via Django email backend

## Security Considerations

### Current Implementation
- CORS enabled for localhost:3000
- File upload validation (PDF, DOCX, images only)
- Django CSRF protection
- Database credentials in environment variables

### Production Recommendations
- [ ] Add authentication (JWT/OAuth)
- [ ] Implement rate limiting
- [ ] Use HTTPS
- [ ] Secure file storage (S3/Cloud Storage)
- [ ] Add input sanitization
- [ ] Implement API key rotation
- [ ] Add audit logging

## Deployment Architecture

### Development
```
┌─────────────────┐     ┌─────────────────┐
│  React Dev      │────▶│  Django Dev     │
│  localhost:3000 │     │  localhost:8000 │
└─────────────────┘     └────────┬────────┘
                                 │
                        ┌────────▼────────┐
                        │   PostgreSQL    │
                        │  localhost:5432 │
                        └─────────────────┘
```

### Production (Recommended)
```
┌──────────────┐
│   Nginx      │ (Static files + Reverse proxy)
└──────┬───────┘
       │
┌──────▼───────┐     ┌─────────────────┐
│  React Build │     │  Django + Gunicorn│
│  (Static)    │     │  (WSGI Server)   │
└──────────────┘     └────────┬────────┘
                              │
                     ┌────────▼────────┐
                     │  PostgreSQL     │
                     │  (Managed DB)   │
                     └─────────────────┘
```

## Key Features

### ✅ AI-Powered Resume Parsing
- Automatic extraction of candidate information
- Comprehensive work history with all companies
- Skills extraction (technical, soft, tools)
- Education details with institutions

### ✅ Document Management
- AI-generated personalized document requests
- Email sending to candidate's extracted email
- Document upload and validation
- Status tracking (NOT_REQUESTED → REQUESTED → SUBMITTED)

### ✅ Modern UI
- Pure black theme (#000000)
- Responsive design
- Real-time updates
- Drag-and-drop file upload

### ✅ Data Integrity
- Pydantic validation for AI outputs
- Django model validation
- File type validation
- Error handling and logging

## Performance Considerations

### Current Optimizations
- Efficient database queries
- File upload streaming
- React component memoization
- CSS variables for theming

### Scalability Recommendations
- [ ] Add Redis caching
- [ ] Implement background job queue (Celery)
- [ ] Use CDN for static files
- [ ] Database indexing on frequently queried fields
- [ ] API pagination for large datasets
- [ ] Implement lazy loading for candidate list

## Monitoring & Logging

### Current Logging
- Python logging for AI operations
- Django request logging
- Email send logging
- Error tracking in console

### Production Recommendations
- [ ] Centralized logging (ELK Stack)
- [ ] Application monitoring (Sentry)
- [ ] Performance monitoring (New Relic/DataDog)
- [ ] Email delivery tracking
- [ ] AI API usage monitoring

## Environment Variables

```bash
# Database
POSTGRES_DB=hr_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432

# AI
GEMINI_API_KEY=your_gemini_api_key

# Email (Production)
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

## File Structure Summary

```
resume-parser/
├── frontend/                   # React application
│   ├── src/
│   │   ├── pages/             # Page components
│   │   ├── components/        # Reusable components
│   │   ├── services/          # API client
│   │   ├── types/             # TypeScript types
│   │   └── index.css          # Global styles
│   └── package.json
│
├── backend/                    # Django application
│   ├── candidates/            # Candidate management app
│   ├── document_agent/        # AI agent app
│   ├── candidate_parser/      # Django project
│   ├── media/                 # Uploaded files
│   ├── requirements.txt       # Python dependencies
│   └── manage.py
│
└── Architecture.md            # This file
```

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 14+
- Google Gemini API key

### Setup
1. **Backend**: `pip install -r requirements.txt` → `python manage.py runserver`
2. **Frontend**: `npm install` → `npm start`
3. **Database**: Create PostgreSQL database and run migrations

### Access
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000/api/
- Admin: http://localhost:8000/admin/
