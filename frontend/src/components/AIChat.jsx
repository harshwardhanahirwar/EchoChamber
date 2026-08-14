import React, { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, MessageSquare, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useSelector } from 'react-redux';

const AIChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, text: "Hey! I'm Echo AI. How can I help you today?", isBot: true }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useSelector((state) => state.auth);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    const userMessage = { id: Date.now(), text: query, isBot: false };
    setMessages(prev => [...prev, userMessage]);
    setQuery('');
    setIsLoading(true);

    try {
      const config = { headers: { Authorization: `Bearer ${user.token}` } };
      const response = await axios.post('/api/ai/query', { query }, config);
      const botMessage = { id: Date.now() + 1, text: response.data.text || "I'm not sure about that. Try asking about 'rooms' or 'profile'!", isBot: true };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { id: Date.now() + 1, text: "I'm experiencing some connectivity issues. Please try again or refresh!", isBot: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) return null;

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '2rem',
          right: '2rem',
          width: '3.5rem',
          height: '3.5rem',
          borderRadius: '50%',
          background: 'var(--primary)',
          color: 'white',
          border: 'none',
          cursor: 'pointer',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 32px rgba(59, 130, 246, 0.4)'
        }}
      >
        {isOpen ? <X size={24} /> : <Sparkles size={24} />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="glass-card"
            style={{
              position: 'fixed',
              bottom: '6.5rem',
              right: '2rem',
              width: '320px',
              height: '450px',
              zIndex: 1000,
              display: 'flex',
              flexDirection: 'column',
              padding: 0,
              overflow: 'hidden',
              boxShadow: '0 20px 50px rgba(0,0,0,0.3)'
            }}
          >
            {/* Header */}
            <div style={{ padding: '1.25rem', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.5rem', borderRadius: '12px' }}>
                <Bot size={20} />
              </div>
              <div style={{ fontWeight: 700 }}>Echo AI Assistant</div>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map(msg => (
                <div 
                  key={msg.id} 
                  style={{ 
                    alignSelf: msg.isBot ? 'flex-start' : 'flex-end',
                    maxWidth: '85%',
                    padding: '0.75rem 1rem',
                    borderRadius: msg.isBot ? '12px 12px 12px 2px' : '12px 12px 2px 12px',
                    background: msg.isBot ? 'var(--bg-nav)' : 'var(--primary)',
                    color: msg.isBot ? 'var(--text-main)' : 'white',
                    fontSize: '0.875rem',
                    border: msg.isBot ? '1px solid var(--card-border)' : 'none',
                    boxShadow: msg.isBot ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.2)'
                  }}
                >
                  {msg.text}
                </div>
              ))}
              {isLoading && (
                <div style={{ alignSelf: 'flex-start', padding: '0.75rem 1rem', background: 'var(--bg-nav)', borderRadius: '12px 12px 12px 2px', display: 'flex', gap: '4px' }}>
                  <div className="spinner" style={{ width: '1rem', height: '1rem', borderWidth: '2px' }}></div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} style={{ padding: '1rem', borderTop: '1px solid var(--card-border)', display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask me anything..."
                className="glass-input"
                style={{ flex: 1, padding: '0.6rem 1rem', fontSize: '0.875rem' }}
              />
              <button disabled={isLoading} type="submit" className="btn btn-primary" style={{ padding: '0.6rem' }}>
                <Send size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChat;
