// frontend/src/components/DocumentUploader.tsx

import React, { useState } from 'react';
import { submitDocuments } from '../services/api';

interface Props {
  candidateId: number;
  onUploadSuccess: () => void;
}

const DocumentUploader: React.FC<Props> = ({ candidateId, onUploadSuccess }) => {
  const [panFile, setPanFile] = useState<File | null>(null);
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!panFile && !aadhaarFile) {
      setMessage('Please select at least one document to upload.');
      setMessageType('error');
      return;
    }

    setLoading(true);
    setMessage('Uploading documents...');
    setMessageType('success');

    try {
      await submitDocuments(candidateId, panFile || undefined, aadhaarFile || undefined);

      setMessage('Documents submitted successfully!');
      setMessageType('success');

      // Clear file inputs after success
      setPanFile(null);
      setAadhaarFile(null);

      // Trigger parent component to fetch updated candidate status
      onUploadSuccess();

      // Clear message after 3 seconds
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      console.error("Document upload error:", error);
      setMessage('Unable to upload documents. Please try again later.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (type: 'pan' | 'aadhaar', file: File | null) => {
    if (type === 'pan') {
      setPanFile(file);
    } else {
      setAadhaarFile(file);
    }
  };

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* PAN Card Upload */}
          <div style={{
            padding: '1.25rem',
            backgroundColor: 'var(--background-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)'
          }}>
            <label
              htmlFor="pan"
              style={{
                display: 'block',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '0.75rem',
                fontSize: '0.875rem'
              }}
            >
              PAN Card (JPG/PNG/PDF)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <label
                htmlFor="pan"
                className="btn"
                style={{
                  background: 'var(--surface-elevated)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  display: 'inline-block'
                }}
              >
                Choose File
              </label>
              <input
                id="pan"
                type="file"
                accept="image/*,.pdf,application/pdf"
                onChange={(e) => handleFileChange('pan', e.target.files ? e.target.files[0] : null)}
                style={{ display: 'none' }}
              />
              {panFile ? (
                <span style={{
                  fontSize: '0.875rem',
                  color: 'var(--success)',
                  fontWeight: 500
                }}>
                  ✓ {panFile.name}
                </span>
              ) : (
                <span style={{
                  fontSize: '0.875rem',
                  color: 'var(--text-tertiary)'
                }}>
                  No file chosen
                </span>
              )}
            </div>
          </div>

          {/* Aadhaar Card Upload */}
          <div style={{
            padding: '1.25rem',
            backgroundColor: 'var(--background-secondary)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)'
          }}>
            <label
              htmlFor="aadhaar"
              style={{
                display: 'block',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '0.75rem',
                fontSize: '0.875rem'
              }}
            >
              Aadhaar Card (JPG/PNG/PDF)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <label
                htmlFor="aadhaar"
                className="btn"
                style={{
                  background: 'var(--surface-elevated)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)',
                  cursor: 'pointer',
                  display: 'inline-block'
                }}
              >
                Choose File
              </label>
              <input
                id="aadhaar"
                type="file"
                accept="image/*,.pdf,application/pdf"
                onChange={(e) => handleFileChange('aadhaar', e.target.files ? e.target.files[0] : null)}
                style={{ display: 'none' }}
              />
              {aadhaarFile ? (
                <span style={{
                  fontSize: '0.875rem',
                  color: 'var(--success)',
                  fontWeight: 500
                }}>
                  ✓ {aadhaarFile.name}
                </span>
              ) : (
                <span style={{
                  fontSize: '0.875rem',
                  color: 'var(--text-tertiary)'
                }}>
                  No file chosen
                </span>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading || (!panFile && !aadhaarFile)}
            className="btn btn-primary"
            style={{
              opacity: (loading || (!panFile && !aadhaarFile)) ? 0.5 : 1,
              cursor: (loading || (!panFile && !aadhaarFile)) ? 'not-allowed' : 'pointer',
              width: '100%',
              padding: '0.75rem'
            }}
          >
            {loading ? 'Submitting...' : 'Submit Documents'}
          </button>

          {/* Message */}
          {message && (
            <div style={{
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: messageType === 'error' ? 'rgba(248, 113, 113, 0.1)' : 'rgba(52, 211, 153, 0.1)',
              border: `1px solid ${messageType === 'error' ? 'var(--danger)' : 'var(--success)'}`,
              color: messageType === 'error' ? 'var(--danger)' : 'var(--success)',
              fontSize: '0.875rem',
              fontWeight: 500
            }}>
              {message}
            </div>
          )}
        </div>
      </form>
    </div>
  );
};

export default DocumentUploader;