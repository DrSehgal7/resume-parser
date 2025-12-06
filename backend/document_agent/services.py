# backend/document_agent/services.py

import os
import io
import json
import logging
from django.conf import settings
from django.core.files.uploadedfile import UploadedFile
from candidates.models import Candidate, DocumentRequestLog
from langchain_core.prompts import ChatPromptTemplate
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.output_parsers import JsonOutputParser
from pydantic import ValidationError
from .models import CandidateProfile
from .prompts import (
    RESUME_PARSING_SYSTEM_PROMPT,
    RESUME_PARSING_HUMAN_PROMPT,
    DOCUMENT_REQUEST_SYSTEM_PROMPT,
    DOCUMENT_REQUEST_HUMAN_PROMPT
)

# Third-party libraries for file reading
# NOTE: Ensure 'pypdf' and 'python-docx' are installed in your environment/container
try:
    from pypdf import PdfReader
    from docx import Document
except ImportError:
    # Log an error if dependencies are missing (crucial for debugging Docker)
    print("WARNING: pypdf or python-docx not installed. Resume parsing will fail for PDF/DOCX.")
    
logger = logging.getLogger(__name__)

# --- Helper Function for File Reading ---

def extract_text_from_file(uploaded_file: UploadedFile) -> str:
    """Extracts text content from PDF or DOCX file stream."""
    
    uploaded_file.seek(0)
    file_stream = io.BytesIO(uploaded_file.read())
    file_type = uploaded_file.content_type
    text_content = ""
    
    # Simple size check (5MB limit)
    if uploaded_file.size > 5 * 1024 * 1024:
        return "FILE_TOO_LARGE"

    try:
        if 'pdf' in file_type:
            reader = PdfReader(file_stream)
            for page in reader.pages:
                text_content += page.extract_text() or ""
                
        elif 'word' in file_type or 'document' in file_type:
            document = Document(file_stream)
            for paragraph in document.paragraphs:
                text_content += paragraph.text + "\n"
                
        else:
            return "UNSUPPORTED_FILE_TYPE"
            
    except Exception as e:
        logger.error(f"File reading error for {uploaded_file.name}: {e}")
        return f"READ_ERROR: {str(e)}"

    # Truncate content to avoid exceeding LLM context window
    return text_content[:15000] 


# --- Resume Parsing Function ---

def parse_resume(resume_file: UploadedFile) -> dict:
    """
    Orchestrates the resume parsing process using LangChain, LLM, and structured output.
    """
    
    # 3.1 Extract Text Content
    text_content = extract_text_from_file(resume_file)

    if "ERROR" in text_content or "UNSUPPORTED" in text_content or "TOO_LARGE" in text_content:
        return {
            'extraction_status': 'FAILED',
            'error': f'File reading/unsupported error: {text_content}'
        }

    # 3.2 Initialize LLM and Parser
    try:
        if not settings.GEMINI_API_KEY:
            return {'extraction_status': 'FAILED', 'error': 'Google Gemini API key not configured in settings.'}
        llm = ChatGoogleGenerativeAI(
            google_api_key=settings.GEMINI_API_KEY,
            model="gemini-2.5-flash",
            temperature=0.0
        )
    except AttributeError:
        return {'extraction_status': 'FAILED', 'error': 'Google Gemini API key not configured in settings.'}
    except Exception as e:
        return {'extraction_status': 'FAILED', 'error': f'LLM Initialization failed: {str(e)}'}

    parser = JsonOutputParser(pydantic_object=CandidateProfile)
    
    # 3.3 Define the Prompt Template
    prompt = ChatPromptTemplate.from_messages([
        ("system", RESUME_PARSING_SYSTEM_PROMPT),
        ("human", RESUME_PARSING_HUMAN_PROMPT)
    ]).partial(format_instructions=parser.get_format_instructions())

    # 3.4 Create and Invoke the Chain
    chain = prompt | llm | parser

    try:
        parsed_data = chain.invoke({"content": text_content})
        
        # Verify and normalize the Pydantic model structure
        CandidateProfile(**parsed_data) 
        
        # Validate email format
        email = parsed_data.get('email', 'N/A')
        if email and email != 'N/A':
            validated_email = validate_email_format(email)
            if not validated_email:
                logger.warning(f"Invalid email format detected: {email}. Setting to N/A.")
                parsed_data['email'] = 'N/A'
        
        # Add internal status for Django
        parsed_data['extraction_status'] = 'SUCCESS'
        
        return parsed_data
        
    except ValidationError as e:
        logger.error(f"LLM validation error: {e}")
        return {'extraction_status': 'FAILED', 'error': f'LLM returned malformed data or missing required fields: {e}'}
        
    except Exception as e:
        logger.error(f"LLM API or chain failure: {e}")
        return {'extraction_status': 'FAILED', 'error': f'LLM API failure: {str(e)}'}


def validate_email_format(email: str) -> bool:
    """
    Validates email format with strict rules.
    Returns True if valid, False otherwise.
    """
    import re
    
    if not email or email == 'N/A':
        return False
    
    # Basic email regex pattern
    email_pattern = r'^[a-zA-Z0-9][a-zA-Z0-9._-]*@[a-zA-Z0-9][a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
    
    # Check basic format
    if not re.match(email_pattern, email):
        return False
    
    # Additional validation rules
    # 1. Must have exactly one @
    if email.count('@') != 1:
        return False
    
    # 2. Username and domain parts
    username, domain = email.split('@')
    
    # 3. Username should not be only numbers
    if username.isdigit():
        return False
    
    # 4. Username should not start with numbers only (first 3 chars)
    if len(username) >= 3 and username[:3].isdigit():
        logger.warning(f"Email username starts with numbers: {email}")
        # Allow but log warning
    
    # 5. Domain should have at least one dot
    if '.' not in domain:
        return False
    
    # 6. Domain extension should be valid (at least 2 chars)
    domain_parts = domain.split('.')
    if len(domain_parts[-1]) < 2:
        return False
    
    return True



# --- Document Request Agent Functions ---

def generate_document_request_message(candidate: Candidate, document_type: str) -> str:
    """Uses LLM to generate a personalized, professional email draft."""
    
    try:
        if not settings.GEMINI_API_KEY:
            return "ERROR: Google Gemini API key not set for agent."
        llm = ChatGoogleGenerativeAI(
            google_api_key=settings.GEMINI_API_KEY,
            model="gemini-2.5-flash",
            temperature=0.4
        )
    except AttributeError:
        return "ERROR: Google Gemini API key not set for agent."
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", DOCUMENT_REQUEST_SYSTEM_PROMPT),
        ("human", DOCUMENT_REQUEST_HUMAN_PROMPT)
    ])

    chain = prompt | llm
    
    try:
        response = chain.invoke({
            "document_type": document_type,
            "candidate_name": candidate.name if candidate.name else candidate.email,
        })
        return response.content
    except Exception as e:
        logger.error(f"Agent failed to generate message: {e}")
        return f"ERROR: Failed to generate message due to LLM API failure: {str(e)}"


def trigger_document_request(candidate_id: int, document_type: str):
    """Generates the document request message, logs it, and simulates email sending."""
    
    document_type = document_type.upper() # Ensure PAN or AADHAAR
    
    try:
        candidate = Candidate.objects.get(pk=candidate_id)
    except Candidate.DoesNotExist:
        return "Candidate not found."

    # Generate personalized message
    message = generate_document_request_message(candidate, document_type)
    
    if message.startswith("ERROR"):
        return message # Return LLM API error if generation failed

    # Log the request
    DocumentRequestLog.objects.create(
        candidate=candidate,
        log_type='EMAIL_DRAFT',
        message_content=message
    )
    
    # Update candidate status
    if document_type == 'PAN':
        candidate.pan_status = 'REQUESTED'
    elif document_type == 'AADHAAR':
        candidate.aadhaar_status = 'REQUESTED'
    else:
        return f"Invalid document type requested: {document_type}"
        
    candidate.save()
    
    # --- SEND ACTUAL EMAIL ---
    from django.core.mail import send_mail
    from django.conf import settings
    
    try:
        # Get candidate's email from extracted data
        recipient_email = candidate.email
        
        if not recipient_email or recipient_email == 'N/A':
            logger.warning(f"No valid email found for candidate {candidate.id}")
            return f"Request for {document_type} generated and logged, but no valid email address found to send to."
        
        # Send email
        subject = f"Document Request: {document_type} Card"
        from_email = settings.DEFAULT_FROM_EMAIL
        recipient_list = [recipient_email]
        
        send_mail(
            subject=subject,
            message=message,
            from_email=from_email,
            recipient_list=recipient_list,
            fail_silently=False,
        )
        
        logger.info(f"Email sent successfully to {recipient_email} for {document_type} request.")
        
        # Log successful email send
        DocumentRequestLog.objects.create(
            candidate=candidate,
            log_type='EMAIL_SENT',
            message_content=f"Email sent to {recipient_email} for {document_type} request."
        )
        
        return f"Request for {document_type} generated, logged, and email sent to {recipient_email}."
        
    except Exception as e:
        logger.error(f"Failed to send email to {candidate.email}: {str(e)}")
        return f"Request for {document_type} generated and logged, but email sending failed: {str(e)}"