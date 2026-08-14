const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { protect } = require('../utils/authMiddleware');

router.post('/query', protect, aiController.processQuery);

module.exports = router;
