import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CandidateData } from '../types/Candidates';


interface Props {
  candidates: CandidateData[];
  onDelete: (id: number) => void;
}

const CandidateTable: React.FC<Props> = ({ candidates, onDelete }) => {
  const navigate = useNavigate();

  const getStatusBadgeClass = (status: string): string => {
    switch (status.toUpperCase()) {
      case 'SUBMITTED': return 'badge badge-success';
      case 'REQUESTED': return 'badge badge-warning';
      case 'NOT_REQUESTED': return 'badge badge-secondary';
      default: return 'badge badge-secondary';
    }
  };

  const handleDelete = (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Prevent row click navigation
    if (window.confirm('Are you sure you want to delete this candidate?')) {
      onDelete(id);
    }
  };

  const handleRowClick = (id: number) => {
    navigate(`/candidate/${id}`);
  };

  if (candidates.length === 0) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '3rem',
        color: 'var(--text-secondary)'
      }}>
        <p style={{ fontSize: '1.1rem' }}>No candidates yet. Upload a resume to get started!</p>
      </div>
    );
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{
        width: '100%',
        borderCollapse: 'separate',
        borderSpacing: 0,
        fontSize: '0.875rem'
      }}>
        <thead>
          <tr style={{
            backgroundColor: 'var(--background)',
            borderBottom: '2px solid var(--border)'
          }}>
            <th style={{
              padding: '1rem',
              textAlign: 'left',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>Name</th>
            <th style={{
              padding: '1rem',
              textAlign: 'left',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>Email</th>
            <th style={{
              padding: '1rem',
              textAlign: 'left',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>Phone</th>
            <th style={{
              padding: '1rem',
              textAlign: 'left',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>Aadhaar Status</th>
            <th style={{
              padding: '1rem',
              textAlign: 'left',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>PAN Status</th>
            <th style={{
              padding: '1rem',
              textAlign: 'center',
              fontWeight: 600,
              color: 'var(--text-secondary)',
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              width: '80px'
            }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {candidates.map((c) => (
            <tr
              key={c.id}
              onClick={() => handleRowClick(c.id)}
              style={{
                cursor: 'pointer',
                borderBottom: '1px solid var(--border-light)',
                transition: 'background-color 0.15s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--background)'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <td style={{
                padding: '1rem',
                fontWeight: 500,
                color: 'var(--text-primary)'
              }}>
                {c.name || 'N/A'}
              </td>
              <td style={{
                padding: '1rem',
                color: 'var(--text-secondary)'
              }}>
                {c.email}
              </td>
              <td style={{
                padding: '1rem',
                color: 'var(--text-secondary)'
              }}>
                {c.phone || 'N/A'}
              </td>
              <td style={{ padding: '1rem' }}>
                <span className={getStatusBadgeClass(c.aadhaar_status)}>
                  {c.aadhaar_status.replace('_', ' ')}
                </span>
              </td>
              <td style={{ padding: '1rem' }}>
                <span className={getStatusBadgeClass(c.pan_status)}>
                  {c.pan_status.replace('_', ' ')}
                </span>
              </td>
              <td style={{
                padding: '1rem',
                textAlign: 'center'
              }}>
                <button
                  onClick={(e) => handleDelete(e, c.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '1.25rem',
                    padding: '0.25rem 0.5rem',
                    color: 'var(--text-tertiary)',
                    transition: 'color 0.2s ease',
                    borderRadius: 'var(--radius-sm)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger)'}
                  onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-tertiary)'}
                  title="Delete candidate"
                >
                  🗑️
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CandidateTable;