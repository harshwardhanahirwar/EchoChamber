const express = require('express');
const { register, login, updateProfile, changePassword } = require('../controllers/authController');
const { protect } = require('../utils/authMiddleware');
const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.put('/profile', protect, updateProfile);
router.patch('/password', protect, changePassword);

module.exports = router;
