const express = require('express');
const {
  createHabit,
  getHabits,
  getTodayHabits,
  updateHabit,
  deleteHabit,
  toggleHabitCompletion,
} = require('../controllers/habitController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// All habit routes require a valid JWT token
router.use(protect);

router.route('/').get(getHabits).post(createHabit);

router.get('/today', getTodayHabits);

router.route('/:id').put(updateHabit).delete(deleteHabit);

router.post('/:id/toggle', toggleHabitCompletion);

module.exports = router;
