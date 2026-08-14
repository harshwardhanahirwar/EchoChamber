import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, MessageCircle, Heart, UserPlus, UserMinus, Calendar, X } from 'lucide-react';
import axios from 'axios';
import { useSelector } from 'react-redux';

const ProfilePopover = ({ userId, onClose, position = { top: 0, left: 0 } }) => {
  const { user: currentUser } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
        const { data } = await axios.get(`/api/users/${userId}`, config);
        setProfile(data);
        setIsFollowing(data.followers.some(f => f._id === currentUser._id || f === currentUser._id));
        setIsLoading(false);
      } catch (err) {
        console.error('Fetch profile error:', err);
        setIsLoading(false);
      }
    };
    if (userId) fetchProfile();
  }, [userId, currentUser]);

  const handleFollowToggle = async () => {
    try {
      const config = { headers: { Authorization: `Bearer ${currentUser.token}` } };
      const { data } = await axios.post(`/api/users/${userId}/follow`, {}, config);
      setIsFollowing(data.isFollowing);
      // Update local follower count for immediate feedback
      setProfile(prev => ({
        ...prev,
        followers: data.isFollowing 
          ? [...prev.followers, currentUser._id] 
          : prev.followers.filter(id => id !== currentUser._id && id._id !== currentUser._id)
      }));
    } catch (err) {
      console.error('Follow toggle error:', err);
    }
  };

  if (!userId) return null;

  return (
    <div style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', zIndex: 2000, pointerEvents: 'none' }}>
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          style={{ 
            position: 'absolute', 
            top: position.top, 
            left: position.left, 
            transform: 'translate(-50%, -105%)',
            width: '320px',
            pointerEvents: 'auto'
          }}
          className="glass-plus"
        >
          <div style={{ padding: '1.5rem', textAlign: 'center', position: 'relative' }}>
            <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
              <X size={18} />
            </button>
            
            {isLoading ? (
              <div style={{ height: '200px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner"></div>
              </div>
            ) : (
              <>
                <img 
                  src={profile.avatar} 
                  alt={profile.name} 
                  style={{ width: '90px', height: '90px', borderRadius: '32px', border: '4px solid var(--card-border)', background: 'var(--bg-dark)', objectFit: 'cover', margin: '0 auto 1rem', boxShadow: 'var(--glow-primary)' }}
                />
                <h4 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{profile.name}</h4>
                <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem', fontWeight: 600 }}>@{(profile.name || 'user').toLowerCase().replace(' ', '_')}</p>
                
                <p style={{ fontSize: '0.875rem', margin: '1.25rem 0', lineHeight: 1.6, color: 'var(--text-main)', padding: '0 0.5rem' }}>
                  {profile.bio || 'This user hasn’t added a bio yet.'}
                </p>

                <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.02)', padding: '0.75rem', borderRadius: '12px' }}>
                   <div style={{ textAlign: 'center' }}>
                     <div style={{ fontSize: '1rem', fontWeight: 800 }}>{profile.followers.length}</div>
                     <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Followers</div>
                   </div>
                   <div style={{ width: '1px', background: 'rgba(255,255,255,0.1)' }}></div>
                   <div style={{ textAlign: 'center' }}>
                     <div style={{ fontSize: '1rem', fontWeight: 800 }}>{profile.following.length}</div>
                     <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Following</div>
                   </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: currentUser._id === profile._id ? '1fr' : '1fr 50px', gap: '0.75rem' }}>
                   {currentUser._id !== profile._id && (
                     <button 
                       onClick={handleFollowToggle}
                       className={`btn ${isFollowing ? 'btn-ghost' : 'btn-primary glow-primary'}`} 
                       style={{ padding: '0.75rem', fontSize: '0.875rem', borderRadius: '14px', border: isFollowing ? '1px solid var(--card-border)' : 'none', fontWeight: 800 }}
                     >
                        {isFollowing ? <><UserMinus size={18} style={{ marginRight: '8px' }} /> Unfollow</> : <><UserPlus size={18} style={{ marginRight: '8px' }} /> Follow</>}
                     </button>
                   )}
                   {currentUser._id === profile._id && (
                     <button className="btn btn-ghost" style={{ padding: '0.75rem', fontSize: '0.875rem', borderRadius: '14px', border: '1px solid var(--card-border)', fontWeight: 800 }}>
                        View Profile
                     </button>
                   )}
                   {currentUser._id !== profile._id && (
                     <button className="btn btn-ghost" style={{ padding: '0.75rem', borderRadius: '14px', border: '1px solid var(--card-border)' }}>
                        <MessageCircle size={18} />
                     </button>
                   )}
                </div>
                
                <div style={{ marginTop: '1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                   <Calendar size={12} /> Joined {new Date(profile.joinedAt).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </div>
              </>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default ProfilePopover;
