import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { setRoom, updateRoom, endRoom } from '../store/slices/roomSlice';
import axios from 'axios';
import socket from '../socket';
import AgoraRTC from 'agora-rtc-sdk-ng';
import { Mic, MicOff, Hand, LogOut, Shield, User as UserIcon, MessageCircle, Send, Plus, Lock, Link, Check, Sparkles, Volume2, Heart, Flame, Rocket, Palette, BarChart2, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AudioWave from '../components/AudioWave';
import ProfilePopover from '../components/ProfilePopover';

const Room = () => {
  const { id: roomId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { currentRoom } = useSelector((state) => state.room);
  
  const [isMuted, setIsMuted] = useState(true);
  const [localAudioTrack, setLocalAudioTrack] = useState(null);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [copied, setCopied] = useState(false);
  const [speakingUsers, setSpeakingUsers] = useState({});
  const [reactions, setReactions] = useState([]);
  const [activePopover, setActivePopover] = useState(null); 
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });
  const [currentTheme, setCurrentTheme] = useState('midnight'); 
  const [isThemeOpen, setIsThemeOpen] = useState(false);
  const [stats, setStats] = useState({ views: 0, engagement: 0 });
  
  const chatEndRef = useRef(null);
  const currentRoomRef = useRef(null);
  const agoraClient = useRef(AgoraRTC.createClient({ mode: 'rtc', codec: 'vp8' }));

  const themes = [
    { id: 'midnight', label: 'Midnight Blue', class: 'theme-midnight' },
    { id: 'sunset', label: 'Evening Sunset', class: 'theme-sunset' },
    { id: 'cyberpunk', label: 'Neon Cyber', class: 'theme-cyberpunk' },
    { id: 'forest', label: 'Deep Forest', class: 'theme-forest' },
  ];

  const reactionIcons = [
    { type: 'heart', emoji: '❤️', icon: <Heart size={18} /> },
    { type: 'fire', emoji: '🔥', icon: <Flame size={18} /> },
    { type: 'clap', emoji: '👏', icon: <Sparkles size={18} /> },
    { type: 'rocket', emoji: '🚀', icon: <Rocket size={18} /> },
  ];

  useEffect(() => {
    currentRoomRef.current = currentRoom;
    if (currentRoom) {
      setStats({
        views: currentRoom.audience.length + currentRoom.speakers.length,
        engagement: Math.floor(Math.random() * 100) + 50
      });
    }
  }, [currentRoom]);

  const getUserUid = (u) => {
    if (!u?._id) return null;
    return parseInt(u._id.toString().slice(-8), 16);
  };

  useEffect(() => {
    socket.connect();
    socket.emit('join-room', { roomId, user });

    socket.on('room-updated', (updatedRoom) => {
      dispatch(setRoom(updatedRoom));
    });

    socket.on('room-ended', () => {
      alert('The host has ended this stage. Redirecting...');
      navigate('/');
    });

    socket.on('new-message', (message) => {
      setMessages((prev) => [...prev, message]);
    });

    socket.on('reaction-received', (data) => {
      const id = Date.now() + Math.random();
      const xPos = 20 + Math.random() * 60; 
      setReactions((prev) => [...prev, { ...data, id, xPos }]);
      setTimeout(() => {
        setReactions((prev) => prev.filter((r) => r.id !== id));
      }, 3000);
    });

    socket.on('theme-updated', (themeId) => {
      setCurrentTheme(themeId);
    });

    socket.on('mute-all-received', () => {
      if (currentRoomRef.current?.host?._id !== user._id) {
        setIsMuted(true);
        if (localAudioTrack) {
          localAudioTrack.setEnabled(false);
        }
      }
    });

    socket.on('hand-raised-notification', (data) => {
      const isUserHost = currentRoomRef.current?.host?._id === user._id;
      if (isUserHost && data.userId !== user._id) {
        setNotifications((prev) => [...prev, { ...data, id: Date.now() }]);
      }
    });

    const fetchInitialRoom = async () => {
      try {
        const { data } = await axios.get(`/api/rooms/${roomId}`);
        dispatch(setRoom(data));
      } catch (err) {
        console.error('Fetch initial room error:', err);
      }
    };
    
    fetchInitialRoom();

    const setupAgora = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        const { data } = await axios.get(`/api/rooms/${roomId}/token`, config);
        
        await agoraClient.current.join(data.appId, roomId, data.token, data.uid);
        
        agoraClient.current.on('user-published', async (remoteUser, mediaType) => {
          await agoraClient.current.subscribe(remoteUser, mediaType);
          if (mediaType === 'audio') {
            remoteUser.audioTrack.play();
          }
        });

        agoraClient.current.on('user-unpublished', (remoteUser) => {
          if (remoteUser.audioTrack) remoteUser.audioTrack.stop();
        });

        agoraClient.current.enableAudioVolumeIndicator();
        agoraClient.current.on('volume-indicator', (volumes) => {
           let speakers = {};
           volumes.forEach((volume) => {
             if (volume.level > 10) speakers[volume.uid] = volume.level;
           });
           setSpeakingUsers(speakers);
        });

      } catch (error) {
        console.error('Agora setup error:', error);
      }
    };

    setupAgora();

    return () => {
      socket.off('room-updated');
      socket.off('room-ended');
      socket.off('new-message');
      socket.off('reaction-received');
      socket.off('theme-updated');
      socket.off('mute-all-received');
      socket.off('hand-raised-notification');
      socket.emit('leave-room', { roomId, userId: user._id });
      socket.disconnect();
      if (localAudioTrack) {
        localAudioTrack.stop();
        localAudioTrack.close();
      }
      agoraClient.current.removeAllListeners();
      agoraClient.current.leave();
    };
  }, [roomId, user, dispatch, navigate]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isChatOpen]);

  const handleMuteToggle = async () => {
    if (!localAudioTrack) {
      const track = await AgoraRTC.createMicrophoneAudioTrack();
      setLocalAudioTrack(track);
      await agoraClient.current.publish(track);
      setIsMuted(false);
    } else {
      if (isMuted) {
        await localAudioTrack.setEnabled(true);
        setIsMuted(false);
      } else {
        await localAudioTrack.setEnabled(false);
        setIsMuted(true);
      }
    }
  };

  const sendReaction = (type, emoji) => {
    if (type === 'clap') {
      for(let i=0; i<5; i++) {
        setTimeout(() => {
          socket.emit('send-reaction', { roomId, userId: user._id, type, emoji });
        }, i * 150);
      }
    } else {
      socket.emit('send-reaction', { roomId, userId: user._id, type, emoji });
    }
  };

  const changeTheme = (themeId) => {
    setCurrentTheme(themeId);
    socket.emit('change-theme', { roomId, themeId });
    setIsThemeOpen(false);
  };

  const handleMuteAll = () => {
    if (window.confirm('Mute everyone on stage except yourself?')) {
      socket.emit('mute-all-speakers', { roomId });
    }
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

  const handleLeave = () => navigate('/');

  const handleEndRoom = async () => {
    if (window.confirm('Are you sure you want to end this stage for everyone?')) {
      await dispatch(endRoom(roomId));
      socket.emit('end-room', { roomId });
      navigate('/');
    }
  };

  const handlePromote = (userId) => {
    socket.emit('promote-to-speaker', { roomId, userId });
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;
    socket.emit('send-message', { roomId, message: chatMessage, user });
    setChatMessage('');
  };

  const dismissNotification = (id) => setNotifications((prev) => prev.filter(n => n.id !== id));

  const copyInviteLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!currentRoom) return <div className="center-box" style={{height: '100vh'}}><div className="spinner"></div></div>;

  const isHost = currentRoom.host._id === user._id;
  const isSpeaker = currentRoom.speakers.some(s => s._id === user._id);

  const isUserSpeaking = (u) => {
    const uid = getUserUid(u);
    return !!speakingUsers[uid];
  };

  return (
    <div className={`app-container theme-${currentTheme}`} style={{ paddingBottom: '10rem', minHeight: '100vh', position: 'relative' }} onClick={() => { setActivePopover(null); setIsThemeOpen(false); }}>
      
      {/* Floating Reactions Overlay */}
      {reactions.map((r) => (
        <motion.div key={r.id} initial={{ y: 0, opacity: 1, scale: 0.5 }} animate={{ y: -600, opacity: 0, scale: 2 }} transition={{ duration: 3, ease: 'easeOut' }} className="reaction-emoji" style={{ left: `${r.xPos}%`, bottom: '20%', position: 'fixed', pointerEvents: 'none', zIndex: 1000, fontSize: '2rem' }}>
          {r.emoji}
        </motion.div>
      ))}

      {/* Host Notifications */}
      <div style={{ position: 'fixed', top: '2rem', left: '50%', transform: 'translateX(-50%)', zIndex: 1001, display: 'flex', flexDirection: 'column', gap: '0.75rem', width: '100%', maxWidth: '400px', padding: '0 1rem' }}>
        <AnimatePresence>
          {notifications.map((note) => (
            <motion.div key={note.id} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} className="glass-plus" style={{ padding: '1.25rem', background: 'var(--primary)', color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: 'var(--glow-primary)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <img src={note.avatar} alt="v" style={{ width: '2.5rem', height: '2.5rem', borderRadius: '12px' }} />
                <div style={{ fontSize: '0.875rem' }}><b style={{ display: 'block' }}>{note.name}</b><span style={{ opacity: 0.9 }}>wants to join the stage</span></div>
              </div>
              <button onClick={(e) => { e.stopPropagation(); handlePromote(note.userId); dismissNotification(note.id); }} className="btn" style={{ background: 'white', color: 'var(--primary)', padding: '0.5rem 1rem', fontSize: '0.75rem', fontWeight: 800, borderRadius: '8px' }}>Allow</button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2rem 0', marginBottom: '2.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div className="icon-box bg-primary-soft"><Volume2 className="text-primary" /></div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>{currentRoom.topic}</h2>
              {currentRoom.roomType === 'private' && <Lock size={18} className="text-danger" />}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginTop: '0.5rem' }}>
               <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }} onClick={(e) => handleAvatarClick(e, currentRoom.host._id)}>
                  <img src={currentRoom.host.avatar} style={{ width: '1.5rem', height: '1.5rem', borderRadius: '6px' }} />
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>Hosted by {currentRoom.host.name}</span>
               </div>
               <button onClick={(e) => { e.stopPropagation(); copyInviteLink(); }} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.8125rem', fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  {copied ? <Check size={14} /> : <Link size={14} />} {copied ? 'Link Copied' : 'Invite Link'}
               </button>
            </div>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          {/* Stage Stats */}
          <div className="glass-plus" style={{ display: 'flex', gap: '1.5rem', padding: '0.5rem 1.5rem', borderRadius: '16px', background: 'rgba(255,255,255,0.03)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><UserIcon size={14} className="text-primary" /> <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{stats.views}</span></div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Zap size={14} className="text-accent" /> <span style={{ fontSize: '0.8125rem', fontWeight: 700 }}>{stats.engagement}</span></div>
          </div>

          <div style={{ width: '1px', height: '1.5rem', background: 'rgba(255,255,255,0.1)' }}></div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            {isHost && (
              <button onClick={(e) => { e.stopPropagation(); setIsThemeOpen(!isThemeOpen); }} className="btn btn-ghost" style={{ borderRadius: '12px', padding: '0.75rem', background: 'rgba(255,255,255,0.03)' }}><Palette size={18} /></button>
            )}
            {isHost && <button onClick={(e) => { e.stopPropagation(); handleMuteAll(); }} className="btn btn-ghost" style={{ borderRadius: '12px', padding: '0.75rem', color: 'var(--danger)', background: 'rgba(239, 68, 68, 0.05)' }} title="Mute All Speakers"><MicOff size={18} /></button>}
            {isHost && <button onClick={(e) => { e.stopPropagation(); handleEndRoom(); }} className="btn" style={{ background: 'var(--danger-soft)', color: 'var(--danger)', borderRadius: '12px', fontSize: '0.8125rem', fontWeight: 800 }}>End</button>}
            <button onClick={(e) => { e.stopPropagation(); handleLeave(); }} className="btn btn-ghost" style={{ borderRadius: '12px', border: '1px solid var(--card-border)', fontSize: '0.8125rem', fontWeight: 700 }}>Exit</button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isThemeOpen && (
          <motion.div initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} className="glass-plus" style={{ position: 'fixed', top: '7rem', right: '10rem', width: '220px', zIndex: 1000, padding: '0.75rem' }}>
            <h4 style={{ fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', padding: '0 0.5rem' }}>Stage Vibe</h4>
            {themes.map(t => (
              <button key={t.id} onClick={() => changeTheme(t.id)} style={{ width: '100%', padding: '0.875rem 1rem', textAlign: 'left', background: currentTheme === t.id ? 'var(--primary-soft)' : 'transparent', border: 'none', color: currentTheme === t.id ? 'var(--primary)' : 'inherit', cursor: 'pointer', borderRadius: '10px', fontSize: '0.875rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: `var(--theme-${t.id}-color, var(--primary))` }}></div> {t.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Stage Grid */}
      <div style={{ display: 'grid', gap: '4rem' }}>
        <section className={`stage-container theme-${currentTheme}`}>
          <div className="stage-waves-bg"><AudioWave color="var(--primary)" size="lg" /></div>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
               <div style={{ padding: '0.4rem', borderRadius: '8px', background: 'var(--primary-soft)' }}><Sparkles size={14} className="text-primary" /></div>
               <h3 style={{ textTransform: 'uppercase', fontSize: '0.8125rem', fontWeight: 900, letterSpacing: '0.1em', margin: 0, color: 'var(--primary)' }}>Stage</h3>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '4rem' }}>
              
              {/* Host */}
              <div style={{ position: 'relative' }}>
                <motion.div whileHover={{ y: -5 }} onClick={(e) => handleAvatarClick(e, currentRoom.host._id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                  <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                    <img src={currentRoom.host.avatar} alt="v" className={isUserSpeaking(currentRoom.host) ? 'speaking' : ''} style={{ width: '7.5rem', height: '7.5rem', borderRadius: '36px', border: isUserSpeaking(currentRoom.host) ? '3px solid var(--primary)' : '3px solid transparent', transition: 'all 0.3s', objectFit: 'cover', boxShadow: '0 20px 40px rgba(0,0,0,0.3)' }} />
                    <div style={{ position: 'absolute', top: '-0.75rem', right: '-0.75rem', background: 'var(--primary)', padding: '0.6rem', borderRadius: '14px', display: 'flex', boxShadow: 'var(--glow-primary)' }}><Shield size={20} color="white" /></div>
                  </div>
                  <span style={{ fontWeight: 800, fontSize: '1.125rem' }}>{currentRoom.host.name}</span>
                  <span style={{ fontSize: '0.8125rem', color: 'var(--primary)', fontWeight: 700, marginTop: '0.35rem' }}>Headliner</span>
                </motion.div>
              </div>

              {/* Speakers */}
              {currentRoom.speakers.filter(s => s._id !== currentRoom.host._id).map(speaker => (
                <div key={speaker._id} style={{ position: 'relative' }}>
                  <motion.div whileHover={{ y: -5 }} onClick={(e) => handleAvatarClick(e, speaker._id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                    <div style={{ position: 'relative', marginBottom: '1.25rem' }}>
                      <img src={speaker.avatar} alt="v" className={isUserSpeaking(speaker) ? 'speaking' : ''} style={{ width: '7.5rem', height: '7.5rem', borderRadius: '36px', border: isUserSpeaking(speaker) ? '3px solid var(--primary)' : '3px solid var(--card-border)', transition: 'all 0.3s', objectFit: 'cover' }} />
                      {currentRoom.raisedHands?.some(h => (h._id || h) === speaker._id) && (
                        <div style={{ position: 'absolute', bottom: '-0.5rem', right: '-0.5rem', background: 'var(--accent)', padding: '0.5rem', borderRadius: '12px', display: 'flex', boxShadow: 'var(--glow-accent)' }}><Hand size={18} color="white" /></div>
                      )}
                    </div>
                    <span style={{ fontWeight: 700, fontSize: '1rem' }}>{speaker.name}</span><span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Speaker</span>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Audience */}
        <section>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2.5rem' }}>
             <div style={{ padding: '0.4rem', borderRadius: '8px', background: 'rgba(255,255,255,0.03)' }}><UserIcon size={14} className="text-muted" /></div>
             <h3 style={{ textTransform: 'uppercase', fontSize: '0.8125rem', fontWeight: 800, letterSpacing: '0.1em', margin: 0, color: 'var(--text-muted)' }}>Listener Square ({currentRoom.audience.length})</h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: '2.5rem' }}>
            {currentRoom.audience.map(listener => (
              <div key={listener._id} style={{ position: 'relative' }}>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} onClick={(e) => handleAvatarClick(e, listener._id)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', cursor: 'pointer' }}>
                  <div style={{ position: 'relative' }}>
                    <img src={listener.avatar} alt="v" className={isUserSpeaking(listener) ? 'speaking' : ''} style={{ width: '4.5rem', height: '4.5rem', borderRadius: '22px', border: isUserSpeaking(listener) ? '2px solid var(--primary)' : '1px solid var(--card-border)', marginBottom: '0.75rem', opacity: 0.9 }} />
                    {isHost && <button onClick={(e) => { e.stopPropagation(); handlePromote(listener._id); }} className="btn glow-primary" style={{ position: 'absolute', top: '-0.35rem', right: '-0.35rem', padding: '0.45rem', borderRadius: '12px', background: 'var(--primary)', border: 'none', color: 'white', zIndex: 10 }}><Plus size={12} strokeWidth={4} /></button>}
                    {currentRoom.raisedHands?.some(h => (h._id || h) === listener._id) && (
                      <div style={{ position: 'absolute', bottom: '0.25rem', right: '-0.35rem', background: 'var(--accent)', padding: '0.4rem', borderRadius: '10px', display: 'flex', boxShadow: 'var(--glow-accent)' }}><Hand size={14} color="white" /></div>
                    )}
                  </div>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', fontWeight: 600 }}>{listener.name?.split(' ')[0]}</span>
                </motion.div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Interactive Control Bar */}
      <div style={{ position: 'fixed', bottom: '1.5rem', left: '50%', transform: 'translateX(-50%)', zIndex: 500, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
        
        <div className="control-hub" style={{ padding: '0.5rem', borderRadius: '22px', display: 'flex', gap: '0.5rem', background: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(20px)', border: '1px solid rgba(255,255,255,0.05)' }}>
          {reactionIcons.map(react => (
            <motion.button key={react.type} whileTap={{ scale: 0.8 }} onClick={(e) => { e.stopPropagation(); sendReaction(react.type, react.emoji); }} className="btn btn-ghost" style={{ padding: '0.85rem', borderRadius: '16px' }}>{react.icon}</motion.button>
          ))}
        </div>

        <div className="control-hub" style={{ padding: '0.85rem 1.75rem', display: 'flex', alignItems: 'center', gap: '1.25rem', borderRadius: '36px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
          {(isHost || isSpeaker) && (
            <button onClick={(e) => { e.stopPropagation(); handleMuteToggle(); }} className={`btn ${isMuted ? 'btn-ghost' : 'glow-primary'}`} style={{ width: '4.25rem', height: '4.25rem', borderRadius: '22px', background: isMuted ? 'rgba(255,255,255,0.05)' : 'var(--primary)', border: 'none' }}>
              {isMuted ? <MicOff size={26} color="var(--text-muted)" /> : <Mic size={26} color="white" />}
            </button>
          )}
          <button onClick={(e) => { e.stopPropagation(); socket.emit('raise-hand', { roomId, userId: user._id }); }} className="btn" style={{ width: '4.25rem', height: '4.25rem', borderRadius: '22px', background: currentRoom.raisedHands?.some(h => (h._id || h) === user._id) ? 'var(--accent)' : 'rgba(255,255,255,0.05)', boxShadow: currentRoom.raisedHands?.some(h => (h._id || h) === user._id) ? 'var(--glow-accent)' : 'none', color: currentRoom.raisedHands?.some(h => (h._id || h) === user._id) ? 'white' : 'var(--text-muted)', border: 'none' }}><Hand size={26} /></button>
          <div style={{ width: '1px', height: '2.5rem', background: 'rgba(255,255,255,0.1)', margin: '0 0.5rem' }}></div>
          <button onClick={(e) => { e.stopPropagation(); setIsChatOpen(!isChatOpen); }} className="btn" style={{ width: '4.25rem', height: '4.25rem', borderRadius: '22px', background: isChatOpen ? 'var(--primary-soft)' : 'rgba(255,255,255,0.05)', color: isChatOpen ? 'var(--primary)' : 'var(--text-muted)', border: 'none' }}><MessageCircle size={26} /></button>
        </div>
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

      {/* Chat Sidebar */}
      <AnimatePresence>
        {isChatOpen && (
          <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} className="glass-plus chat-sidebar" style={{ position: 'fixed', right: 0, top: 0, height: '100vh', width: '420px', zIndex: 1002, display: 'flex', flexDirection: 'column', padding: 0, borderRadius: 0, border: 'none', borderLeft: '1px solid rgba(255,255,255,0.05)', background: 'rgba(10, 15, 30, 0.98)', backdropFilter: 'blur(40px)' }}>
            <div style={{ padding: '2.5rem 2rem', borderBottom: '1px solid rgba(255,255,255,0.03)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div><h3 style={{ fontSize: '1.5rem', fontWeight: 900, margin: 0, letterSpacing: '-0.02em' }}>Live Chat</h3><span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', fontWeight: 600 }}>{messages.length} Messages in this session</span></div>
              <button onClick={() => setIsChatOpen(false)} className="btn btn-ghost" style={{ padding: '0.6rem', borderRadius: '12px' }}><LogOut size={20} style={{ transform: 'rotate(180deg)' }} /></button>
            </div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '2rem' }} className="chat-container">
              {messages.map((msg) => {
                const isOwn = msg.user._id === user._id;
                return (
                  <div key={msg.id} style={{ display: 'flex', gap: '1.25rem', marginBottom: '2rem', flexDirection: isOwn ? 'row-reverse' : 'row' }}>
                    <img src={msg.user.avatar} style={{ width: '2.75rem', height: '2.75rem', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.1)', objectFit: 'cover' }} />
                    <div style={{ maxWidth: '80%' }}>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.4rem', textAlign: isOwn ? 'right' : 'left', fontWeight: 700 }}>{msg.user.name}</div>
                      <div className="glass-plus" style={{ padding: '0.85rem 1.25rem', borderRadius: '18px', background: isOwn ? 'var(--primary)' : 'rgba(255,255,255,0.04)', color: isOwn ? 'white' : 'inherit', fontSize: '0.9375rem', lineHeight: 1.5, boxShadow: isOwn ? 'var(--glow-primary)' : 'none' }}>{msg.text}</div>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSendMessage} style={{ padding: '2.5rem 2rem', background: 'rgba(0,0,0,0.3)', display: 'flex', gap: '1rem' }} onClick={(e) => e.stopPropagation()}>
              <input type="text" value={chatMessage} onChange={(e) => setChatMessage(e.target.value)} placeholder="Type a message..." style={{ flex: 1, padding: '1.125rem 1.5rem', background: 'rgba(255,255,255,0.04)', borderRadius: '18px', border: '1px solid rgba(255,255,255,0.08)', color: 'white', fontSize: '0.9375rem', fontWeight: 500 }} />
              <button type="submit" className="btn btn-primary glow-primary" style={{ padding: '1.125rem', borderRadius: '18px' }}><Send size={22} /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Room;
