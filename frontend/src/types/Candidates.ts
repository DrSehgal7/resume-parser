
export interface WorkExperience {
  company: string;
  title: string;
  start_date: string;
  end_date: string;
  duration?: string;
}

export interface Education {
  degree: string;
  institution: string;
  field_of_study: string;
  graduation_year: string;
}

export interface ExtractedData {
  work_experience: WorkExperience[];
  skills: string[];
  education: Education[];
  confidence_score: number;
}

export interface CandidateData {
  id: number;
  name: string;
  email: string;
  phone: string;
  extraction_status: 'PENDING' | 'SUCCESS' | 'FAILED';
  pan_status: 'NOT_REQUESTED' | 'REQUESTED' | 'SUBMITTED';
  aadhaar_status: 'NOT_REQUESTED' | 'REQUESTED' | 'SUBMITTED';
  extracted_data: ExtractedData;
  pan_document: string | null;
  aadhaar_document: string | null;
}