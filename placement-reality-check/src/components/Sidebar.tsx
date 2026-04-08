'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FileText, MessageSquare, Mic, Map, Building2,
  Trophy, TrendingUp, GitCompare, StickyNote, Sun, Moon, Menu, X, Target
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { useState, useEffect } from 'react';

const navItems = [
  { section: 'Main' },
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/resume/upload', icon: FileText, label: 'Resume Upload' },
  { href: '/resume/analysis', icon: Target, label: 'Resume Analysis' },
  { section: 'AI Tools' },
  { href: '/chat', icon: MessageSquare, label: 'AI Mentor Chat' },
  { href: '/mock-interview', icon: Mic, label: 'Mock Interview' },
  { href: '/roadmap', icon: Map, label: 'Study Roadmap' },
  { section: 'Explore' },
  { href: '/companies', icon: Building2, label: 'Companies' },
  { href: '/leaderboard', icon: Trophy, label: 'Leaderboard' },
  { href: '/progress', icon: TrendingUp, label: 'Progress' },
  { href: '/compare', icon: GitCompare, label: 'JD Compare' },
  { section: 'Resources' },
  { href: '/notes', icon: StickyNote, label: 'My Notes' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useAppStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'dark' | 'light' | null;
    if (savedTheme) {
      document.documentElement.setAttribute('data-theme', savedTheme);
      if (savedTheme !== theme) toggleTheme();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Don't show sidebar on landing page
  if (pathname === '/') return null;

  return (
    <>
      {/* Mobile Header */}
      <div className="mobile-header">
        <button className="btn btn-ghost btn-icon" onClick={() => setMobileOpen(true)}>
          <Menu size={20} />
        </button>
        <h1 style={{ fontSize: 14, fontWeight: 700, background: 'var(--accent-gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Placement Reality Check
        </h1>
      </div>

      {/* Overlay */}
      <div
        className={`sidebar-overlay ${mobileOpen ? 'visible' : ''}`}
        onClick={() => setMobileOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${mobileOpen ? 'open' : ''}`}>
        <div className="sidebar-logo">
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'var(--accent-gradient)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 18, color: 'white', fontWeight: 800
          }}>
            P
          </div>
          <h1>Placement Reality Check</h1>
          <button
            className="btn btn-ghost btn-icon"
            onClick={() => setMobileOpen(false)}
            style={{ marginLeft: 'auto', display: mobileOpen ? 'flex' : 'none' }}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav">
          {navItems.map((item, i) => {
            if ('section' in item && !('href' in item)) {
              return <div key={i} className="nav-section">{item.section}</div>;
            }
            if ('href' in item) {
              const Icon = item.icon!;
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname?.startsWith(item.href!));
              return (
                <Link
                  key={item.href}
                  href={item.href!}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            }
            return null;
          })}
        </nav>

        {/* Theme Toggle */}
        <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border-color)' }}>
          <button className="nav-link" onClick={toggleTheme} style={{ position: 'relative' }}>
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </button>
        </div>
      </aside>
    </>
  );
}
