import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchRooms, createRoom } from '../store/slices/roomSlice';
import { Users, Plus, Mic2, ArrowRight, Globe, Sparkles, TrendingUp, Clock, User as UserIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import AudioWave from '../components/AudioWave';
import ProfilePopover from '../components/ProfilePopover';

const Hallway = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { rooms, isLoading } = useSelector((state) => state.room);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRoom, setNewRoom] = useState({ topic: '', roomType: 'public' });
  const [activePopover, setActivePopover] = useState(null);
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });

  const { user } = useSelector((state) => state.auth);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 5) return "Good Night";
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  useEffect(() => {
    dispatch(fetchRooms());
  }, [dispatch]);

  const handleCreateRoom = (e) => {
    e.preventDefault();
    dispatch(createRoom(newRoom)).then((res) => {
      if (!res.error) {
        setIsModalOpen(false);
        navigate(`/room/${res.payload._id}`);
      }
    });
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m";
    return Math.floor(seconds) + "s";
  };

  const handleAvatarClick = (e, userId) => {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    setPopoverPosition({
      top: rect.top,
      left: rect.left + rect.width / 2
    });
    setActivePopover(userId);
  };

  return (
    <div className="app-container" style={{ paddingTop: '3rem' }} onClick={() => setActivePopover(null)}>
      {/* Personalized Header */}
      <div style={{ marginBottom: '3rem' }}>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}
        >
          <Sparkles size={18} className="text-primary" />
          <span style={{ color: 'var(--text-muted)', fontWeight: 600, fontSize: '0.875rem' }}>
            {getGreeting()}, {user?.name?.split(' ')[0]}!
          </span>
        </motion.div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
          <div>
            <h1 style={{ fontSize: '3rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
              Explore <span className="text-gradient">Stages</span>
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.125rem', marginTop: '0.5rem' }}>
              Jump into live audio conversations or start your own movement.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn btn-primary glow-primary"
            style={{ padding: '1rem 2rem', borderRadius: '9999px', fontSize: '1.125rem' }}
          >
            <Plus size={22} />
            <span>Create a Room</span>
          </button>
        </div>
      </div>

      {/* Live Ticker */}
      <div className="ticker-wrap">
        <div className="ticker-content">
          <span className="ticker-item">🔥 Trending: {rooms.length > 0 ? rooms[0].topic : 'Design Systems 101'}</span>
          <span className="ticker-item">✨ Welcome to Echo Chamber - The premium audio experience</span>
          <span className="ticker-item">🎤 {rooms.length} stages are live right now</span>
          <span className="ticker-item">🚀 New Feature: Floating Reactions are now live!</span>
          <span className="ticker-item">💎 Join the conversation and share your thoughts</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '3rem', alignItems: 'start' }}>
        {/* Main Content: Rooms Grid */}
        <div>
          {isLoading ? (
            <div className="center-box" style={{ height: '30rem' }}>
              <div className="spinner"></div>
            </div>
          ) : (
            <div className="hallway-grid">
              {rooms.length > 0 ? (
                rooms.map((room, index) => (
                  <motion.div
                    key={room._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => navigate(`/room/${room._id}`)}
                    className="glass-plus room-card"
                    style={{ padding: '2rem', transition: 'all 0.3s ease', position: 'relative', overflow: 'hidden' }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <span style={{ fontSize: '0.625rem', fontWeight: 800, padding: '0.25rem 0.5rem', background: 'var(--primary-soft)', color: 'var(--primary)', borderRadius: '4px' }}>LIVE</span>
                        {index === 0 && <span style={{ fontSize: '0.625rem', fontWeight: 800, padding: '0.25rem 0.5rem', background: 'var(--accent-soft)', color: 'var(--accent)', borderRadius: '4px' }}>TRENDING</span>}
                      </div>
                      <Globe size={16} className="text-muted" style={{ opacity: 0.5 }} />
                    </div>

                    <h3 className="room-topic" style={{ fontSize: '1.5rem', marginBottom: '1.5rem', minHeight: '3.5rem' }}>{room.topic}</h3>
                    
                    <div style={{ margin: '1.5rem 0' }}>
                       <AudioWave size="sm" color={index % 2 === 0 ? 'var(--primary)' : 'var(--accent)'} />
                    </div>

                    <div className="room-footer" style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.25rem' }}>
                      <div className="participant-count">
                        <Users size={16} className="text-primary" />
                        <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>{room.speakers.length + room.audience.length}</span>
                        <span style={{ color: 'var(--text-muted)' }}>online</span>
                      </div>
                      <div className="avatar-stack">
                         {room.speakers.slice(0, 3).map((speaker, i) => (
                           <div key={i} className="avatar-stack-item glow-primary" style={{ fontSize: '0.75rem' }} onClick={(e) => handleAvatarClick(e, speaker._id)}>
                             {speaker.name ? speaker.name[0] : 'U'}
                           </div>
                         ))}
                         {(room.speakers.length + room.audience.length) > 3 && (
                           <div className="avatar-stack-item" style={{ background: 'var(--bg-darker)', color: 'var(--text-muted)', fontSize: '0.625rem' }}>
                             +{ (room.speakers.length + room.audience.length) - 3 }
                           </div>
                         )}
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="glass-plus center-box" style={{ gridColumn: '1 / -1', height: '20rem', flexDirection: 'column', gap: '1rem' }}>
                   <p style={{ color: 'var(--text-muted)' }}>No live stages at the moment.</p>
                   <button onClick={() => setIsModalOpen(true)} className="btn btn-ghost">Start the first one!</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sidebar: Stats & Trending */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
           <div className="glass-plus" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                 <TrendingUp size={18} className="text-primary" />
                 <h4 style={{ margin: 0 }}>Top Categories</h4>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                 {['Technology', 'Startups', 'Design', 'AI', 'Music', 'Gaming'].map(cat => (
                    <span key={cat} style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', background: 'var(--bg-darker)', borderRadius: '99px', border: '1px solid var(--card-border)', color: 'var(--text-muted)', cursor: 'pointer' }}>
                       {cat}
                    </span>
                 ))}
              </div>
           </div>

           <div className="glass-plus" style={{ padding: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                 <Clock size={18} className="text-accent" />
                 <h4 style={{ margin: 0 }}>Recent Activity</h4>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                 {rooms.length > 0 ? (
                   [...rooms]
                    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                    .slice(0, 5)
                    .map((room, i) => (
                      <div key={room._id} style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', padding: '0.25rem', borderRadius: '8px', transition: 'background 0.2s' }} className="activity-item">
                         <div 
                          onClick={(e) => handleAvatarClick(e, room.host?._id)}
                          style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--primary)', cursor: 'pointer' }}
                         >
                            {room.host?.name ? room.host.name[0] : 'U'}
                         </div>
                         <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => navigate(`/room/${room._id}`)}>
                            <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--text-main)', lineHeight: 1.2 }}>
                               {room.host?.name?.split(' ')[0] || 'Someone'} started 
                               <span style={{ color: 'var(--primary)', marginLeft: '3px' }}>{room.topic.length > 20 ? room.topic.substring(0, 20) + '...' : room.topic}</span>
                            </div>
                            <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '2px' }}>{getTimeAgo(room.createdAt)} ago</div>
                         </div>
                      </div>
                    ))
                 ) : (
                    <div style={{ textAlign: 'center', padding: '1rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                       No recent activity
                    </div>
                 )}
              </div>
           </div>
        </aside>
      </div>

      {/* Popovers Layer */}
      <AnimatePresence>
        {activePopover && (
          <ProfilePopover 
            userId={activePopover} 
            position={popoverPosition} 
            onClose={() => setActivePopover(null)} 
          />
        )}
      </AnimatePresence>

      {/* Create Room Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="modal-overlay">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              style={{ position: 'absolute', inset: 0 }}
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="glass-card auth-card"
              style={{ padding: '3rem', position: 'relative' }}
            >
              <h2 className="mb-8">Create a New Room</h2>
              <form onSubmit={handleCreateRoom}>
                <div className="input-group">
                  <label className="input-label">Topic</label>
                  <input
                    type="text"
                    placeholder="Enter room topic..."
                    value={newRoom.topic}
                    onChange={(e) => setNewRoom({ ...newRoom, topic: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group mb-6">
                  <label className="input-label" style={{ marginBottom: '0.875rem', display: 'block' }}>Room Type</label>
                  <div style={{ display: 'flex', gap: '1rem' }}>
                    <button
                      type="button"
                      onClick={() => setNewRoom({ ...newRoom, roomType: 'public' })}
                      className="btn"
                      style={{ 
                        flex: 1, 
                        background: newRoom.roomType === 'public' ? 'var(--primary-soft)' : 'transparent',
                        border: `1px solid ${newRoom.roomType === 'public' ? 'var(--primary)' : 'var(--card-border)'}`,
                        color: newRoom.roomType === 'public' ? 'var(--primary)' : 'var(--text-muted)'
                      }}
                    >
                      🌐 Public
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewRoom({ ...newRoom, roomType: 'private' })}
                      className="btn"
                      style={{ 
                        flex: 1, 
                        background: newRoom.roomType === 'private' ? 'var(--primary-soft)' : 'transparent',
                        border: `1px solid ${newRoom.roomType === 'private' ? 'var(--primary)' : 'var(--card-border)'}`,
                        color: newRoom.roomType === 'private' ? 'var(--accent)' : 'var(--text-muted)'
                      }}
                    >
                      🔒 Private
                    </button>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.875rem' }}>
                    {newRoom.roomType === 'public' ? 'Visible to everyone in the hallway.' : 'Only visible via direct link (hidden from list).'}
                  </p>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1.25rem' }}>
                  🚀 Start Stage
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Hallway;
