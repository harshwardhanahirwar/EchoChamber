import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { User, Mail, Shield, Save, Key, Camera, Users, UserCheck, Calendar } from 'lucide-react';
import { updateProfile, changePassword } from '../store/slices/authSlice';
import axios from 'axios';

const Profile = () => {
  const { user, isLoading } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    avatar: user?.avatar || ''
  });

  const [stats, setStats] = useState({ followers: 0, following: 0, joinedAt: null });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get(`/api/users/${user._id}`, config);
        setStats({
          followers: data.followers.length,
          following: data.following.length,
          joinedAt: data.joinedAt
        });
      } catch (err) {
        console.error('Fetch stats error:', err);
      }
    };
    if (user?._id) fetchStats();
  }, [user]);

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const resultAction = await dispatch(updateProfile(profileData));
    if (updateProfile.fulfilled.match(resultAction)) {
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } else {
      setMessage({ type: 'error', text: resultAction.payload });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return setMessage({ type: 'error', text: 'New passwords do not match' });
    }
    const resultAction = await dispatch(changePassword({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    }));
    if (changePassword.fulfilled.match(resultAction)) {
      setMessage({ type: 'success', text: 'Password changed successfully!' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      setMessage({ type: 'error', text: resultAction.payload });
    }
  };

  return (
    <div className="app-container" style={{ maxWidth: '1000px', paddingTop: '4rem' }}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '3rem' }}>
          <div>
            <h1 style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.5rem' }}>Your <span className="text-gradient">Account</span></h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem' }}>Personalize your profile and manage your preferences.</p>
          </div>
          {stats.joinedAt && (
            <div className="glass-plus" style={{ padding: '0.75rem 1.25rem', borderRadius: '14px', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.875rem', fontWeight: 600 }}>
              <Calendar size={18} className="text-primary" />
              <span>Joined {new Date(stats.joinedAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</span>
            </div>
          )}
        </div>

        {message.text && (
          <div className={`glass-card mb-8 ${message.type === 'error' ? 'text-danger' : 'text-success'}`} style={{ padding: '1.25rem', border: message.type === 'error' ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(34, 197, 94, 0.2)' }}>
            {message.text}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '2rem' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Profile Info Section */}
            <section className="glass-plus" style={{ padding: '2.5rem' }}>
              <h3 className="brand-font mb-8" style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '1.5rem' }}>
                <User size={24} className="text-primary" /> Basic Information
              </h3>
              
              <form onSubmit={handleProfileSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '2.5rem' }}>
                  <div style={{ position: 'relative' }}>
                    <img src={profileData.avatar} alt="avatar" style={{ width: '120px', height: '120px', borderRadius: '40px', border: '4px solid var(--primary)', objectFit: 'cover', boxShadow: 'var(--glow-primary)' }} />
                    <div style={{ position: 'absolute', bottom: '-0.5rem', right: '-0.5rem', background: 'var(--primary)', padding: '0.5rem', borderRadius: '12px', display: 'flex', boxShadow: '0 4px 12px rgba(0,0,0,0.3)' }}>
                      <Camera size={16} style={{ color: 'white' }} />
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <label className="input-label" style={{ display: 'block', marginBottom: '0.75rem' }}>Avatar URL</label>
                    <input 
                      type="text" 
                      value={profileData.avatar} 
                      onChange={(e) => setProfileData({...profileData, avatar: e.target.value})}
                      placeholder="https://example.com/avatar.jpg"
                      style={{ width: '100%', padding: '1rem 1.25rem' }}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="input-label">Full Name</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="text" 
                      value={profileData.name} 
                      onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                      style={{ width: '100%', paddingLeft: '3.5rem' }}
                    />
                    <User size={22} className="text-muted" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                </div>

                <div className="form-group">
                  <label className="input-label">Bio (Tell the world who you are)</label>
                  <textarea 
                    value={profileData.bio} 
                    onChange={(e) => setProfileData({...profileData, bio: e.target.value})}
                    placeholder="E.g. Digital nomad, tech enthusiast, coffee lover..."
                    className="glass-input"
                    style={{ width: '100%', minHeight: '120px', padding: '1.25rem', lineHeight: 1.6 }}
                  />
                </div>

                <button type="submit" className="btn btn-primary glow-primary" disabled={isLoading} style={{ alignSelf: 'flex-start', padding: '1rem 2rem', borderRadius: '14px', fontSize: '1rem' }}>
                  <Save size={20} /> Update Profile
                </button>
              </form>
            </section>

            {/* Security Section */}
            <section className="glass-plus" style={{ padding: '2.5rem' }}>
              <h3 className="brand-font mb-8" style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '1.5rem' }}>
                <Shield size={24} className="text-accent" /> Security & Password
              </h3>

              <form onSubmit={handlePasswordSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                <div className="form-group">
                  <label className="input-label">Current Password</label>
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="password" 
                      value={passwordData.currentPassword} 
                      onChange={(e) => setPasswordData({...passwordData, currentPassword: e.target.value})}
                      style={{ width: '100%', paddingLeft: '3.5rem' }}
                    />
                    <Key size={22} className="text-muted" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)' }} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                  <div className="form-group">
                    <label className="input-label">New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="password" 
                        value={passwordData.newPassword} 
                        onChange={(e) => setPasswordData({...passwordData, newPassword: e.target.value})}
                        style={{ width: '100%', paddingLeft: '3.5rem' }}
                      />
                      <Key size={22} className="text-muted" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="input-label">Confirm Password</label>
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="password" 
                        value={passwordData.confirmPassword} 
                        onChange={(e) => setPasswordData({...passwordData, confirmPassword: e.target.value})}
                        style={{ width: '100%', paddingLeft: '3.5rem' }}
                      />
                      <Shield size={22} className="text-muted" style={{ position: 'absolute', left: '1.25rem', top: '50%', transform: 'translateY(-50%)' }} />
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn btn-accent" style={{ alignSelf: 'flex-start', padding: '1rem 2.5rem', borderRadius: '14px' }}>
                  Update Password
                </button>
              </form>
            </section>
          </div>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Social Stats Card */}
            <div className="glass-plus" style={{ padding: '2rem' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 800, marginBottom: '1.5rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Social Influence</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '18px' }}>
                  <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'var(--primary-soft)' }}>
                    <Users size={22} className="text-primary" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.followers}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Followers</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'rgba(255,255,255,0.03)', padding: '1.25rem', borderRadius: '18px' }}>
                  <div style={{ padding: '0.75rem', borderRadius: '12px', background: 'var(--accent-soft)' }}>
                    <UserCheck size={22} className="text-accent" />
                  </div>
                  <div>
                    <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{stats.following}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Following</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Email Verification State (Mock) */}
            <div className="glass-plus" style={{ padding: '1.5rem', background: 'rgba(34, 197, 94, 0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#22c55e', fontSize: '0.875rem', fontWeight: 700 }}>
                <Mail size={18} /> Verified Member
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem', lineHeight: 1.5 }}>Your primary email {user?.email} is verified and secure.</p>
            </div>
          </aside>
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
