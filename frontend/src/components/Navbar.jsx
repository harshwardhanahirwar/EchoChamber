import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { Mic2, LogOut, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
  const { user } = useSelector((state) => state.auth);
  const { theme, toggleTheme } = useTheme();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="nav-logo" style={{ textDecoration: 'none' }}>
          <div className="icon-box" style={{ background: 'var(--primary)', padding: '0.5rem' }}>
            <Mic2 size={24} style={{ color: 'white' }} />
          </div>
          <span className="brand-font" style={{ fontSize: '1.5rem', fontWeight: 800 }}>Echo Chamber</span>
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'calc(var(--spacing-rem, 1rem) * 0.75)' }} className="nav-controls">
          <button 
            onClick={toggleTheme}
            className="btn btn-ghost"
            style={{ padding: '0.5rem' }}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={22} style={{ color: 'white' }} /> : <Moon size={22} style={{ color: 'var(--text-main)' }} />}
          </button>

          {user && (
            <div className="nav-user">
              <Link to="/profile" className="user-pill" style={{ textDecoration: 'none' }}>
                <img src={user.avatar} alt="avatar" />
                <span className="nav-text" style={{ fontWeight: 600 }}>{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="btn btn-ghost"
                style={{ padding: '0.5rem' }}
                title="Logout"
              >
                <LogOut size={22} className="nav-text" />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
