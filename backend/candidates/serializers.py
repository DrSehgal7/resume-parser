from rest_framework import serializers
from .models import Candidate

class CandidateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Candidate
        fields = '__all__'
        read_only_fields = ('extraction_status', 'pan_status', 'aadhaar_status')

class CandidateUploadSerializer(serializers.Serializer):
    """Serializer for handling resume file upload."""
    resume = serializers.FileField(required=True)
    # You can add email/name fields here if you want to pre-fill, but we'll extract them.