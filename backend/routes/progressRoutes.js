const express = require('express');
const { getProgressStats } = require('../controllers/progressController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Protected progress statistics route
router.get('/', protect, getProgressStats);

module.exports = router;
