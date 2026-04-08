'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Map, Loader2, CheckCircle, Circle, Clock, Play } from 'lucide-react';

interface RoadmapTask {
  day: number;
  task: string;
  topic: string;
  category: string;
  hours?: number;
  status: 'pending' | 'in_progress' | 'completed';
}

const categoryColors: Record<string, string> = {
  DSA: '#6366f1',
  CoreCS: '#06b6d4',
  Projects: '#f59e0b',
  SoftSkills: '#ec4899',
  MockInterview: '#10b981',
};

export default function RoadmapPage() {
  const [skills, setSkills] = useState('JavaScript, React, Python, Node.js');
  const [cgpa, setCgpa] = useState('7.5');
  const [targetCompanies, setTargetCompanies] = useState('Amazon, TCS, Infosys');
  const [weeks, setWeeks] = useState('8');
  const [roadmap, setRoadmap] = useState<RoadmapTask[]>([]);
  const [loading, setLoading] = useState(false);

  const generateRoadmap = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/roadmap/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skills: skills.split(',').map(s => s.trim()),
          cgpa: parseFloat(cgpa),
          target_companies: targetCompanies.split(',').map(s => s.trim()),
          weeks_available: parseInt(weeks),
        }),
      });
      const data = await res.json();
      if (data.plan && data.plan.length > 0) {
        setRoadmap(data.plan.map((item: RoadmapTask) => ({ ...item, status: 'pending' })));
      } else {
        // Fallback sample roadmap
        setRoadmap(getSampleRoadmap());
      }
    } catch (error) {
      console.error(error);
      setRoadmap(getSampleRoadmap());
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (index: number) => {
    setRoadmap(prev => prev.map((task, i) => {
      if (i !== index) return task;
      const next = task.status === 'pending' ? 'in_progress' :
        task.status === 'in_progress' ? 'completed' : 'pending';
      return { ...task, status: next };
    }));
  };

  const completedCount = roadmap.filter(t => t.status === 'completed').length;
  const progressPct = roadmap.length > 0 ? Math.round((completedCount / roadmap.length) * 100) : 0;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Study Roadmap</h1>
        <p>Generate a personalized placement preparation plan powered by AI</p>
      </div>

      {/* Generator Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card-static"
        style={{ marginBottom: 24 }}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
          <div>
            <label className="label">Your Skills</label>
            <input className="input" value={skills} onChange={e => setSkills(e.target.value)} placeholder="Comma separated" />
          </div>
          <div>
            <label className="label">CGPA</label>
            <input className="input" type="number" step="0.1" value={cgpa} onChange={e => setCgpa(e.target.value)} />
          </div>
          <div>
            <label className="label">Target Companies</label>
            <input className="input" value={targetCompanies} onChange={e => setTargetCompanies(e.target.value)} placeholder="Comma separated" />
          </div>
          <div>
            <label className="label">Weeks Available</label>
            <input className="input" type="number" value={weeks} onChange={e => setWeeks(e.target.value)} />
          </div>
        </div>
        <button className="btn btn-primary" onClick={generateRoadmap} disabled={loading}>
          {loading ? <><Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> Generating...</> : <><Map size={16} /> Generate Roadmap</>}
        </button>
      </motion.div>

      {/* Progress bar */}
      {roadmap.length > 0 && (
        <div className="glass-card-static" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span style={{ fontSize: 14, fontWeight: 600 }}>Progress</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--accent-primary)' }}>{completedCount}/{roadmap.length} tasks ({progressPct}%)</span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${progressPct}%`, background: 'var(--accent-gradient-success)' }} />
          </div>
        </div>
      )}

      {/* Timeline */}
      {roadmap.length > 0 && (
        <div className="timeline">
          {roadmap.map((task, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className={`timeline-item ${task.status}`}
            >
              <div className="timeline-dot" />
              <div
                className="glass-card"
                style={{ cursor: 'pointer', padding: 16 }}
                onClick={() => toggleTask(i)}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  {task.status === 'completed' ? (
                    <CheckCircle size={18} style={{ color: 'var(--success)' }} />
                  ) : task.status === 'in_progress' ? (
                    <Play size={18} style={{ color: 'var(--accent-primary)' }} />
                  ) : (
                    <Circle size={18} style={{ color: 'var(--text-muted)' }} />
                  )}
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-muted)' }}>Day {task.day}</span>
                  <span
                    className="badge"
                    style={{
                      background: `${categoryColors[task.category] || 'var(--accent-primary)'}20`,
                      color: categoryColors[task.category] || 'var(--accent-primary)',
                    }}
                  >
                    {task.category}
                  </span>
                  {task.hours && (
                    <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Clock size={12} /> {task.hours}h
                    </span>
                  )}
                </div>
                <div style={{
                  fontSize: 14, fontWeight: 600,
                  textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                  opacity: task.status === 'completed' ? 0.6 : 1,
                }}>
                  {task.task}
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>{task.topic}</div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

function getSampleRoadmap(): RoadmapTask[] {
  return [
    { day: 1, task: 'Solve 5 easy array problems on LeetCode', topic: 'Arrays', category: 'DSA', hours: 3, status: 'pending' },
    { day: 1, task: 'Review OS: Process vs Thread concepts', topic: 'Operating Systems', category: 'CoreCS', hours: 2, status: 'pending' },
    { day: 2, task: 'Solve 3 medium string problems', topic: 'Strings', category: 'DSA', hours: 3, status: 'pending' },
    { day: 2, task: 'Build a REST API for a todo app', topic: 'Backend Development', category: 'Projects', hours: 2, status: 'pending' },
    { day: 3, task: 'Practice linked list operations', topic: 'Linked Lists', category: 'DSA', hours: 3, status: 'pending' },
    { day: 3, task: 'Review DBMS: Normalization (1NF - BCNF)', topic: 'Database Management', category: 'CoreCS', hours: 2, status: 'pending' },
    { day: 4, task: 'Solve 5 stack/queue problems', topic: 'Stacks & Queues', category: 'DSA', hours: 3, status: 'pending' },
    { day: 4, task: 'Practice "Tell me about yourself"', topic: 'Interview Prep', category: 'SoftSkills', hours: 1, status: 'pending' },
    { day: 5, task: 'Binary tree traversals (inorder, preorder, postorder)', topic: 'Trees', category: 'DSA', hours: 3, status: 'pending' },
    { day: 5, task: 'Mock interview practice (HR round)', topic: 'Mock Interview', category: 'MockInterview', hours: 1, status: 'pending' },
    { day: 6, task: 'Solve 3 medium graph problems (BFS/DFS)', topic: 'Graphs', category: 'DSA', hours: 3, status: 'pending' },
    { day: 6, task: 'Build portfolio project frontend', topic: 'Frontend Development', category: 'Projects', hours: 2, status: 'pending' },
    { day: 7, task: 'Review week 1 & solve 5 mixed problems', topic: 'Revision', category: 'DSA', hours: 4, status: 'pending' },
    { day: 7, task: 'Review CN: TCP/UDP, OSI model', topic: 'Computer Networks', category: 'CoreCS', hours: 2, status: 'pending' },
  ];
}
