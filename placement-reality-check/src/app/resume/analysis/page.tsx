'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingUp, AlertTriangle, CheckCircle, Lightbulb, Layers } from 'lucide-react';
import { calculateATSScore } from '@/lib/ats-scorer';

export default function ResumeAnalysisPage() {
  const [resumeText, setResumeText] = useState('');
  const [targetRole, setTargetRole] = useState('Software Engineer');
  const [analysis, setAnalysis] = useState<ReturnType<typeof calculateATSScore> | null>(null);

  const handleAnalyze = () => {
    if (!resumeText.trim()) return;
    const result = calculateATSScore(resumeText, targetRole);
    setAnalysis(result);
  };

  const getScoreColor = (score: number, max: number) => {
    const pct = (score / max) * 100;
    if (pct >= 75) return '#10b981';
    if (pct >= 50) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Resume Analysis</h1>
        <p>Paste your resume text to get instant ATS scoring and AI-powered suggestions</p>
      </div>

      {/* Input Section */}
      <div className="glass-card-static" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label className="label">Target Role</label>
            <select className="input select" value={targetRole} onChange={e => setTargetRole(e.target.value)}>
              <option>Software Engineer</option>
              <option>Frontend Developer</option>
              <option>Data Analyst</option>
              <option>ML Engineer</option>
            </select>
          </div>
          <div style={{ display: 'flex', alignItems: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleAnalyze} disabled={!resumeText.trim()}>
              <Target size={16} /> Analyze Resume
            </button>
          </div>
        </div>
        <textarea
          className="input textarea"
          value={resumeText}
          onChange={e => setResumeText(e.target.value)}
          placeholder="Paste your resume text here... (Copy all text from your PDF resume)"
          style={{ minHeight: 200 }}
        />
      </div>

      {/* Analysis Results */}
      {analysis && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {/* Overall Score */}
          <div className="glass-card-static" style={{ marginBottom: 24, textAlign: 'center' }}>
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>ATS Score</h3>
            <div style={{
              fontSize: 64, fontWeight: 900,
              color: getScoreColor(analysis.total, 100),
              lineHeight: 1,
            }}>
              {analysis.total}
              <span style={{ fontSize: 24, color: 'var(--text-muted)' }}>/100</span>
            </div>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginTop: 8 }}>
              {analysis.total >= 75 ? '🎉 Great score! Your resume is well-optimized.' :
                analysis.total >= 50 ? '⚡ Good start, but there\'s room for improvement.' :
                  '⚠️ Your resume needs significant improvements to pass ATS filters.'}
            </p>
          </div>

          {/* Score Breakdown */}
          <div className="grid-2" style={{ marginBottom: 24 }}>
            {[
              { label: 'Keywords', score: analysis.keyword_score, max: 25, icon: <Target size={18} /> },
              { label: 'Sections', score: analysis.section_completeness, max: 25, icon: <Layers size={18} /> },
              { label: 'Formatting', score: analysis.formatting_score, max: 20, icon: <CheckCircle size={18} /> },
              { label: 'Action Verbs', score: analysis.action_verb_score, max: 15, icon: <TrendingUp size={18} /> },
              { label: 'Quantification', score: analysis.quantification_score, max: 15, icon: <Lightbulb size={18} /> },
            ].map((item, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="glass-card"
                style={{ display: 'flex', alignItems: 'center', gap: 16 }}
              >
                <div style={{ color: getScoreColor(item.score, item.max) }}>{item.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{item.label}</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: getScoreColor(item.score, item.max) }}>
                      {item.score}/{item.max}
                    </span>
                  </div>
                  <div className="progress-bar" style={{ height: 6 }}>
                    <div className="progress-bar-fill" style={{
                      width: `${(item.score / item.max) * 100}%`,
                      background: getScoreColor(item.score, item.max),
                    }} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Detailed Feedback */}
          <div className="grid-2" style={{ marginBottom: 24 }}>
            <div className="glass-card-static">
              <h4 style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={16} style={{ color: '#f59e0b' }} /> Missing Keywords
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(analysis.details.missing_keywords || []).map((kw, i) => (
                  <span key={i} className="badge badge-warning">{kw}</span>
                ))}
                {(!analysis.details.missing_keywords || analysis.details.missing_keywords.length === 0) && (
                  <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>All keywords present! ✓</span>
                )}
              </div>
            </div>

            <div className="glass-card-static">
              <h4 style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle size={16} style={{ color: '#10b981' }} /> Matched Keywords
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(analysis.details.matched_keywords || []).map((kw, i) => (
                  <span key={i} className="badge badge-success">{kw}</span>
                ))}
              </div>
            </div>

            <div className="glass-card-static">
              <h4 style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Lightbulb size={16} style={{ color: '#6366f1' }} /> Suggested Action Verbs
              </h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {(analysis.details.suggested_action_verbs || []).map((v, i) => (
                  <span key={i} className="badge badge-primary">{v}</span>
                ))}
              </div>
            </div>

            <div className="glass-card-static">
              <h4 style={{ fontWeight: 700, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Layers size={16} style={{ color: '#06b6d4' }} /> Formatting Issues
              </h4>
              {(analysis.details.formatting_issues || []).length > 0 ? (
                <ul style={{ paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {analysis.details.formatting_issues.map((issue, i) => (
                    <li key={i} style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{issue}</li>
                  ))}
                </ul>
              ) : (
                <span style={{ fontSize: 13, color: 'var(--success)' }}>No formatting issues found ✓</span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
