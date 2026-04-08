'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, Loader2, Bot, User, Sparkles, RotateCcw } from 'lucide-react';
import { ChatMode } from '@/types';

const chatModes: { key: ChatMode; label: string; icon: string; desc: string }[] = [
  { key: 'career_mentor', label: 'Career Mentor', icon: '🧭', desc: 'General career guidance' },
  { key: 'mock_interview', label: 'Mock Interview', icon: '🎤', desc: 'Practice interviews' },
  { key: 'study_planner', label: 'Study Planner', icon: '📅', desc: 'Get a study schedule' },
  { key: 'doubt_solver', label: 'Doubt Solver', icon: '🧠', desc: 'DSA & subject doubts' },
  { key: 'resume_reviewer', label: 'Resume Review', icon: '📄', desc: 'Resume-based Q&A' },
  { key: 'daily_challenge', label: 'Daily Challenge', icon: '🔥', desc: 'Daily DSA problems' },
];

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatPage() {
  const [mode, setMode] = useState<ChatMode>('career_mentor');
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isStreaming) return;

    const userMessage: Message = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsStreaming(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, mode }),
      });

      if (!res.ok) throw new Error('Chat request failed');

      const reader = res.body?.getReader();
      if (!reader) throw new Error('No reader');

      const decoder = new TextDecoder();
      let assistantContent = '';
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
                assistantContent += parsed.content;
                setMessages([...newMessages, { role: 'assistant', content: assistantContent }]);
              }
            } catch { /* skip */ }
          }
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages([...newMessages, {
        role: 'assistant',
        content: '⚠️ Sorry, I encountered an error. Please check your Groq API key in .env.local and try again.',
      }]);
    } finally {
      setIsStreaming(false);
      inputRef.current?.focus();
    }
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto' }}>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1>AI Career Mentor</h1>
          <p>Chat with your AI-powered placement preparation assistant</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={clearChat}>
          <RotateCcw size={14} /> Clear Chat
        </button>
      </div>

      {/* Mode Selector */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 4 }}>
        {chatModes.map(m => (
          <button
            key={m.key}
            className={`btn ${mode === m.key ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => { setMode(m.key); clearChat(); }}
            style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
          >
            {m.icon} {m.label}
          </button>
        ))}
      </div>

      {/* Chat Area */}
      <div className="glass-card-static chat-container">
        <div className="chat-messages">
          {messages.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <Sparkles size={40} style={{ color: 'var(--accent-primary)', marginBottom: 16, opacity: 0.5 }} />
              <h3 style={{ fontWeight: 700, marginBottom: 8 }}>
                {chatModes.find(m => m.key === mode)?.icon} {chatModes.find(m => m.key === mode)?.label}
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', maxWidth: 400, margin: '0 auto' }}>
                {chatModes.find(m => m.key === mode)?.desc}. Start by typing a message below.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 24 }}>
                {mode === 'career_mentor' && ['What companies should I target?', 'How to prepare for placements?', 'Rate my skills'].map((q, i) => (
                  <button key={i} className="btn btn-secondary btn-sm" onClick={() => { setInput(q); }}>
                    {q}
                  </button>
                ))}
                {mode === 'doubt_solver' && ['Explain binary search', 'What is normalization in DBMS?', 'Time complexity of quicksort'].map((q, i) => (
                  <button key={i} className="btn btn-secondary btn-sm" onClick={() => { setInput(q); }}>
                    {q}
                  </button>
                ))}
                {mode === 'daily_challenge' && ['Give me today\'s challenge', 'I want a hard DSA problem', 'Aptitude question please'].map((q, i) => (
                  <button key={i} className="btn btn-secondary btn-sm" onClick={() => { setInput(q); }}>
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`chat-bubble ${msg.role}`}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                {msg.role === 'assistant' ? (
                  <Bot size={14} style={{ opacity: 0.6 }} />
                ) : (
                  <User size={14} style={{ opacity: 0.6 }} />
                )}
                <span style={{ fontSize: 11, opacity: 0.6, fontWeight: 600 }}>
                  {msg.role === 'assistant' ? 'AI Mentor' : 'You'}
                </span>
              </div>
              {msg.content}
              {isStreaming && i === messages.length - 1 && msg.role === 'assistant' && (
                <span style={{ opacity: 0.5 }}>▊</span>
              )}
            </motion.div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="chat-input-area">
          <input
            ref={inputRef}
            className="input"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder={`Message ${chatModes.find(m => m.key === mode)?.label}...`}
            disabled={isStreaming}
          />
          <button
            className="btn btn-primary btn-icon"
            onClick={sendMessage}
            disabled={isStreaming || !input.trim()}
            style={{ width: 44, height: 44 }}
          >
            {isStreaming ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Send size={18} />}
          </button>
        </div>
      </div>
    </div>
  );
}
