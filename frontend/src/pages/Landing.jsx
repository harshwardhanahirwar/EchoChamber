import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mic2, Users, Radio, Zap, ArrowRight, ShieldCheck, MessageSquare, Globe, Sparkles } from 'lucide-react';
import AudioWave from '../components/AudioWave';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Radio className="text-primary" size={24} />,
      title: "Real-time Audio",
      description: "Experience crystal clear, low-latency audio conversations with Agora SDK."
    },
    {
      icon: <Users className="text-primary" size={24} />,
      title: "Public & Private Rooms",
      description: "Host open stages for the world or intimate rooms for your inner circle."
    },
    {
      icon: <Zap className="text-primary" size={24} />,
      title: "Instant Scaling",
      description: "Rooms that scale from a few friends to hundreds of listeners seamlessly."
    },
    {
      icon: <ShieldCheck className="text-primary" size={24} />,
      title: "Moderation Tools",
      description: "Empower hosts with controls to manage speakers and keep the vibe right."
    }
  ];

  const liveMocks = [
    { topic: "The Future of Web3", audience: 124, speaker: "Alice" },
    { topic: "Chill Lo-fi & Chat", audience: 56, speaker: "Bob" },
    { topic: "Daily Tech News", audience: 89, speaker: "Charlie" },
  ];

  return (
    <div className="landing-page" style={{ overflow: 'hidden' }}>
      {/* Hero Section */}
      <section className="hero-section" style={{ minHeight: '90vh', display: 'flex', alignItems: 'center' }}>
        <div className="hero-bg-glow"></div>
        <div className="app-container" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="center-box mb-6" style={{ justifyContent: 'flex-start' }}>
              <div className="icon-box bg-primary-soft animate-float glow-primary" style={{ padding: '1rem' }}>
                <Mic2 size={40} className="text-primary" />
              </div>
              <div style={{ marginLeft: '1rem', color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: '600' }}>
                <span className="animate-pulse" style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }}></span>
                LIVE NOW: 1,240 PEOPLE TALKING
              </div>
            </div>
            <h1 className="hero-title" style={{ textAlign: 'left' }}>
              Your Voice <br />
              <span className="text-gradient">Finds a Home.</span>
            </h1>
            <p className="hero-subtitle" style={{ textAlign: 'left', marginLeft: 0 }}>
              Step into the Echo Chamber. A premium social audio platform designed for deep conversations and lightning-fast connections.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem' }}>
              <button 
                onClick={() => navigate('/register')}
                className="btn btn-primary glow-primary" 
                style={{ padding: '1.25rem 2.5rem', borderRadius: '9999px' }}
              >
                Join the Chamber <ArrowRight size={20} />
              </button>
              <button 
                onClick={() => navigate('/login')}
                className="btn btn-ghost"
                style={{ padding: '1.25rem 2.5rem', borderRadius: '9999px', border: '1px solid var(--card-border)' }}
              >
                Sign In
              </button>
            </div>
          </motion.div>

          {/* Hero Visual: "Live Stage" Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="glass-plus"
            style={{ padding: '2rem', position: 'relative' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                 <Users size={18} className="text-primary" />
                 <span style={{ fontWeight: 600 }}>142 Active</span>
               </div>
               <div style={{ background: 'var(--danger-soft)', color: 'var(--danger)', padding: '0.25rem 0.75rem', borderRadius: '99px', fontSize: '0.75rem', fontWeight: 800 }}>LIVE</div>
            </div>
            <h3 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Global Tech Summit 2026</h3>
            <div style={{ margin: '2rem 0' }}>
               <AudioWave size="lg" color="var(--primary)" />
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
               <div className="user-pill">
                  <span style={{ fontWeight: 700 }}>Moderator: Sam Altman</span>
               </div>
            </div>
            {/* Floating Badges */}
            <motion.div 
               animate={{ y: [0, -10, 0] }}
               transition={{ duration: 4, repeat: Infinity }}
               style={{ position: 'absolute', top: '-1rem', right: '-1rem' }}
               className="icon-box bg-primary glow-primary"
            >
               <Sparkles size={24} color="white" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Ticker Section */}
      <div style={{ background: 'var(--bg-darker)', borderY: '1px solid var(--card-border)', padding: '1rem 0', display: 'flex', overflow: 'hidden' }}>
        <motion.div 
           animate={{ x: [0, -1000] }}
           transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
           style={{ display: 'flex', gap: '4rem', whiteSpace: 'nowrap', padding: '0 2rem' }}
        >
          {Array(10).fill(0).map((_, i) => (
             <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                <Globe size={16} /> 
                <span>TRENDING: <strong>Design Systems in 2026</strong> with @ajay</span>
                <span style={{ opacity: 0.3 }}>•</span>
                <span>ROOM: <strong>Startup Chill</strong> - 42 listening</span>
             </div>
          ))}
        </motion.div>
      </div>

      {/* Feature Section with staggered scroll reveal */}
      <section className="app-container" style={{ padding: '8rem 1rem' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto 4rem', textAlign: 'center' }}>
          <h2 style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>Built for <span className="text-gradient">Meaningful</span> Audio.</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>Every feature is tuned to help you connect effortlessly and express yourself clearly.</p>
        </div>
        <div className="feature-grid">
          {features.map((feature, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="glass-card feature-card glow-primary"
              style={{ border: '1px solid rgba(255,255,255,0.05)' }}
            >
              <div className="icon-box bg-primary-soft mb-6" style={{ width: 'fit-content' }}>
                {feature.icon}
              </div>
              <h3 className="mb-4">{feature.title}</h3>
              <p style={{ color: 'var(--text-muted)' }}>{feature.description}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* "Live Stages" Preview Section */}
      <section style={{ background: 'var(--bg-darker)', padding: '6rem 1rem' }}>
         <div className="app-container">
            <h2 className="text-center mb-8">Ongoing Conversations</h2>
            <div className="feature-grid">
               {liveMocks.map((mock, i) => (
                  <div key={i} className="glass-plus" style={{ padding: '1.5rem' }}>
                     <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                        <h4 style={{ margin: 0 }}>{mock.topic}</h4>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                           <Users size={12} /> {mock.audience}
                        </div>
                     </div>
                     <div style={{ marginBottom: '1rem' }}>
                        <AudioWave size="sm" />
                     </div>
                     <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>Hosted by @{mock.speaker}</div>
                  </div>
               ))}
            </div>
         </div>
      </section>

      {/* CTA Section */}
      <section style={{ padding: '8rem 1rem' }}>
        <div className="app-container text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-plus"
            style={{ maxWidth: '900px', margin: '0 auto', padding: '5rem 2rem', background: 'radial-gradient(circle at top right, rgba(59, 130, 246, 0.1), transparent)' }}
          >
            <h2 className="hero-title" style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>Ready to be Heard?</h2>
            <p className="mb-8" style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '600px', margin: '0 auto 3rem' }}>
              Join the chamber today and start hosting your own rooms or listening in on the world's brightest minds.
            </p>
            <button 
              onClick={() => navigate('/register')}
              className="btn btn-primary" 
              style={{ padding: '1.25rem 4rem', borderRadius: '9999px', fontSize: '1.25rem' }}
            >
              Start for Free
            </button>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
