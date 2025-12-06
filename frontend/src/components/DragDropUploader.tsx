import React, { useCallback, useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';


interface Props {
  onFileDrop: (file: File) => void;
  loading: boolean;
}

const DragDropUploader: React.FC<Props> = ({ onFileDrop, loading }) => {
  const [progress, setProgress] = useState(0);

  // Effect to simulate progress bar when the main component starts loading (API call)
  useEffect(() => {
    if (loading) {
      // Start simulating progress up to 90%
      const interval = setInterval(() => {
        setProgress(prev => (prev < 90 ? prev + 10 : 90));
      }, 300);
      return () => clearInterval(interval);
    } else {
      // Reset progress when loading finishes
      setProgress(0);
    }
  }, [loading]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      // Set initial progress and trigger the parent's file handling function
      setProgress(10);
      onFileDrop(acceptedFiles[0]);
    }
  }, [onFileDrop]);

  // Configure react-dropzone for PDF and DOCX files
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
    },
    maxFiles: 1, // Only accept one resume at a time
  });

  return (
    <div
      {...getRootProps()}
      style={{
        border: isDragActive ? '2px dashed var(--primary)' : '2px dashed var(--border)',
        padding: '3rem 2rem',
        textAlign: 'center',
        cursor: 'pointer',
        backgroundColor: isDragActive ? '#eef2ff' : 'var(--surface)',
        borderRadius: 'var(--radius-lg)',
        transition: 'all 0.3s ease',
        minHeight: '200px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem'
      }}>
      <input {...getInputProps()} />
      {loading ? (
        <>
          <div style={{ fontSize: '2rem' }}>⏳</div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>
            Processing Resume with AI... Please wait.
          </p>
          <progress
            value={progress}
            max="100"
            style={{
              width: '80%',
              height: '8px',
              borderRadius: 'var(--radius-sm)'
            }}
          />
        </>
      ) : (
        <>
          <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>
            {isDragActive ? '🚀' : '📄'}
          </div>
          <div>
            <p style={{
              fontSize: '1.25rem',
              fontWeight: 600,
              color: isDragActive ? 'var(--primary)' : 'var(--text-primary)',
              margin: '0 0 0.5rem 0'
            }}>
              {isDragActive ? 'Drop your resume here' : 'Drop your resume here'}
            </p>
            <p style={{
              fontSize: '0.875rem',
              color: 'var(--text-secondary)',
              margin: 0
            }}>
              or click to browse • PDF or DOCX • Max 5MB
            </p>
          </div>
        </>
      )}
    </div>
  );
};

export default DragDropUploader;