import React from 'react';
import { Link } from 'react-router-dom';
import { Mic2, Github, Twitter, Linkedin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}>
            <div className="icon-box" style={{ background: 'var(--primary)', padding: '0.4rem' }}>
              <Mic2 size={20} style={{ color: 'white' }} />
            </div>
            <span className="brand-font" style={{ fontSize: '1.25rem', fontWeight: 800 }}>Echo Chamber</span>
          </Link>
          <p>
            The ultimate social audio platform for sharing ideas, stories, and conversations in real-time.
          </p>
        </div>

        <div className="footer-links">
          <h4>Platform</h4>
          <ul>
            <li><Link to="/">Hallway</Link></li>
            <li><Link to="/login">Sign In</Link></li>
            <li><Link to="/register">Create Account</Link></li>
          </ul>
        </div>

        <div className="footer-links">
          <h4>Support</h4>
          <ul>
            <li><a href="#">Help Center</a></li>
            <li><a href="#">Privacy Policy</a></li>
            <li><a href="#">Terms of Service</a></li>
          </ul>
        </div>

        <div className="footer-links">
          <h4>Connect</h4>
          <div style={{ display: 'flex', gap: '1rem' }} className="footer-socials">
            <a href="#" className="btn btn-ghost" style={{ padding: '0.5rem' }}><Twitter size={20} /></a>
            <a href="#" className="btn btn-ghost" style={{ padding: '0.5rem' }}><Github size={20} /></a>
            <a href="#" className="btn btn-ghost" style={{ padding: '0.5rem' }}><Linkedin size={20} /></a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {new Date().getFullYear()} Echo Chamber Inc. All rights reserved.</p>
        <div style={{ display: 'flex', gap: '1.5rem' }}>
            <span>Privacy</span>
            <span>Terms</span>
            <span>Cookies</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
