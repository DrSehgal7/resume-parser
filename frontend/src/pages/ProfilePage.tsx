import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCandidate, requestDocuments } from '../services/api';
import { CandidateData } from '../types/Candidates';
import DocumentUploader from '../components/DocumentUploader';

const ProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState<CandidateData | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');

  const candidateId = Number(id);

  const fetchCandidate = async () => {
    setLoading(true);
    try {
      const data = await getCandidate(candidateId);
      setCandidate(data);
    } catch (err) {
      setMessage('Candidate not found or API error.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchCandidate();
    }
  }, [id]);

  const handleRequestDoc = async (docType: 'PAN' | 'Aadhaar') => {
    if (!candidate) return;
    try {
      setMessage(`Requesting ${docType}...`);
      setMessageType('info');
      const result = await requestDocuments(candidateId, docType);
      setMessage(result.message);
      setMessageType('success');
      setCandidate(result.candidate);
      setTimeout(() => setMessage(''), 5000);
    } catch (err: any) {
      const detail = err.response?.data?.error || 'Request failed.';
      setMessage(`Error: ${detail}`);
      setMessageType('error');
    }
  };

  const dismissMessage = () => setMessage('');

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: 'var(--background)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <p style={{ color: 'var(--text-secondary)' }}>Loading Profile...</p>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div style={{
        minHeight: '100vh',
        backgroundColor: 'var(--background)',
        padding: '2rem'
      }}>
        <p style={{ color: 'var(--danger)' }}>{message}</p>
      </div>
    );
  }

  const extracted = candidate.extracted_data;
  const workExperience = extracted.work_experience || [];
  const education = extracted.education || [];
  const skills = extracted.skills || [];

  const getStatusBadgeClass = (status: string): string => {
    switch (status.toUpperCase()) {
      case 'SUBMITTED': return 'badge badge-success';
      case 'REQUESTED': return 'badge badge-warning';
      case 'NOT_REQUESTED': return 'badge badge-secondary';
      default: return 'badge badge-secondary';
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: 'var(--background)'
    }}>
      <div style={{
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '2rem 1.5rem'
      }}>
        {/* Header with Back Button */}
        <div style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={() => navigate('/')}
            className="btn"
            style={{
              background: 'var(--surface)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)',
              padding: '0.5rem 1rem'
            }}
          >
            ← Back
          </button>
          <div>
            <h1 style={{
              fontSize: '1.875rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              margin: 0
            }}>
              {candidate.name || candidate.email}
            </h1>
            <p style={{
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              margin: '0.25rem 0 0 0'
            }}>
              {candidate.email} {candidate.phone && `• ${candidate.phone}`}
            </p>
          </div>
        </div>

        {/* Message Banner */}
        {message && (
          <div style={{
            backgroundColor: messageType === 'error' ? '#fee2e2' : messageType === 'success' ? '#d1fae5' : '#dbeafe',
            border: `1px solid ${messageType === 'error' ? '#fecaca' : messageType === 'success' ? '#a7f3d0' : '#bfdbfe'}`,
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            marginBottom: '1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <span style={{
              color: messageType === 'error' ? '#991b1b' : messageType === 'success' ? '#065f46' : '#1e40af',
              fontWeight: 500
            }}>
              {message}
            </span>
            <button
              onClick={dismissMessage}
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1.25rem',
                color: messageType === 'error' ? '#991b1b' : messageType === 'success' ? '#065f46' : '#1e40af',
                padding: '0.25rem'
              }}
            >
              ✕
            </button>
          </div>
        )}

        <div style={{ display: 'grid', gap: '1.5rem' }}>
          {/* Work Experience Section */}
          {workExperience.length > 0 && (
            <section className="card" style={{ padding: '2rem' }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '1.5rem'
              }}>
                💼 Work Experience
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {workExperience.map((exp: any, index: number) => (
                  <div
                    key={index}
                    style={{
                      borderLeft: '3px solid var(--primary)',
                      paddingLeft: '1.5rem',
                      paddingBottom: index < workExperience.length - 1 ? '1.5rem' : 0,
                      borderBottom: index < workExperience.length - 1 ? '1px solid var(--border-light)' : 'none'
                    }}
                  >
                    <h3 style={{
                      fontSize: '1.125rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      margin: '0 0 0.25rem 0'
                    }}>
                      {exp.title}
                    </h3>
                    <p style={{
                      fontSize: '1rem',
                      color: 'var(--primary)',
                      fontWeight: 500,
                      margin: '0 0 0.75rem 0'
                    }}>
                      {exp.company}
                    </p>
                    <div style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.25rem'
                    }}>
                      <div>
                        <span style={{ fontWeight: 500, color: 'var(--text-tertiary)' }}>Start Date:</span> {exp.start_date}
                      </div>
                      <div>
                        <span style={{ fontWeight: 500, color: 'var(--text-tertiary)' }}>End Date:</span> {exp.end_date}
                      </div>
                      {exp.duration && (
                        <div style={{ marginTop: '0.25rem', color: 'var(--text-tertiary)' }}>
                          Duration: {exp.duration}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Education Section */}
          {education.length > 0 && (
            <section className="card" style={{ padding: '2rem' }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '1.5rem'
              }}>
                🎓 Education
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {education.map((edu: any, index: number) => (
                  <div key={index}>
                    <h3 style={{
                      fontSize: '1rem',
                      fontWeight: 600,
                      color: 'var(--text-primary)',
                      margin: '0 0 0.5rem 0'
                    }}>
                      {edu.degree} in {edu.field_of_study}
                    </h3>
                    <p style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      margin: 0
                    }}>
                      {edu.institution}
                    </p>
                    <p style={{
                      fontSize: '0.875rem',
                      color: 'var(--text-tertiary)',
                      margin: '0.25rem 0 0 0'
                    }}>
                      <span style={{ fontWeight: 500 }}>Graduated:</span> {edu.graduation_year}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Skills Section */}
          {skills.length > 0 && (
            <section className="card" style={{ padding: '2rem' }}>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginBottom: '1.5rem'
              }}>
                🛠️ Skills
              </h2>
              <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.5rem'
              }}>
                {skills.map((skill: string, index: number) => (
                  <span
                    key={index}
                    style={{
                      backgroundColor: 'var(--background)',
                      color: 'var(--text-primary)',
                      padding: '0.5rem 1rem',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      border: '1px solid var(--border)'
                    }}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Document Request Section */}
          <section className="card" style={{ padding: '2rem' }}>
            <h2 style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '1.5rem'
            }}>
              📧 Document Requests
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                backgroundColor: 'var(--background)',
                borderRadius: 'var(--radius-md)'
              }}>
                <div>
                  <p style={{
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    margin: '0 0 0.25rem 0'
                  }}>
                    PAN Card
                  </p>
                  <span className={getStatusBadgeClass(candidate.pan_status)}>
                    {candidate.pan_status.replace('_', ' ')}
                  </span>
                </div>
                <button
                  onClick={() => handleRequestDoc('PAN')}
                  disabled={candidate.pan_status !== 'NOT_REQUESTED'}
                  className="btn btn-primary"
                  style={{
                    opacity: candidate.pan_status !== 'NOT_REQUESTED' ? 0.5 : 1,
                    cursor: candidate.pan_status !== 'NOT_REQUESTED' ? 'not-allowed' : 'pointer'
                  }}
                >
                  Request PAN
                </button>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem',
                backgroundColor: 'var(--background)',
                borderRadius: 'var(--radius-md)'
              }}>
                <div>
                  <p style={{
                    fontWeight: 500,
                    color: 'var(--text-primary)',
                    margin: '0 0 0.25rem 0'
                  }}>
                    Aadhaar Card
                  </p>
                  <span className={getStatusBadgeClass(candidate.aadhaar_status)}>
                    {candidate.aadhaar_status.replace('_', ' ')}
                  </span>
                </div>
                <button
                  onClick={() => handleRequestDoc('Aadhaar')}
                  disabled={candidate.aadhaar_status !== 'NOT_REQUESTED'}
                  className="btn btn-primary"
                  style={{
                    opacity: candidate.aadhaar_status !== 'NOT_REQUESTED' ? 0.5 : 1,
                    cursor: candidate.aadhaar_status !== 'NOT_REQUESTED' ? 'not-allowed' : 'pointer'
                  }}
                >
                  Request Aadhaar
                </button>
              </div>
            </div>
          </section>

          {/* Document Upload Section */}
          <section className="card" style={{ padding: '2rem' }}>
            <h2 style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              marginBottom: '1.5rem'
            }}>
              📄 Upload Documents
            </h2>
            <DocumentUploader candidateId={candidateId} onUploadSuccess={fetchCandidate} />

            {(candidate.pan_document || candidate.aadhaar_document) && (
              <>
                <h3 style={{
                  fontSize: '1rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  marginTop: '2rem',
                  marginBottom: '1rem'
                }}>
                  Submitted Documents
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  {candidate.pan_document && (
                    <div style={{
                      padding: '0.75rem 1rem',
                      backgroundColor: 'var(--background)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>PAN Document</span>
                      <a
                        href={candidate.pan_document}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: 'var(--primary)',
                          textDecoration: 'none',
                          fontWeight: 500
                        }}
                      >
                        View →
                      </a>
                    </div>
                  )}
                  {candidate.aadhaar_document && (
                    <div style={{
                      padding: '0.75rem 1rem',
                      backgroundColor: 'var(--background)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>Aadhaar Document</span>
                      <a
                        href={candidate.aadhaar_document}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: 'var(--primary)',
                          textDecoration: 'none',
                          fontWeight: 500
                        }}
                      >
                        View →
                      </a>
                    </div>
                  )}
                </div>
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;