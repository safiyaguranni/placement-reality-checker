'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mic, Send, Loader2, Bot, User, BarChart3, Play, Square } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

const companies = ['Google', 'Amazon', 'Microsoft', 'TCS', 'Infosys', 'Wipro', 'Flipkart', 'Walmart'];

export default function MockInterviewPage() {
  const [company, setCompany] = useState('Amazon');
  const [interviewType, setInterviewType] = useState('Technical');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const [questionCount, setQuestionCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startInterview = async () => {
    setIsActive(true);
    setMessages([]);
    setQuestionCount(0);
    setIsStreaming(true);

    try {
      const res = await fetch('/api/mock-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'start', company_target: company }),
      });

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader');

      const decoder = new TextDecoder();
      let content = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                content += parsed.content;
                setMessages([{ role: 'assistant', content }]);
              }
            } catch { /* skip */ }
          }
        }
      }
      setQuestionCount(1);
    } catch (error) {
      console.error(error);
      setMessages([{
        role: 'assistant',
        content: '⚠️ Could not start interview. Please check your Groq API key.',
      }]);
    } finally {
      setIsStreaming(false);
    }
  };

  const sendResponse = async () => {
    if (!input.trim() || isStreaming) return;

    const userMsg: Message = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsStreaming(true);

    try {
      const res = await fetch('/api/mock-interview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'continue',
          messages: newMessages,
          company_target: company,
        }),
      });

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader');

      const decoder = new TextDecoder();
      let content = '';
      setMessages([...newMessages, { role: 'assistant', content: '' }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              if (parsed.content) {
                content += parsed.content;
                setMessages([...newMessages, { role: 'assistant', content }]);
              }
            } catch { /* skip */ }
          }
        }
      }
      setQuestionCount(prev => prev + 1);
    } catch (error) {
      console.error(error);
    } finally {
      setIsStreaming(false);
    }
  };

  const endInterview = () => {
    setIsActive(false);
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `\n\n---\n\n📋 **Interview Summary**\nCompany: ${company}\nType: ${interviewType}\nQuestions asked: ${questionCount}\n\nFor detailed feedback, go to the Dashboard to see your updated scores.`,
    }]);
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div className="page-header">
        <h1>Mock Interview Simulator</h1>
        <p>Practice with an AI interviewer and get real-time feedback</p>
      </div>

      {/* Config */}
      {!isActive && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card-static"
          style={{ marginBottom: 24 }}
        >
          <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Interview Setup</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 16, marginBottom: 20 }}>
            <div>
              <label className="label">Target Company</label>
              <select className="input select" value={company} onChange={e => setCompany(e.target.value)}>
                {companies.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Interview Type</label>
              <select className="input select" value={interviewType} onChange={e => setInterviewType(e.target.value)}>
                <option>Technical</option>
                <option>HR / Behavioral</option>
                <option>DSA</option>
                <option>System Design</option>
              </select>
            </div>
          </div>

          <button className="btn btn-primary btn-lg" onClick={startInterview}>
            <Play size={18} /> Start Mock Interview
          </button>

          <div style={{ marginTop: 20, padding: 16, background: 'var(--bg-glass)', borderRadius: 'var(--radius-md)' }}>
            <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Interview Flow</h4>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              {['1. Introduction', '2. Technical/DSA', '3. Behavioral', '4. Feedback'].map((step, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{
                    width: 24, height: 24, borderRadius: '50%',
                    background: 'var(--accent-gradient)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, color: 'white',
                  }}>
                    {i + 1}
                  </div>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{step.split('. ')[1]}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Interview Chat */}
      {(isActive || messages.length > 0) && (
        <div className="glass-card-static chat-container">
          {isActive && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 16, borderBottom: '1px solid var(--border-color)', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981', animation: 'pulse 2s infinite' }} />
                <span style={{ fontSize: 14, fontWeight: 600 }}>{company} Interview — {interviewType}</span>
                <span className="badge badge-primary">Q{questionCount}</span>
              </div>
              <button className="btn btn-danger btn-sm" onClick={endInterview}>
                <Square size={14} /> End Interview
              </button>
            </div>
          )}

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`chat-bubble ${msg.role}`}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  {msg.role === 'assistant' ? <Bot size={14} /> : <User size={14} />}
                  <span style={{ fontSize: 11, opacity: 0.6, fontWeight: 600 }}>
                    {msg.role === 'assistant' ? 'Interviewer' : 'You'}
                  </span>
                </div>
                {msg.content}
              </motion.div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {isActive && (
            <div className="chat-input-area">
              <input
                className="input"
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendResponse()}
                placeholder="Type your answer..."
                disabled={isStreaming}
              />
              <button
                className="btn btn-primary btn-icon"
                onClick={sendResponse}
                disabled={isStreaming || !input.trim()}
                style={{ width: 44, height: 44 }}
              >
                {isStreaming ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={18} />}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
