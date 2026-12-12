const mongoose = require('mongoose');

/**
 * HabitCompletion Schema
 * Tracks whether a habit was completed on a specific date (YYYY-MM-DD).
 * A compound unique index prevents duplicate completion records for the same habit and date.
 */
const habitCompletionSchema = new mongoose.Schema({
  habitId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Habit',
    required: true,
    index: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  completionDate: {
    type: String,
    required: true,
    match: [/^\d{4}-\d{2}-\d{2}$/, 'completionDate must be in YYYY-MM-DD format'],
  },
  completed: {
    type: Boolean,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Prevent duplicate completion records for the same habit on the same date
habitCompletionSchema.index({ habitId: 1, completionDate: 1 }, { unique: true });

module.exports = mongoose.model('HabitCompletion', habitCompletionSchema);
