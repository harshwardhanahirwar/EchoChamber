const Room = require('../models/Room');
const { generateToken } = require('../utils/agora');

exports.createRoom = async (req, res) => {
  try {
    const { topic, roomType } = req.body;
    const room = await Room.create({
      topic,
      roomType,
      host: req.user._id,
      speakers: [req.user._id]
    });
    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ isActive: true, roomType: 'public' }).populate('host', 'name avatar');
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('host', 'name avatar')
      .populate('speakers', 'name avatar')
      .populate('audience', 'name avatar');
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
exports.endRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    
    if (room.host.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only the host can end the room' });
    }

    room.isActive = false;
    await room.save();
    res.json({ message: 'Room ended successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAgoraToken = async (req, res) => {
  try {
    const roomId = req.params.id;
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    // Use a deterministic UID for Agora based on the last 8 hex characters of the MongoID
    // This allows the frontend to map Agora volumes back to users
    const uid = parseInt(req.user._id.toString().slice(-8), 16); 
    
    // channelName is the roomId
    const { token, appId } = generateToken(roomId, uid);
    
    res.json({ token, appId, uid });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
