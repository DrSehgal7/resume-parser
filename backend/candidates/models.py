from django.db import models

class Candidate(models.Model):
    # Core Data
    name = models.CharField(max_length=255, blank=True, null=True)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20, blank=True, null=True)

    # Extracted Resume Data (JSONField for flexibility)
    extracted_data = models.JSONField(default=dict)
    extraction_status = models.CharField(
        max_length=50,
        default='PENDING',
        choices=[
            ('PENDING', 'Pending'),
            ('SUCCESS', 'Success'),
            ('FAILED', 'Failed'),
        ]
    )
    
    # Document Status
    pan_status = models.CharField(
        max_length=50,
        default='NOT_REQUESTED',
        choices=[('NOT_REQUESTED', 'Not Requested'), ('REQUESTED', 'Requested'), ('SUBMITTED', 'Submitted')]
    )
    aadhaar_status = models.CharField(
        max_length=50,
        default='NOT_REQUESTED',
        choices=[('NOT_REQUESTED', 'Not Requested'), ('REQUESTED', 'Requested'), ('SUBMITTED', 'Submitted')]
    )
    
    # Document Storage (supports JPG, PNG, and PDF)
    pan_document = models.FileField(upload_to='pan_documents/', blank=True, null=True)
    aadhaar_document = models.FileField(upload_to='aadhaar_documents/', blank=True, null=True)

    created_at = models.DateTimeField(auto_now_add=True)

    

class DocumentRequestLog(models.Model):
    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE)
    log_type = models.CharField(max_length=50) # e.g., 'EMAIL', 'SMS'
    message_content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)