const express = require('express');
const { createRoom, getAllRooms, getRoomById } = require('../controllers/roomController');
const { protect } = require('../utils/authMiddleware');
const router = express.Router();

router.route('/').get(getAllRooms).post(protect, createRoom);
router.route('/:id').get(getRoomById).delete(protect, require('../controllers/roomController').endRoom);
router.get('/:id/token', protect, require('../controllers/roomController').getAgoraToken);

module.exports = router;
