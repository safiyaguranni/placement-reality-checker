'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion } from 'framer-motion';
import {
  StickyNote, Upload, FileText, Image, File, Trash2,
  Download, Loader2, CheckCircle, AlertCircle
} from 'lucide-react';

interface UploadedNote {
  id: string;
  file_name: string;
  file_url: string;
  file_size: number;
  file_type: string;
  uploaded_at: string;
}

const getFileIcon = (type: string) => {
  if (type.includes('pdf')) return <FileText size={20} />;
  if (type.includes('image')) return <Image size={20} />;
  return <File size={20} />;
};

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function NotesPage() {
  const [notes, setNotes] = useState<UploadedNote[]>([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const onDrop = useCallback(async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    setUploading(true);
    setMessage(null);

    try {
      let studentId = localStorage.getItem('student_id');
      if (!studentId) {
        studentId = crypto.randomUUID();
        localStorage.setItem('student_id', studentId);
      }

      const results: UploadedNote[] = [];

      for (const file of acceptedFiles) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('student_id', studentId);

        const res = await fetch('/api/notes', { method: 'POST', body: formData });
        const data = await res.json();

        if (data.success && data.note) {
          results.push(data.note);
        }
      }

      if (results.length > 0) {
        setNotes(prev => [...results, ...prev]);
        setMessage({ type: 'success', text: `${results.length} file(s) uploaded to notes bucket successfully!` });
      } else {
        setMessage({ type: 'error', text: 'Upload failed. Please check your Supabase configuration.' });
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'Network error. Make sure Supabase storage bucket "notes" exists.' });
    } finally {
      setUploading(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    maxSize: 10 * 1024 * 1024,
    multiple: true,
  });

  const handleDelete = async (note: UploadedNote) => {
    try {
      const res = await fetch('/api/notes', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ note_id: note.id }),
      });
      const data = await res.json();
      if (data.success) {
        setNotes(prev => prev.filter(n => n.id !== note.id));
        setMessage({ type: 'success', text: 'Note deleted successfully' });
      }
    } catch (error) {
      console.error(error);
      setMessage({ type: 'error', text: 'Failed to delete note' });
    }
  };

  const fetchNotes = async () => {
    try {
      const studentId = localStorage.getItem('student_id');
      if (!studentId) return;

      const res = await fetch(`/api/notes?student_id=${studentId}`);
      const data = await res.json();
      if (data.notes) {
        setNotes(data.notes);
      }
    } catch (error) {
      console.error(error);
    }
  };

  // Fetch notes on mount
  useState(() => {
    fetchNotes();
  });

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div className="page-header">
        <h1>
          <StickyNote size={28} style={{ verticalAlign: 'middle', marginRight: 8 }} />
          My Notes
        </h1>
        <p>Upload and manage your study materials, notes, and documents</p>
      </div>

      {/* Upload Area */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-static"
        style={{ marginBottom: 24 }}
      >
        <div
          {...getRootProps()}
          className={`dropzone ${isDragActive ? 'active' : ''}`}
        >
          <input {...getInputProps()} />
          {uploading ? (
            <>
              <Loader2 size={48} style={{ color: 'var(--accent-primary)', animation: 'spin 1s linear infinite', marginBottom: 16 }} />
              <div className="dropzone-text">Uploading to Supabase notes bucket...</div>
            </>
          ) : (
            <>
              <Upload size={48} style={{ color: isDragActive ? 'var(--accent-primary)' : 'var(--text-muted)', marginBottom: 16 }} />
              <div className="dropzone-text">
                {isDragActive ? 'Drop files here...' : 'Drag & drop your notes, PDFs, images, or documents'}
              </div>
              <div className="dropzone-hint">
                All file types accepted • Max 10MB per file • Multiple files supported
              </div>
            </>
          )}
        </div>

        {/* Status Message */}
        {message && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: 14, borderRadius: 'var(--radius-sm)', marginTop: 16,
              background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.3)' : 'rgba(239, 68, 68, 0.3)'}`,
            }}
          >
            {message.type === 'success' ? (
              <CheckCircle size={18} style={{ color: '#10b981' }} />
            ) : (
              <AlertCircle size={18} style={{ color: '#ef4444' }} />
            )}
            <span style={{ fontSize: 14 }}>{message.text}</span>
          </motion.div>
        )}
      </motion.div>

      {/* Storage Info */}
      <div className="glass-card-static" style={{ marginBottom: 24, padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
          <span style={{ fontSize: 14, color: 'var(--text-secondary)' }}>
            📦 Storage: Supabase bucket <span className="badge badge-primary">notes</span>
          </span>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            {notes.length} file{notes.length !== 1 ? 's' : ''} uploaded
          </span>
        </div>
      </div>

      {/* Notes List */}
      {notes.length > 0 ? (
        <div className="notes-grid">
          {notes.map((note, i) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card note-card"
            >
              <div className="note-icon">
                {getFileIcon(note.file_type)}
              </div>
              <div className="note-info">
                <div className="note-name">{note.file_name}</div>
                <div className="note-meta">
                  {formatFileSize(note.file_size)} • {new Date(note.uploaded_at).toLocaleDateString()}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4 }}>
                <a
                  href={note.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-ghost btn-icon btn-sm"
                  title="Download"
                >
                  <Download size={14} />
                </a>
                <button
                  className="btn btn-ghost btn-icon btn-sm"
                  onClick={() => handleDelete(note)}
                  title="Delete"
                  style={{ color: 'var(--error)' }}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="glass-card-static" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <StickyNote size={48} style={{ color: 'var(--text-muted)', marginBottom: 16, opacity: 0.3 }} />
          <h3 style={{ fontWeight: 700, marginBottom: 8, color: 'var(--text-secondary)' }}>No notes yet</h3>
          <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
            Upload your study materials, lecture notes, or any documents to keep them organized.
          </p>
        </div>
      )}
    </div>
  );
}
