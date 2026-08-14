import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/slices/authSlice';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, Sparkles, Mic2, Heart, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AudioWave from '../components/AudioWave';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [activeSlide, setActiveSlide] = useState(0);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading, error, user } = useSelector((state) => state.auth);

  const slides = [
    {
      icon: <Sparkles className="text-primary" size={24} />,
      title: "Reconnect with your community",
      description: "Join your favorite rooms and pick up exactly where you left off."
    },
    {
      icon: <Mic2 className="text-primary" size={24} />,
      title: "Crystal Clear Audio",
      description: "Lossless audio streaming for the most intimate conversation experience."
    },
    {
      icon: <Award className="text-primary" size={24} />,
      title: "Your Voice Matters",
      description: "Share your knowledge and grow your influence in the chamber."
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Redirect if already logged in
  useEffect(() => {
    if (user) navigate('/');
  }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(formData)).then((res) => {
      if (!res.error) navigate('/');
    });
  };

  return (
    <div className="split-layout">
      {/* Left Side: Dynamic Value Prop */}
      <div className="auth-side-content" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', top: '10%', right: '-5%', opacity: 0.1 }}>
           <AudioWave color="var(--primary)" size="lg" />
        </div>
        <div style={{ position: 'absolute', bottom: '10%', left: '-5%', opacity: 0.1 }}>
           <AudioWave color="var(--accent)" size="lg" />
        </div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          style={{ position: 'relative', zIndex: 1 }}
        >
          <div className="icon-box bg-primary glow-primary mb-8" style={{ width: 'fit-content', padding: '1rem' }}>
            <LogIn size={40} color="white" />
          </div>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="hero-title" style={{ fontSize: '3rem', textAlign: 'left', marginBottom: '1rem' }}>
                {slides[activeSlide].title.split(" ").map((word, i) => (
                   <span key={i} className={i % 2 === 0 ? "" : "text-gradient"}>{word} </span>
                ))}
              </h1>
              <p className="hero-subtitle" style={{ margin: '1.5rem 0', textAlign: 'left', fontSize: '1.25rem' }}>
                {slides[activeSlide].description}
              </p>
            </motion.div>
          </AnimatePresence>

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '2rem' }}>
             {slides.map((_, i) => (
                <div 
                   key={i} 
                   style={{ 
                      width: i === activeSlide ? '2rem' : '0.5rem', 
                      height: '0.5rem', 
                      borderRadius: '99px', 
                      background: i === activeSlide ? 'var(--primary)' : 'var(--card-border)',
                      transition: 'all 0.3s ease'
                   }} 
                />
             ))}
          </div>
        </motion.div>
      </div>

      {/* Right Side: Login Form */}
      <div className="center-box" style={{ padding: '2rem', background: 'radial-gradient(circle at center, rgba(59, 130, 246, 0.05), transparent)' }}>
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="glass-plus auth-card"
          style={{ padding: '3.5rem' }}
        >
          <div className="text-center mb-10">
            <h2 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Sign In</h2>
            <p style={{ color: 'var(--text-muted)' }}>Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <input
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}
              />
            </div>
            <div className="input-group">
              <label className="input-label">Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
                style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '12px' }}
              />
            </div>
            {error && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="error-text text-center" 
                style={{ padding: '0.75rem', background: 'var(--danger-soft)', borderRadius: '8px', marginTop: '1rem' }}
              >
                {error}
              </motion.p>
            )}
            <button
              type="submit"
              className="btn btn-primary btn-full mt-8 glow-primary"
              disabled={isLoading}
              style={{ padding: '1.25rem', fontSize: '1.125rem' }}
            >
              {isLoading ? 'Wait a moment...' : 'Sign In to Chamber'}
            </button>
          </form>
          
          <div style={{ marginTop: '2.5rem', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)' }}>
              New to Echo Chamber? <br />
              <Link to="/register" className="text-primary" style={{ textDecoration: 'none', fontWeight: '700', fontSize: '1.125rem' }}>Create an Account</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
