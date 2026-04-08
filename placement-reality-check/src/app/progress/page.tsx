'use client';

import { motion } from 'framer-motion';
import { TrendingUp, Calendar, Target, Zap } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, AreaChart, Area } from 'recharts';

// Sample progress data
const weeklyProgress = [
  { week: 'W1', score: 35, problems: 5, hours: 8 },
  { week: 'W2', score: 42, problems: 12, hours: 14 },
  { week: 'W3', score: 48, problems: 20, hours: 18 },
  { week: 'W4', score: 55, problems: 32, hours: 22 },
  { week: 'W5', score: 60, problems: 45, hours: 25 },
  { week: 'W6', score: 64, problems: 55, hours: 28 },
  { week: 'W7', score: 70, problems: 68, hours: 30 },
  { week: 'W8', score: 75, problems: 82, hours: 35 },
];

// Activity heatmap data (last 12 weeks)
const generateHeatmap = () => {
  const data = [];
  for (let week = 0; week < 12; week++) {
    for (let day = 0; day < 7; day++) {
      data.push({
        week,
        day,
        value: Math.floor(Math.random() * 5),
      });
    }
  }
  return data;
};

const heatmapData = generateHeatmap();
const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const heatColors = ['var(--bg-glass)', 'rgba(99, 102, 241, 0.2)', 'rgba(99, 102, 241, 0.4)', 'rgba(99, 102, 241, 0.6)', 'rgba(99, 102, 241, 0.9)'];

const milestones = [
  { title: 'First Resume Upload', date: '2 weeks ago', icon: '📄', completed: true },
  { title: '50 LeetCode Problems', date: '1 week ago', icon: '💻', completed: true },
  { title: 'Mock Interview Score > 60', date: '3 days ago', icon: '🎤', completed: true },
  { title: 'Reality Score > 70', date: 'Today!', icon: '🎯', completed: true },
  { title: '100 LeetCode Problems', date: 'In progress', icon: '🔥', completed: false },
  { title: 'Reality Score > 80', date: 'Upcoming', icon: '⭐', completed: false },
];

export default function ProgressPage() {
  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Progress Tracker</h1>
        <p>Track your placement preparation journey over time</p>
      </div>

      {/* Stats Row */}
      <div className="grid-4" style={{ marginBottom: 24 }}>
        {[
          { label: 'Current Streak', value: '7 days', icon: <Zap size={20} />, color: '#f97316' },
          { label: 'Total Hours', value: '180h', icon: <Calendar size={20} />, color: '#6366f1' },
          { label: 'Problems Solved', value: '82', icon: <Target size={20} />, color: '#10b981' },
          { label: 'Score Growth', value: '+40pts', icon: <TrendingUp size={20} />, color: '#06b6d4' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card stat-card"
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span className="stat-label">{stat.label}</span>
              <div style={{ color: stat.color, opacity: 0.7 }}>{stat.icon}</div>
            </div>
            <div className="stat-value" style={{ color: stat.color }}>{stat.value}</div>
          </motion.div>
        ))}
      </div>

      {/* Score Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card-static"
        style={{ marginBottom: 24 }}
      >
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Reality Score Trend</h3>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={weeklyProgress}>
            <defs>
              <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} domain={[0, 100]} />
            <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 8 }} />
            <Area type="monotone" dataKey="score" stroke="#6366f1" fill="url(#scoreGrad)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Activity Heatmap + Milestones */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card-static"
        >
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Activity Heatmap</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingTop: 2 }}>
              {dayLabels.map(d => (
                <div key={d} style={{ fontSize: 10, color: 'var(--text-muted)', height: 16, lineHeight: '16px' }}>{d}</div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 3, overflow: 'auto' }}>
              {Array.from({ length: 12 }, (_, week) => (
                <div key={week} style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {Array.from({ length: 7 }, (_, day) => {
                    const cell = heatmapData.find(d => d.week === week && d.day === day);
                    return (
                      <div
                        key={day}
                        title={`Week ${week + 1}, ${dayLabels[day]}: ${cell?.value || 0} activities`}
                        style={{
                          width: 16, height: 16, borderRadius: 3,
                          background: heatColors[cell?.value || 0],
                        }}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12, justifyContent: 'flex-end' }}>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>Less</span>
            {heatColors.map((c, i) => (
              <div key={i} style={{ width: 12, height: 12, borderRadius: 2, background: c }} />
            ))}
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>More</span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card-static"
        >
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Milestones</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {milestones.map((m, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                opacity: m.completed ? 1 : 0.5,
              }}>
                <span style={{ fontSize: 20 }}>{m.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, textDecoration: m.completed ? 'none' : 'none' }}>{m.title}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{m.date}</div>
                </div>
                {m.completed && <span style={{ color: 'var(--success)', fontSize: 12 }}>✓</span>}
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Problems Solved Trend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="glass-card-static"
      >
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Problems Solved Over Time</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={weeklyProgress}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
            <XAxis dataKey="week" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: 8 }} />
            <Line type="monotone" dataKey="problems" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
            <Line type="monotone" dataKey="hours" stroke="#f59e0b" strokeWidth={2} dot={{ r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
