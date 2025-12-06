import axios from 'axios';
import { CandidateData } from '../types/Candidates';


// Use the proxy configured in package.json, or define the full URL:
// const API_BASE_URL = 'http://localhost:8000/api/candidates/'; 
const API_BASE_URL = '/api/candidates/';

export const api = axios.create({
  baseURL: API_BASE_URL,
});

export const getCandidates = async (): Promise<CandidateData[]> => {
  const response = await api.get<CandidateData[]>('/');
  return response.data;
};

export const getCandidate = async (id: number): Promise<CandidateData> => {
  const response = await api.get<CandidateData>(`${id}/`);
  return response.data;
};

// POST /candidates/upload
export const uploadResume = async (file: File): Promise<CandidateData> => {
  const formData = new FormData();
  formData.append('resume', file);

  const response = await api.post<CandidateData>('/upload/', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// POST /candidates/<id>/request-documents
export const requestDocuments = async (id: number, documentType: 'PAN' | 'Aadhaar') => {
  const response = await api.post(`${id}/request-documents/`, {
    document_type: documentType,
  });
  // The backend returns { message: string, candidate: CandidateData }
  return response.data as { message: string, candidate: CandidateData };
};

// POST /candidates/<id>/submit-documents
export const submitDocuments = async (id: number, panFile?: File, aadhaarFile?: File): Promise<CandidateData> => {
  const formData = new FormData();
  if (panFile) {
    formData.append('pan_document', panFile);
  }
  if (aadhaarFile) {
    formData.append('aadhaar_document', aadhaarFile);
  }

  const response = await api.post<CandidateData>(`${id}/submit-documents/`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

// DELETE /candidates/<id>/
export const deleteCandidate = async (id: number): Promise<void> => {
  await api.delete(`${id}/`);
};