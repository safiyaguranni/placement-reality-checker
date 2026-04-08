'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { 
  Target, FileText, MessageSquare, Mic, Map, Building2, 
  TrendingUp, Zap, Shield, Brain, ArrowRight 
} from 'lucide-react';

const features = [
  {
    icon: <Target size={24} />,
    title: 'Reality Score',
    description: 'Get an honest, multi-factor assessment of your placement readiness based on real data.',
    gradient: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
  },
  {
    icon: <FileText size={24} />,
    title: 'AI Resume Analysis',
    description: 'NLP-powered ATS scoring, skill extraction, and AI-driven improvement suggestions.',
    gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
  },
  {
    icon: <MessageSquare size={24} />,
    title: 'AI Career Mentor',
    description: '24/7 AI chatbot with 6 modes: career guidance, doubt solving, daily challenges, and more.',
    gradient: 'linear-gradient(135deg, #10b981, #22c55e)',
  },
  {
    icon: <Mic size={24} />,
    title: 'Mock Interviews',
    description: 'Multi-round interview simulator with real-time feedback and company-specific preparation.',
    gradient: 'linear-gradient(135deg, #f97316, #ef4444)',
  },
  {
    icon: <Map size={24} />,
    title: 'Personalized Roadmap',
    description: 'Day-by-day study plan tailored to your skills, target companies, and timeline.',
    gradient: 'linear-gradient(135deg, #ec4899, #8b5cf6)',
  },
  {
    icon: <Building2 size={24} />,
    title: 'Company Readiness',
    description: 'Know exactly where you stand for each company — from TCS to Google.',
    gradient: 'linear-gradient(135deg, #f59e0b, #f97316)',
  },
];

const stats = [
  { value: '3,000+', label: 'Profiles Analyzed' },
  { value: '85%', label: 'Prediction Accuracy' },
  { value: '6', label: 'AI Chat Modes' },
  { value: '100+', label: 'Companies Tracked' },
];

export default function LandingPage() {
  return (
    <div style={{ marginLeft: 'calc(-1 * var(--sidebar-width))', width: '100vw' }}>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-bg-glow primary" />
        <div className="hero-bg-glow secondary" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <div style={{ marginBottom: 20 }}>
            <span className="badge badge-primary" style={{ fontSize: 13, padding: '6px 16px' }}>
              <Zap size={14} /> AI-Powered Platform
            </span>
          </div>

          <h1 className="hero-title">
            Your Placement<br />
            <span>Reality Check</span>
          </h1>

          <p className="hero-subtitle">
            Stop guessing. Start knowing. Get an honest, data-backed view of your placement 
            chances — and a personalized roadmap to improve.
          </p>

          <div className="hero-cta">
            <Link href="/dashboard" className="btn btn-primary btn-lg">
              Get Started <ArrowRight size={18} />
            </Link>
            <Link href="/chat" className="btn btn-secondary btn-lg">
              <Brain size={18} /> Talk to AI Mentor
            </Link>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          style={{
            display: 'flex', gap: 48, marginTop: 60, flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {stats.map((stat, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{
                fontSize: 32, fontWeight: 800,
                background: 'var(--accent-gradient)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}>
                {stat.value}
              </div>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>
                {stat.label}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Features */}
        <div className="hero-features">
          {features.map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 + i * 0.1 }}
              className="glass-card feature-card"
            >
              <div
                className="feature-icon"
                style={{ background: feature.gradient, color: 'white' }}
              >
                {feature.icon}
              </div>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.2 }}
          style={{ marginTop: 80, display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <Shield size={16} style={{ color: 'var(--text-muted)' }} />
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>
            No login required • Free to use • Data stays on your device
          </span>
        </motion.div>
      </section>

      {/* How it works */}
      <section style={{ padding: '80px 40px', textAlign: 'center', maxWidth: 900, margin: '0 auto' }}>
        <h2 style={{ fontSize: 32, fontWeight: 800, marginBottom: 40, letterSpacing: '-0.02em' }}>
          How It Works
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32 }}>
          {[
            { step: '01', title: 'Create Profile', desc: 'Enter your academic details, skills, and projects' },
            { step: '02', title: 'Upload Resume', desc: 'Drag & drop your PDF for AI-powered analysis' },
            { step: '03', title: 'Get Reality Score', desc: 'See where you truly stand with data-driven insights' },
            { step: '04', title: 'Follow Roadmap', desc: 'Execute your personalized preparation plan' },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15 }}
              viewport={{ once: true }}
            >
              <div style={{
                fontSize: 48, fontWeight: 900, lineHeight: 1,
                background: 'var(--accent-gradient)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                marginBottom: 12,
              }}>
                {item.step}
              </div>
              <h3 style={{ fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.5 }}>{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
