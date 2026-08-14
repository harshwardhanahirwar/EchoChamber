const express = require('express');
const router = express.Router();
const { toggleFollow, getUserProfile } = require('../controllers/userController');
const { protect } = require('../utils/authMiddleware');

router.post('/:id/follow', protect, toggleFollow);
router.get('/:id', protect, getUserProfile);

module.exports = router;
