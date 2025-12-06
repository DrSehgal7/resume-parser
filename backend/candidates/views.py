from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from .models import Candidate # Assumes Candidate model is defined
from .serializers import CandidateSerializer, CandidateUploadSerializer # Assumes serializers are defined
from document_agent.services import trigger_document_request, parse_resume # AI Logic
import logging

logger = logging.getLogger(__name__)

def validate_document_file(uploaded_file):
    """
    Validates that the uploaded file is a JPG, PNG, or PDF.
    Returns (is_valid, error_message)
    """
    if not uploaded_file:
        return False, "No file provided"
    
    # Get file extension and content type
    file_name = uploaded_file.name.lower()
    content_type = uploaded_file.content_type.lower() if uploaded_file.content_type else ""
    
    # Allowed extensions
    allowed_extensions = ['.jpg', '.jpeg', '.png', '.pdf']
    # Allowed MIME types
    allowed_mime_types = [
        'image/jpeg', 'image/jpg', 'image/png', 
        'application/pdf', 'application/x-pdf'
    ]
    
    # Check extension
    has_valid_extension = any(file_name.endswith(ext) for ext in allowed_extensions)
    
    # Check MIME type
    has_valid_mime = any(mime in content_type for mime in allowed_mime_types)
    
    if not (has_valid_extension or has_valid_mime):
        return False, f"Invalid file type. Only JPG, PNG, and PDF files are allowed. Got: {content_type or 'unknown'}"
    
    # Check file size (5MB limit)
    if uploaded_file.size > 5 * 1024 * 1024:
        return False, "File size exceeds 5MB limit"
    
    return True, None

class CandidateViewSet(viewsets.ModelViewSet):
    """
    Handles all Candidate management and agent orchestration APIs.
    
    Automatic Endpoints (Provided by ModelViewSet):
    * GET /api/candidates/      (List all candidates)
    * GET /api/candidates/{id}/ (Show parsed profile/details)
    """
    queryset = Candidate.objects.all().order_by('-created_at')
    serializer_class = CandidateSerializer


    # --- 1. POST /api/candidates/upload ---
    @action(detail=False, methods=['post'], url_path='upload', serializer_class=CandidateUploadSerializer)
    def upload(self, request):
        """Accepts a resume, uses the AI agent to parse it, and creates a record."""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        resume_file = serializer.validated_data['resume'] 

        try:
            with transaction.atomic():
                # Call the AI Parsing service
                parsed_data = parse_resume(resume_file) 
                
                extraction_status = parsed_data.get('extraction_status', 'FAILED')
                
                if extraction_status == 'FAILED':
                    return Response({
                        'error': 'Resume parsing failed. Could not extract core details.',
                        'details': parsed_data.get('error', 'Unknown parsing error.')
                    }, status=status.HTTP_400_BAD_REQUEST)
                
                # Validation check for required field
                email = parsed_data.get('email')
                if not email or email == 'N/A':
                    raise ValueError("Extracted email is missing or invalid.")
                
                # Create the Candidate instance
                candidate = Candidate.objects.create(
                    email=email,
                    name=parsed_data.get('name', 'N/A'),
                    phone=parsed_data.get('phone', 'N/A'),
                    extracted_data=parsed_data,
                    extraction_status=extraction_status
                )

                return Response(CandidateSerializer(candidate).data, status=status.HTTP_201_CREATED)

        except ValueError as ve:
            return Response({'error': str(ve)}, status=status.HTTP_400_BAD_REQUEST)
            
        except Exception as e:
            logger.exception("Internal error during resume upload/parsing.")
            return Response({
                'error': 'An internal server error occurred.',
                'details': str(e)
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


    # --- 2. POST /api/candidates/<id>/request-documents ---
    @action(detail=True, methods=['post'], url_path='request-documents')
    def request_documents(self, request, pk=None):
        """Triggers the AI agent to generate and log a personalized document request."""
        candidate = self.get_object()
        
        document_type = request.data.get('document_type')
        if document_type not in ['PAN', 'Aadhaar']:
            return Response({'error': 'Invalid document_type specified. Must be PAN or Aadhaar.'}, 
                            status=status.HTTP_400_BAD_REQUEST)

        # Call the AI agent service
        result_message = trigger_document_request(candidate.id, document_type)
        
        # Refresh candidate object to reflect the status change (e.g., pan_status='REQUESTED')
        candidate.refresh_from_db()
        
        return Response({
            'message': result_message,
            'candidate': CandidateSerializer(candidate).data
        }, status=status.HTTP_200_OK)


    # --- 3. POST /api/candidates/<id>/submit-documents ---
    @action(detail=True, methods=['post'], url_path='submit-documents')
    def submit_documents(self, request, pk=None):
        """Accepts and stores PAN and/or Aadhaar documents (JPG, PNG, or PDF)."""
        candidate = self.get_object()
        
        pan_file = request.FILES.get('pan_document')
        aadhaar_file = request.FILES.get('aadhaar_document')

        updated = False
        
        # Validate and process PAN document
        if pan_file:
            is_valid, error_msg = validate_document_file(pan_file)
            if not is_valid:
                return Response({'error': f'PAN document validation failed: {error_msg}'}, 
                                status=status.HTTP_400_BAD_REQUEST)
            candidate.pan_document = pan_file
            candidate.pan_status = 'SUBMITTED'
            updated = True
        
        # Validate and process Aadhaar document
        if aadhaar_file:
            is_valid, error_msg = validate_document_file(aadhaar_file)
            if not is_valid:
                return Response({'error': f'Aadhaar document validation failed: {error_msg}'}, 
                                status=status.HTTP_400_BAD_REQUEST)
            candidate.aadhaar_document = aadhaar_file
            candidate.aadhaar_status = 'SUBMITTED'
            updated = True
        
        if not updated:
            return Response({'error': 'No document files were provided for submission.'}, 
                            status=status.HTTP_400_BAD_REQUEST)

        candidate.save()
        
        return Response(CandidateSerializer(candidate).data, status=status.HTTP_200_OK)