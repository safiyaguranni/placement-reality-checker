'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { GitCompare, Target, AlertTriangle, CheckCircle, Loader2 } from 'lucide-react';

export default function ComparePage() {
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [result, setResult] = useState<{
    matchScore: number;
    matchedKeywords: string[];
    missingKeywords: string[];
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCompare = async () => {
    if (!resumeText.trim() || !jdText.trim()) return;
    setLoading(true);

    // Client-side keyword matching
    const jdWords = jdText.toLowerCase().match(/\b[a-z]+(?:\.[a-z]+)?\b/g) || [];
    const resumeWords = resumeText.toLowerCase().match(/\b[a-z]+(?:\.[a-z]+)?\b/g) || [];

    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'shall', 'this', 'that', 'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'me', 'him', 'her', 'us', 'them', 'my', 'your', 'his', 'its', 'our', 'their', 'what', 'which', 'who', 'whom', 'where', 'when', 'why', 'how', 'all', 'each', 'every', 'both', 'few', 'more', 'most', 'some', 'any', 'no', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'as', 'about', 'up', 'out', 'if', 'from', 'into', 'during', 'before', 'after', 'above', 'below', 'between', 'through']);

    const jdKeywords = [...new Set(jdWords.filter(w => w.length > 2 && !stopWords.has(w)))];
    const resumeSet = new Set(resumeWords);

    const matched = jdKeywords.filter(kw => resumeSet.has(kw));
    const missing = jdKeywords.filter(kw => !resumeSet.has(kw)).slice(0, 20);
    const score = jdKeywords.length > 0 ? Math.round((matched.length / jdKeywords.length) * 100) : 0;

    setResult({
      matchScore: Math.min(100, score),
      matchedKeywords: matched.slice(0, 20),
      missingKeywords: missing,
    });

    setLoading(false);
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return '#10b981';
    if (score >= 40) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Resume vs Job Description</h1>
        <p>Compare your resume against a job description to find keyword gaps</p>
      </div>

      {/* Input Section */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="glass-card-static">
          <label className="label">📄 Your Resume</label>
          <textarea
            className="input textarea"
            value={resumeText}
            onChange={e => setResumeText(e.target.value)}
            placeholder="Paste your resume text here..."
            style={{ minHeight: 250 }}
          />
        </div>
        <div className="glass-card-static">
          <label className="label">💼 Job Description</label>
          <textarea
            className="input textarea"
            value={jdText}
            onChange={e => setJdText(e.target.value)}
            placeholder="Paste the job description here..."
            style={{ minHeight: 250 }}
          />
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <button
          className="btn btn-primary btn-lg"
          onClick={handleCompare}
          disabled={loading || !resumeText.trim() || !jdText.trim()}
        >
          {loading ? (
            <><Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> Analyzing...</>
          ) : (
            <><GitCompare size={18} /> Compare Now</>
          )}
        </button>
      </div>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Match Score */}
          <div className="glass-card-static" style={{ textAlign: 'center', marginBottom: 24 }}>
            <h3 style={{ fontWeight: 700, marginBottom: 12 }}>Match Score</h3>
            <div style={{ fontSize: 72, fontWeight: 900, color: getScoreColor(result.matchScore), lineHeight: 1 }}>
              {result.matchScore}%
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 12 }}>
              {result.matchScore >= 70 ? 'Great match! Your resume aligns well with this position.' :
                result.matchScore >= 40 ? 'Partial match. Consider adding missing keywords.' :
                  'Low match. You need to significantly tailor your resume for this role.'}
            </p>
            <div className="progress-bar" style={{ maxWidth: 400, margin: '16px auto 0' }}>
              <div className="progress-bar-fill" style={{ width: `${result.matchScore}%`, background: getScoreColor(result.matchScore) }} />
            </div>
          </div>

          {/* Keywords */}
          <div className="grid-2">
            <div className="glass-card-static">
              <h4 style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={18} style={{ color: '#10b981' }} />
                Matched Keywords ({result.matchedKeywords.length})
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {result.matchedKeywords.map((kw, i) => (
                  <span key={i} className="badge badge-success">{kw}</span>
                ))}
                {result.matchedKeywords.length === 0 && (
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>No matching keywords found</span>
                )}
              </div>
            </div>

            <div className="glass-card-static">
              <h4 style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={18} style={{ color: '#f59e0b' }} />
                Missing Keywords ({result.missingKeywords.length})
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {result.missingKeywords.map((kw, i) => (
                  <span key={i} className="badge badge-warning">{kw}</span>
                ))}
                {result.missingKeywords.length === 0 && (
                  <span style={{ fontSize: 13, color: 'var(--success)' }}>All keywords present! ✓</span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
