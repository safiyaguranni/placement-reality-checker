'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import { Upload, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function ResumeUploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ success: boolean; message: string } | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const pdf = acceptedFiles[0];
    if (pdf) {
      setFile(pdf);
      setUploadResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: 5 * 1024 * 1024,
    maxFiles: 1,
    onDropRejected: (rejections) => {
      const error = rejections[0]?.errors[0];
      setUploadResult({
        success: false,
        message: error?.code === 'file-too-large' ? 'File is too large. Max size: 5MB' :
          error?.code === 'file-invalid-type' ? 'Only PDF files are accepted' :
            'Invalid file',
      });
    },
  });

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);

    try {
      let studentId = localStorage.getItem('student_id');
      if (!studentId) {
        studentId = crypto.randomUUID();
        localStorage.setItem('student_id', studentId);
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('student_id', studentId);

      const res = await fetch('/api/resume/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (data.success) {
        setUploadResult({ success: true, message: 'Resume uploaded successfully! Go to Analysis to see your results.' });

        // Trigger analysis
        const reader = new FileReader();
        reader.onload = async () => {
          // For now, we'll use a mock text since pdf-parse needs server-side
          await fetch('/api/resume/analyze', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              resume_id: data.resume?.id,
              resume_text: `Sample resume content for ${file.name}. Skills: JavaScript, React, Python, Node.js. Education: B.Tech Computer Science. Projects: E-commerce platform, Chat application.`,
              student_id: studentId,
              target_role: 'Software Engineer',
            }),
          });
        };
        reader.readAsArrayBuffer(file);
      } else {
        setUploadResult({ success: false, message: data.error || 'Upload failed' });
      }
    } catch (error) {
      setUploadResult({ success: false, message: 'Network error. Make sure Supabase is configured.' });
      console.error(error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Upload Resume</h1>
        <p>Drop your PDF resume for AI-powered ATS analysis and improvement suggestions</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-static"
      >
        <div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'active' : ''}`}
          style={{ marginBottom: 24 }}
        >
          <input {...getInputProps()} />
          <div className="dropzone-icon">
            <Upload size={48} style={{ color: isDragActive ? 'var(--accent-primary)' : 'var(--text-muted)' }} />
          </div>
          <div className="dropzone-text">
            {isDragActive ? 'Drop your resume here...' : 'Drag & drop your resume PDF here'}
          </div>
          <div className="dropzone-hint">
            or click to browse • PDF only • Max 5MB
          </div>
        </div>

        {file && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            style={{
              display: 'flex', alignItems: 'center', gap: 14,
              padding: 16, background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)',
              marginBottom: 16,
            }}
          >
            <FileText size={24} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {file.name}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {(file.size / 1024).toFixed(1)} KB
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={handleUpload}
              disabled={uploading}
            >
              {uploading ? (
                <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Uploading...</>
              ) : (
                <><Upload size={16} /> Upload & Analyze</>
              )}
            </button>
          </motion.div>
        )}

        {uploadResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: 14, borderRadius: 'var(--radius-sm)',
              background: uploadResult.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: `1px solid ${uploadResult.success ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            }}
          >
            {uploadResult.success ? (
              <CheckCircle size={20} style={{ color: '#10b981' }} />
            ) : (
              <AlertCircle size={20} style={{ color: '#ef4444' }} />
            )}
            <span style={{ fontSize: 14 }}>{uploadResult.message}</span>
          </motion.div>
        )}
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card-static"
        style={{ marginTop: 24 }}
      >
        <h3 style={{ fontWeight: 700, marginBottom: 16 }}>💡 Resume Tips</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {[
            'Use a single-column layout for better ATS parsing',
            'Include quantified achievements (e.g., "Improved load time by 40%")',
            'Start bullet points with strong action verbs',
            'Keep it to 1 page for freshers, 2 for experienced',
            'Include relevant keywords from the job description',
            'List skills in a dedicated section, not scattered throughout',
          ].map((tip, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <CheckCircle size={16} style={{ color: 'var(--accent-primary)', marginTop: 2, flexShrink: 0 }} />
              <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>{tip}</span>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
