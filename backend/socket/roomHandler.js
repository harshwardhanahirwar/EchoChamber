const Room = require('../models/Room');
const User = require('../models/User');

module.exports = (io) => {
  io.on('connection', (socket) => {
    socket.on('join-room', async ({ roomId, user }) => {
      socket.join(roomId);
      console.log(`User ${user.name} joined room ${roomId}`);

      socket.userId = user._id;
      socket.currentRoomId = roomId;
      
      try {
        const room = await Room.findById(roomId);
        if (room) {
          const userIdStr = user._id.toString();
          const isHost = room.host.toString() === userIdStr;

          if (isHost) {
            // Ensure host is in speakers and not in listeners
            if (!room.speakers.some(id => id.toString() === userIdStr)) {
              room.speakers.push(user._id);
            }
            room.audience = room.audience.filter(id => id.toString() !== userIdStr);
          } else {
            // Not a host
            if (room.speakers.some(id => id.toString() === userIdStr)) {
              // User is already a speaker
            } else if (!room.audience.some(id => id.toString() === userIdStr)) {
              // Add to audience if not already there
              room.audience.push(user._id);
            }
          }
          await room.save();
          const updatedRoom = await Room.findById(roomId)
            .populate('host', 'name avatar')
            .populate('speakers', 'name avatar')
            .populate('audience', 'name avatar');
          
          io.to(roomId).emit('room-updated', updatedRoom);
        }
      } catch (err) {
        console.error(err);
      }
    });

    socket.on('leave-room', async ({ roomId, userId }) => {
      socket.leave(roomId);
      try {
        const room = await Room.findById(roomId);
        if (room) {
          room.audience = room.audience.filter(id => id.toString() !== userId);
          room.speakers = room.speakers.filter(id => id.toString() !== userId);
          room.raisedHands = room.raisedHands.filter(id => id.toString() !== userId);
          await room.save();

          const updatedRoom = await Room.findById(roomId)
            .populate('host', 'name avatar')
            .populate('speakers', 'name avatar')
            .populate('audience', 'name avatar');
          
          io.to(roomId).emit('room-updated', updatedRoom);
        }
      } catch (err) {
        console.error(err);
      }
    });

    socket.on('raise-hand', async ({ roomId, userId }) => {
      try {
        const room = await Room.findById(roomId);
        if (room) {
          const userIdStr = userId.toString();
          const alreadyRaised = room.raisedHands.some(id => id.toString() === userIdStr);
          
          if (alreadyRaised) {
            room.raisedHands = room.raisedHands.filter(id => id.toString() !== userIdStr);
          } else {
            room.raisedHands.push(userId);
            // Notify host and room of hand raised request
            const userRequesting = await User.findById(userId).select('name avatar');
            io.to(roomId).emit('hand-raised-notification', { 
              userId, 
              name: userRequesting.name, 
              avatar: userRequesting.avatar 
            });
          }
          
          await room.save();
          
          const updatedRoom = await Room.findById(roomId)
            .populate('host', 'name avatar')
            .populate('speakers', 'name avatar')
            .populate('audience', 'name avatar');
          
          io.to(roomId).emit('room-updated', updatedRoom);
        }
      } catch (err) {
        console.error(err);
      }
    });

    socket.on('end-room', ({ roomId }) => {
      io.to(roomId).emit('room-ended');
      console.log(`Room ${roomId} was ended by host`);
    });

    socket.on('promote-to-speaker', async ({ roomId, userId }) => {
      try {
        const room = await Room.findById(roomId);
        if (room) {
          // Move from listeners to speakers if they are currently a listener
          if (room.audience.includes(userId)) {
            room.audience = room.audience.filter(id => id.toString() !== userId);
            if (!room.speakers.includes(userId)) {
              room.speakers.push(userId);
            }
            
            // Clear hand raise if they were raised
            room.raisedHands = room.raisedHands.filter(id => id.toString() !== userId.toString());
            
            await room.save();
            
            const updatedRoom = await Room.findById(roomId)
              .populate('host', 'name avatar')
              .populate('speakers', 'name avatar')
              .populate('audience', 'name avatar');
            
            io.to(roomId).emit('room-updated', updatedRoom);
          }
        }
      } catch (err) {
        console.error(err);
      }
    });

    socket.on('send-message', ({ roomId, message, user }) => {
      const chatMessage = {
        id: Date.now().toString(),
        text: message,
        user,
        timestamp: new Date().toISOString()
      };
      io.to(roomId).emit('new-message', chatMessage);
    });

    socket.on('send-reaction', ({ roomId, userId, type, emoji }) => {
      io.to(roomId).emit('reaction-received', { userId, type, emoji });
    });

    socket.on('change-theme', ({ roomId, themeId }) => {
      io.to(roomId).emit('theme-updated', themeId);
    });

    socket.on('mute-all-speakers', ({ roomId }) => {
      io.to(roomId).emit('mute-all-received');
    });

    socket.on('disconnecting', async () => {
      const userId = socket.userId;
      const roomId = socket.currentRoomId;
      
      if (userId && roomId) {
        console.log(`User ${userId} disconnected from room ${roomId} abruptly`);
        try {
          const room = await Room.findById(roomId);
          if (room) {
            room.audience = room.audience.filter(id => id.toString() !== userId);
            room.speakers = room.speakers.filter(id => id.toString() !== userId);
            room.raisedHands = room.raisedHands.filter(id => id.toString() !== userId);
            await room.save();

            const updatedRoom = await Room.findById(roomId)
              .populate('host', 'name avatar')
              .populate('speakers', 'name avatar')
              .populate('audience', 'name avatar');
            
            io.to(roomId).emit('room-updated', updatedRoom);
          }
        } catch (err) {
          console.error('Disconnect cleanup error:', err);
        }
      }
    });
  });
};
