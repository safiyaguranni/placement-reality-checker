'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, Target, FileText, Award, Briefcase, 
  Brain, ChevronRight, Users, BarChart3
} from 'lucide-react';
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis,
  CartesianGrid, Tooltip, BarChart, Bar, Cell, PieChart, Pie,
} from 'recharts';
import { predictPlacement, getPlacementStats } from '@/lib/kaggle-models';
import { calculateRealityScore, getRealityVerdict, getCompanyReadiness } from '@/lib/reality-score';
import Link from 'next/link';

// Score Ring Component
function ScoreRing({ score, size = 120, label, color }: { score: number; size?: number; label: string; color: string }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle className="score-ring-bg" cx={size / 2} cy={size / 2} r={radius} />
        <circle
          className="score-ring-fill"
          cx={size / 2} cy={size / 2} r={radius}
          stroke={color}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="score-ring-value" style={{ color }}>{score}</div>
      <div className="score-ring-label" style={{ position: 'absolute', bottom: -24, left: 0, right: 0 }}>{label}</div>
    </div>
  );
}

export default function DashboardPage() {
  const [profile, setProfile] = useState({
    name: '', cgpa: 7.5, skills: ['JavaScript', 'React', 'Python', 'Node.js', 'SQL'],
    projects: 3, hasInternship: true, branch: 'Computer Science',
  });
  const [showProfileForm, setShowProfileForm] = useState(false);

  const prediction = predictPlacement({
    cgpa: profile.cgpa,
    skills_count: profile.skills.length,
    projects_count: profile.projects,
    has_internship: profile.hasInternship,
    branch: profile.branch,
  });

  const realityScore = calculateRealityScore({
    cgpa: profile.cgpa,
    atsScore: 65,
    skillMatchPercent: Math.min(profile.skills.length * 12, 100),
    projectCount: profile.projects,
    mockInterviewScore: 50,
  });

  const verdict = getRealityVerdict(realityScore.total);
  const companies = getCompanyReadiness(realityScore.total);
  const stats = getPlacementStats();

  const radarData = [
    { subject: 'CGPA', A: realityScore.cgpa_score, fullMark: 100 },
    { subject: 'ATS Score', A: realityScore.ats_score, fullMark: 100 },
    { subject: 'Skill Match', A: realityScore.skill_match_score, fullMark: 100 },
    { subject: 'Projects', A: realityScore.project_quality_score, fullMark: 100 },
    { subject: 'Interview', A: realityScore.mock_interview_score, fullMark: 100 },
  ];

  const companyChartData = companies.slice(0, 6).map(c => ({
    name: c.company, readiness: c.readiness,
  }));

  const placementPieData = [
    { name: 'Placed', value: stats.placed_count, color: '#10b981' },
    { name: 'Not Placed', value: stats.not_placed_count, color: '#ef4444' },
  ];

  // Load profile from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('student_profile');
    if (saved) {
      try {
        setProfile(JSON.parse(saved));
      } catch { /* ignore */ }
    }
  }, []);

  const saveProfile = () => {
    localStorage.setItem('student_profile', JSON.stringify(profile));
    setShowProfileForm(false);
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>Dashboard</h1>
          <p>Your placement readiness at a glance</p>
        </div>
        <button className="btn btn-secondary" onClick={() => setShowProfileForm(!showProfileForm)}>
          {showProfileForm ? 'Close' : 'Edit Profile'}
        </button>
      </div>

      {/* Quick Profile Form */}
      {showProfileForm && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="glass-card-static"
          style={{ marginBottom: 24 }}
        >
          <h3 style={{ marginBottom: 16, fontWeight: 700 }}>Update Your Profile</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label className="label">Name</label>
              <input className="input" value={profile.name} onChange={e => setProfile({ ...profile, name: e.target.value })} placeholder="Your name" />
            </div>
            <div>
              <label className="label">CGPA</label>
              <input className="input" type="number" step="0.1" min="0" max="10" value={profile.cgpa} onChange={e => setProfile({ ...profile, cgpa: parseFloat(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="label">Branch</label>
              <select className="input select" value={profile.branch} onChange={e => setProfile({ ...profile, branch: e.target.value })}>
                <option>Computer Science</option>
                <option>Information Technology</option>
                <option>Electronics</option>
                <option>Electrical</option>
                <option>Mechanical</option>
                <option>Civil</option>
              </select>
            </div>
            <div>
              <label className="label">Number of Projects</label>
              <input className="input" type="number" min="0" max="20" value={profile.projects} onChange={e => setProfile({ ...profile, projects: parseInt(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="label">Has Internship?</label>
              <select className="input select" value={profile.hasInternship ? 'yes' : 'no'} onChange={e => setProfile({ ...profile, hasInternship: e.target.value === 'yes' })}>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
            </div>
            <div>
              <label className="label">Skills (comma separated)</label>
              <input className="input" value={profile.skills.join(', ')} onChange={e => setProfile({ ...profile, skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean) })} />
            </div>
          </div>
          <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={saveProfile}>Save Profile</button>
        </motion.div>
      )}

      {/* Top Stats Row */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          { label: 'Reality Score', value: Math.round(realityScore.total), icon: <Target size={20} />, color: verdict.color, suffix: '/100' },
          { label: 'Placement Probability', value: prediction.probability, icon: <TrendingUp size={20} />, color: '#6366f1', suffix: '%' },
          { label: 'Skills Count', value: profile.skills.length, icon: <Brain size={20} />, color: '#06b6d4', suffix: '' },
          { label: 'Projects', value: profile.projects, icon: <Briefcase size={20} />, color: '#f59e0b', suffix: '' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card stat-card"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="stat-label">{stat.label}</span>
              <div style={{ color: stat.color, opacity: 0.7 }}>{stat.icon}</div>
            </div>
            <div className="stat-value" style={{ color: stat.color }}>
              {stat.value}<span style={{ fontSize: 16, fontWeight: 600 }}>{stat.suffix}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Reality Score + Radar */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card-static"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontWeight: 700 }}>Reality Score Breakdown</h3>
            <span className="badge" style={{ background: `${verdict.color}20`, color: verdict.color }}>{verdict.label}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <ScoreRing score={Math.round(realityScore.total)} size={140} label="Overall" color={verdict.color} />
          </div>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', textAlign: 'center', marginBottom: 20, marginTop: 28 }}>{verdict.description}</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'CGPA Score (20%)', value: realityScore.cgpa_score },
              { label: 'ATS Score (25%)', value: realityScore.ats_score },
              { label: 'Skill Match (25%)', value: realityScore.skill_match_score },
              { label: 'Project Quality (15%)', value: realityScore.project_quality_score },
              { label: 'Mock Interview (15%)', value: realityScore.mock_interview_score },
            ].map((item, i) => (
              <div key={i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{item.label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{item.value}%</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-bar-fill" style={{ width: `${item.value}%` }} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card-static"
        >
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Skill Radar</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--border-color)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
              <Radar name="Your Profile" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 12 }}>
            {profile.skills.slice(0, 8).map((skill, i) => (
              <span key={i} className="badge badge-primary">{skill}</span>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Company Readiness + Placement Stats */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card-static"
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ fontWeight: 700 }}>Company Readiness</h3>
            <Link href="/companies" style={{ fontSize: 13, color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', gap: 4, textDecoration: 'none' }}>
              View All <ChevronRight size={14} />
            </Link>
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={companyChartData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
              <YAxis type="category" dataKey="name" width={80} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
                  borderRadius: 8, fontSize: 13,
                }}
              />
              <Bar dataKey="readiness" radius={[0, 4, 4, 0]}>
                {companyChartData.map((entry, i) => (
                  <Cell key={i} fill={entry.readiness >= 70 ? '#10b981' : entry.readiness >= 40 ? '#f59e0b' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card-static"
        >
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Placement Statistics</h3>
          <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
            <ResponsiveContainer width={160} height={160}>
              <PieChart>
                <Pie data={placementPieData} innerRadius={50} outerRadius={70} dataKey="value" stroke="none">
                  {placementPieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ flex: 1 }}>
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: '#10b981' }}>{stats.placement_rate}%</div>
                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Overall Placement Rate</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{stats.avg_salary ? `₹${(stats.avg_salary / 100000).toFixed(1)}L` : 'N/A'}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg Salary</div>
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{stats.workex_placed_pct}%</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Had Internship</div>
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{stats.avg_cgpa_placed}%</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Avg CGPA (Placed)</div>
                </div>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700 }}>{stats.total}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Profiles Analyzed</div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Prediction & Quick Actions */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="glass-card-static"
        >
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>
            <Users size={18} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            AI Placement Prediction
          </h3>
          <div style={{ background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)', padding: 20 }}>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 8 }}>Based on your profile, our AI predicts:</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#6366f1', marginBottom: 4 }}>
              {prediction.probability}% Placement Probability
            </div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
              Expected salary range: <strong style={{ color: 'var(--text-primary)' }}>{prediction.salary_range}</strong>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Best fit: {prediction.company_type}
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
              {prediction.similar_profiles_placed} similar profiles were placed out of 30 analyzed
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="glass-card-static"
        >
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>
            <BarChart3 size={18} style={{ marginRight: 8, verticalAlign: 'middle' }} />
            Quick Actions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { href: '/resume/upload', icon: <FileText size={18} />, label: 'Upload Resume', desc: 'Get AI-powered ATS analysis' },
              { href: '/chat', icon: <Brain size={18} />, label: 'Ask AI Mentor', desc: 'Get career guidance instantly' },
              { href: '/mock-interview', icon: <Award size={18} />, label: 'Start Mock Interview', desc: 'Practice with AI interviewer' },
              { href: '/roadmap', icon: <Target size={18} />, label: 'Generate Roadmap', desc: 'Personalized study plan' },
            ].map((action, i) => (
              <Link
                key={i}
                href={action.href}
                className="glass-card"
                style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14, textDecoration: 'none', color: 'inherit' }}
              >
                <div style={{ color: 'var(--accent-primary)' }}>{action.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{action.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{action.desc}</div>
                </div>
                <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
