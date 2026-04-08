'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Flame, Star, Crown } from 'lucide-react';

interface LeaderboardEntry {
  rank: number;
  name: string;
  branch: string;
  points: number;
  streak: number;
  badges: string[];
  realityScore: number;
}

const sampleLeaderboard: LeaderboardEntry[] = [
  { rank: 1, name: 'Arjun Sharma', branch: 'CSE', points: 2450, streak: 14, badges: ['🏆', '🔥', '📄'], realityScore: 89 },
  { rank: 2, name: 'Priya Patel', branch: 'IT', points: 2380, streak: 12, badges: ['🏆', '📄'], realityScore: 85 },
  { rank: 3, name: 'Rahul Verma', branch: 'CSE', points: 2210, streak: 10, badges: ['🔥', '🎯'], realityScore: 82 },
  { rank: 4, name: 'Sneha Gupta', branch: 'ECE', points: 2050, streak: 8, badges: ['📄', '🎯'], realityScore: 78 },
  { rank: 5, name: 'Vikram Singh', branch: 'CSE', points: 1920, streak: 7, badges: ['🔥'], realityScore: 75 },
  { rank: 6, name: 'Ananya Reddy', branch: 'IT', points: 1850, streak: 5, badges: ['📄'], realityScore: 72 },
  { rank: 7, name: 'Karthik Nair', branch: 'CSE', points: 1700, streak: 4, badges: ['🎯'], realityScore: 68 },
  { rank: 8, name: 'Ishita Joshi', branch: 'ECE', points: 1580, streak: 3, badges: [], realityScore: 65 },
  { rank: 9, name: 'Deepak Kumar', branch: 'ME', points: 1420, streak: 2, badges: [], realityScore: 60 },
  { rank: 10, name: 'Meera Iyer', branch: 'CSE', points: 1350, streak: 1, badges: ['📄'], realityScore: 58 },
];

const badgeInfo: Record<string, { name: string; desc: string }> = {
  '🏆': { name: 'ATS Pro', desc: 'Resume score > 80' },
  '🔥': { name: 'Streak Warrior', desc: '7+ day streak' },
  '📄': { name: 'Resume Master', desc: '3+ resume uploads' },
  '🎯': { name: 'Mock Master', desc: '5+ mock interviews' },
};

export default function LeaderboardPage() {
  const [filter, setFilter] = useState('all');

  const filtered = filter === 'all' ? sampleLeaderboard :
    sampleLeaderboard.filter(e => e.branch === filter);

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Leaderboard</h1>
        <p>Compete with peers and track your placement preparation progress</p>
      </div>

      {/* Top 3 Podium */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginBottom: 32, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        {[sampleLeaderboard[1], sampleLeaderboard[0], sampleLeaderboard[2]].map((entry, i) => {
          const isFirst = i === 1;
          const heights = [140, 180, 120];
          const colors = ['#C0C0C0', '#FFD700', '#CD7F32'];
          const icons = [<Medal key="s" size={24} />, <Crown key="g" size={28} />, <Medal key="b" size={24} />];

          return (
            <motion.div
              key={entry.rank}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.15 }}
              className="glass-card-static"
              style={{
                textAlign: 'center', padding: '20px 24px',
                minWidth: isFirst ? 180 : 150,
                minHeight: heights[i],
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                border: isFirst ? `2px solid ${colors[i]}40` : undefined,
              }}
            >
              <div style={{ color: colors[i], marginBottom: 8 }}>{icons[i]}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{entry.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 8 }}>{entry.branch}</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: colors[i] }}>{entry.points}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>points</div>
              <div style={{ marginTop: 8, display: 'flex', gap: 4 }}>
                {entry.badges.map((b, j) => (
                  <span key={j} title={badgeInfo[b]?.name}>{b}</span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Filter Tabs */}
      <div className="tabs" style={{ marginBottom: 20 }}>
        {['all', 'CSE', 'IT', 'ECE', 'ME'].map(f => (
          <button key={f} className={`tab ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
            {f === 'all' ? 'All' : f}
          </button>
        ))}
      </div>

      {/* Badges Legend */}
      <div className="glass-card-static" style={{ marginBottom: 20, padding: 16 }}>
        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
          {Object.entries(badgeInfo).map(([emoji, info]) => (
            <div key={emoji} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
              <span>{emoji}</span>
              <span style={{ color: 'var(--text-secondary)' }}>{info.name}: {info.desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="glass-card-static" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Student</th>
              <th>Branch</th>
              <th>Points</th>
              <th>Streak</th>
              <th>Badges</th>
              <th>Reality Score</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((entry, i) => (
              <motion.tr
                key={entry.rank}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <td>
                  <span style={{
                    fontWeight: 800,
                    color: entry.rank <= 3 ? ['#FFD700', '#C0C0C0', '#CD7F32'][entry.rank - 1] : 'var(--text-secondary)',
                  }}>
                    #{entry.rank}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>{entry.name}</td>
                <td><span className="badge badge-primary">{entry.branch}</span></td>
                <td style={{ fontWeight: 700 }}>{entry.points.toLocaleString()}</td>
                <td>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Flame size={14} style={{ color: entry.streak >= 7 ? '#f97316' : 'var(--text-muted)' }} />
                    {entry.streak}d
                  </span>
                </td>
                <td>{entry.badges.join(' ') || '—'}</td>
                <td>
                  <span style={{
                    fontWeight: 700,
                    color: entry.realityScore >= 75 ? '#10b981' : entry.realityScore >= 55 ? '#f59e0b' : '#ef4444',
                  }}>
                    {entry.realityScore}
                  </span>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
