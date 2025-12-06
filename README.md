# HR Resume Parser

An AI-powered HR application that automatically extracts candidate information from resumes and manages document collection workflows.

## 🚀 Features

- **AI-Powered Resume Parsing**: Automatically extract candidate details using Google Gemini AI
- **Comprehensive Data Extraction**: 
  - Complete work history with all companies, titles, and tenure
  - All skills (technical, soft, tools, certifications)
  - Education details with institutions and graduation years
- **Document Management**: Request and collect PAN/Aadhaar documents from candidates
- **Email Automation**: AI-generated personalized document request emails
- **Modern UI**: Pure black theme with responsive design
- **Real-time Updates**: Instant feedback on all operations

## 🏗️ Architecture

- **Frontend**: React 18 + TypeScript
- **Backend**: Django 5.0 + Django REST Framework
- **AI**: Google Gemini 2.5 Flash via LangChain
- **Database**: PostgreSQL
- **Email**: Django Email Backend (Console/SMTP)

For detailed architecture documentation, see [Architecture.md](Architecture.md)

## 📋 Prerequisites

- **Python**: 3.11 or higher
- **Node.js**: 18 or higher
- **PostgreSQL**: 14 or higher
- **Google Gemini API Key**: Get from [Google AI Studio](https://makersuite.google.com/app/apikey)

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd resume-parser
```

### 2. Backend Setup

#### Create Virtual Environment

```bash
# Create virtual environment in project root
python -m venv .

# Activate virtual environment
# On macOS/Linux:
source bin/activate
# On Windows:
# .\Scripts\activate
```

#### Install Dependencies

```bash
cd backend
pip install -r requirements.txt
```

#### Configure Environment Variables

```bash
# Copy example env file
cp .env.example .env

# Edit .env and add your credentials
nano .env  # or use any text editor
```

Required variables in `.env`:
```bash
POSTGRES_DB=hr_db
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
GEMINI_API_KEY=your_gemini_api_key
```

#### Setup Database

```bash
# Create PostgreSQL database
createdb hr_db

# Run migrations
python manage.py migrate

# (Optional) Create superuser for admin access
python manage.py createsuperuser
```

#### Start Backend Server

```bash
python manage.py runserver
```

Backend will run on: http://localhost:8000

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will run on: http://localhost:3000

## 🎯 Usage

### 1. Upload Resume

1. Navigate to http://localhost:3000
2. Drag and drop a resume (PDF or DOCX) or click to browse
3. AI will automatically extract candidate information
4. View extracted data in the candidate table

### 2. View Candidate Profile

1. Click on any candidate in the table
2. View complete work history, skills, and education
3. See all extracted information organized by sections

### 3. Request Documents

1. On candidate profile page, click "Request PAN" or "Request Aadhaar"
2. AI generates a personalized email
3. Email is sent to candidate's extracted email address
4. Status updates to "REQUESTED"

### 4. Submit Documents

1. Upload PAN and/or Aadhaar documents
2. Click "Submit Documents"
3. Status updates to "SUBMITTED"

### 5. Delete Candidate

1. Click the delete icon (🗑️) in the candidate table
2. Confirm deletion
3. Candidate is removed from the system

## 📁 Project Structure

```
resume-parser/
├── frontend/                   # React application
│   ├── src/
│   │   ├── pages/             # Dashboard & Profile pages
│   │   ├── components/        # Reusable components
│   │   ├── services/          # API client
│   │   ├── types/             # TypeScript interfaces
│   │   └── index.css          # Global styles
│   └── package.json
│
├── backend/                    # Django application
│   ├── candidates/            # Candidate management
│   ├── document_agent/        # AI agent logic
│   ├── candidate_parser/      # Django settings
│   ├── media/                 # Uploaded files
│   ├── .env                   # Environment variables
│   ├── requirements.txt       # Python dependencies
│   └── manage.py
│
├── bin/                        # Virtual environment binaries
├── lib/                        # Virtual environment libraries
├── Architecture.md             # Detailed architecture docs
└── README.md                   # This file
```

## 🔧 Configuration

### Email Settings

By default, emails are printed to the terminal (console backend).

**For Production SMTP:**

Edit `backend/candidate_parser/settings.py`:

```python
EMAIL_BACKEND = 'django.core.mail.backends.smtp.EmailBackend'
EMAIL_HOST = 'smtp.gmail.com'
EMAIL_PORT = 587
EMAIL_USE_TLS = True
EMAIL_HOST_USER = os.environ.get('EMAIL_USER')
EMAIL_HOST_PASSWORD = os.environ.get('EMAIL_PASSWORD')
```

Add to `.env`:
```bash
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

### Database Settings

To use a different database, update `DATABASES` in `settings.py` and corresponding `.env` variables.

## 🧪 Testing

### Test Resume Upload

1. Upload a sample resume
2. Check extracted data accuracy
3. Verify all work experiences are captured
4. Confirm skills and education are extracted

### Test Email Sending

1. Request a document from a candidate
2. Check terminal output for email content
3. Verify email is properly formatted
4. Confirm status updates correctly

### Test Document Upload

1. Upload PAN and Aadhaar documents
2. Verify files are saved
3. Check status updates
4. Confirm documents are viewable

## 📊 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/candidates/` | List all candidates |
| GET | `/api/candidates/{id}/` | Get candidate details |
| POST | `/api/candidates/upload/` | Upload & parse resume |
| DELETE | `/api/candidates/{id}/` | Delete candidate |
| POST | `/api/candidates/{id}/request-documents/` | Request documents |
| POST | `/api/candidates/{id}/submit-documents/` | Submit documents |

## 🎨 UI Features

- **Pure Black Theme**: Professional dark mode design
- **Responsive Layout**: Works on all screen sizes
- **Drag & Drop**: Easy file uploads
- **Real-time Feedback**: Instant success/error messages
- **Modern Components**: Clean, intuitive interface

## 🐛 Troubleshooting

### Backend won't start

- Check PostgreSQL is running: `pg_isready`
- Verify database exists: `psql -l | grep hr_db`
- Check virtual environment is activated
- Ensure all dependencies are installed

### Frontend won't start

- Clear node_modules: `rm -rf node_modules && npm install`
- Check port 3000 is available
- Verify Node.js version: `node --version`

### AI extraction fails

- Verify GEMINI_API_KEY in `.env`
- Check API key is valid
- Ensure resume file is readable (PDF/DOCX)
- Check terminal for error messages

### Email not sending

- For development, check terminal output (console backend)
- For production, verify SMTP credentials
- Check candidate has valid email address
- Review Django logs for errors

## 🔐 Security Notes

- Never commit `.env` file to version control
- Use strong database passwords
- Rotate API keys regularly
- Implement authentication for production
- Use HTTPS in production
- Sanitize file uploads

## 📝 License

[Add your license here]

## 👥 Contributors

[Add contributors here]

## 🙏 Acknowledgments

- Google Gemini AI for resume parsing
- Django & Django REST Framework
- React & TypeScript
- LangChain for AI integration

## 📞 Support

For issues or questions:
- Check [Architecture.md](Architecture.md) for detailed documentation
- Review troubleshooting section above
- Check Django/React logs for errors

---

**Built with ❤️ using AI-powered technology**
