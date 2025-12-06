import React, { useState, useEffect } from 'react';
import { getCandidates, uploadResume, deleteCandidate } from '../services/api';
import CandidateTable from '../components/CandidateTable';
import { CandidateData } from '../types/Candidates';
import DragDropUploader from '../components/DragDropUploader';

const DashboardPage: React.FC = () => {
  const [candidates, setCandidates] = useState<CandidateData[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const data = await getCandidates();
      setCandidates(data);
    } catch (err) {
      console.error('Failed to fetch candidates:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidates();
  }, []);

  const handleFileDrop = async (file: File) => {
    setUploadLoading(true);
    setError(null);
    setSuccessMessage(null);
    try {
      const newCandidate = await uploadResume(file);
      setSuccessMessage(`Resume uploaded successfully for ${newCandidate.name || newCandidate.email}!`);
      // Add new candidate to the beginning of the list
      setCandidates((prev) => [newCandidate, ...prev]);
      // Clear success message after 5 seconds
      setTimeout(() => setSuccessMessage(null), 5000);
    } catch (err: any) {
      console.error("Upload error:", err.response || err);
      // Generic error message for users
      setError('Unable to upload resume. Please try again later.');
    } finally {
      setUploadLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteCandidate(id);
      setCandidates((prev) => prev.filter(c => c.id !== id));
      setSuccessMessage('Candidate deleted successfully!');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      console.error('Delete error:', err);
      setError('Failed to delete candidate. Please try again.');
    }
  };

  const dismissError = () => setError(null);
  const dismissSuccess = () => setSuccessMessage(null);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--background)'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: '2rem 1.5rem'
      }}>
        {/* Header */}
        <header style={{ marginBottom: '2.5rem' }}>
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            marginBottom: '0.5rem'
          }}>
            HR Candidate Dashboard
          </h1>
          <p style={{
            fontSize: '1rem',
            color: 'var(--text-secondary)',
            margin: 0
          }}>
            Upload resumes and manage candidate information
          </p>
        </header>

        {/* Error Banner */}
        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #fecaca',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.25rem' }}>⚠️</span>
              <span style={{ color: '#991b1b', fontWeight: 500 }}>{error}</span>
            </div>
            <button
              onClick={dismissError}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1.25rem',
                color: '#991b1b',
                padding: '0.25rem'
              }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Success Banner */}
        {successMessage && (
          <div style={{
            backgroundColor: '#d1fae5',
            border: '1px solid #a7f3d0',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '1.25rem' }}>✅</span>
              <span style={{ color: '#065f46', fontWeight: 500 }}>{successMessage}</span>
            </div>
            <button
              onClick={dismissSuccess}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1.25rem',
                color: '#065f46',
                padding: '0.25rem'
              }}
            >
              ✕
            </button>
          </div>
        )}

        {/* Upload Section */}
        <section className="card" style={{
          padding: '2rem',
          marginBottom: '2rem'
        }}>
          <h2 style={{
            fontSize: '1.25rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '1.5rem'
          }}>
            Upload Resume
          </h2>
          <DragDropUploader onFileDrop={handleFileDrop} loading={uploadLoading} />
        </section>

        {/* Candidates List Section */}
        <section className="card" style={{
          padding: '2rem'
        }}>
          <h2 style={{
            fontSize: '1.25rem',
            fontWeight: 600,
            color: 'var(--text-primary)',
            marginBottom: '1.5rem'
          }}>
            Candidates
          </h2>
          {loading ? (
            <div style={{
              textAlign: 'center',
              padding: '3rem',
              color: 'var(--text-secondary)'
            }}>
              <p>Loading candidates...</p>
            </div>
          ) : (
            <CandidateTable candidates={candidates} onDelete={handleDelete} />
          )}
        </section>
      </div>
    </div>
  );
};

export default DashboardPage;