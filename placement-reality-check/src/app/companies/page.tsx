'use client';

import { motion } from 'framer-motion';
import { Building2, ChevronRight, Target, TrendingUp, Users } from 'lucide-react';
import { getCompanyReadiness } from '@/lib/reality-score';
import Link from 'next/link';

const companyDetails: Record<string, { logo: string; type: string; description: string; skills: string[] }> = {
  Google: { logo: '🔵', type: 'Product (FAANG)', description: 'Focuses on DSA, System Design, and problem-solving ability', skills: ['DSA', 'System Design', 'Problem Solving', 'Behavioral'] },
  Amazon: { logo: '🟠', type: 'Product (FAANG)', description: 'Leadership Principles, DSA, and scalable system design', skills: ['DSA', 'Leadership Principles', 'System Design', 'OOP'] },
  Microsoft: { logo: '🟢', type: 'Product (FAANG)', description: 'DSA, problem solving, and coding proficiency', skills: ['DSA', 'C++/Java', 'System Design', 'OS Concepts'] },
  Flipkart: { logo: '🟡', type: 'Product', description: 'DSA, system design for e-commerce scale', skills: ['DSA', 'Java/Python', 'Microservices', 'SQL'] },
  Walmart: { logo: '🔵', type: 'Product', description: 'Problem solving and system design for retail tech', skills: ['DSA', 'System Design', 'Java', 'Cloud'] },
  Deloitte: { logo: '🟢', type: 'Consulting', description: 'Aptitude, communication, and technical fundamentals', skills: ['Aptitude', 'Communication', 'SQL', 'Java'] },
  TCS: { logo: '🔴', type: 'Service', description: 'Aptitude, coding basics, and communication skills', skills: ['Aptitude', 'Basic Coding', 'English', 'Reasoning'] },
  Infosys: { logo: '🟦', type: 'Service', description: 'Coding, aptitude, and domain knowledge', skills: ['Java/Python', 'Aptitude', 'SQL', 'Puzzle Solving'] },
  Wipro: { logo: '🌸', type: 'Service', description: 'Aptitude tests, coding, and communication assessment', skills: ['Aptitude', 'Basic DSA', 'English', 'Logical Reasoning'] },
  Cognizant: { logo: '🔷', type: 'Service', description: 'Communication, aptitude, and coding skills', skills: ['Aptitude', 'Communication', 'Java', 'SQL'] },
};

export default function CompaniesPage() {
  const companies = getCompanyReadiness(60); // Default reality score of 60

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Company Readiness</h1>
        <p>See how ready you are for each company based on your profile</p>
      </div>

      <div className="company-grid">
        {companies.map((company, i) => {
          const details = companyDetails[company.company];
          const readinessColor = company.readiness >= 70 ? '#10b981' : company.readiness >= 40 ? '#f59e0b' : '#ef4444';

          return (
            <motion.div
              key={company.company}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card"
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: 28 }}>{details?.logo || '🏢'}</span>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700 }}>{company.company}</h3>
                    <span className="badge" style={{
                      background: company.type === 'product' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                      color: company.type === 'product' ? '#818cf8' : '#f59e0b',
                    }}>
                      {details?.type || company.type}
                    </span>
                  </div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: readinessColor }}>{company.readiness}%</div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Ready</div>
                </div>
              </div>

              <div className="progress-bar" style={{ marginBottom: 12 }}>
                <div className="progress-bar-fill" style={{ width: `${company.readiness}%`, background: readinessColor }} />
              </div>

              <p style={{ fontSize: 13, color: 'var(--text-secondary)', marginBottom: 12 }}>{details?.description}</p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {details?.skills.map((skill, j) => (
                  <span key={j} className="badge badge-primary" style={{ fontSize: 10 }}>{skill}</span>
                ))}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
