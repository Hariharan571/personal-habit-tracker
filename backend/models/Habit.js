const mongoose = require('mongoose');

const HABIT_CATEGORIES = [
  'Study',
  'Reading',
  'Health',
  'Fitness',
  'Coding',
  'Mindfulness',
  'Productivity',
  'Other',
];

/**
 * Habit Schema
 * Stores personal habits created by each user.
 * Every habit belongs to a specific user via userId.
 */
const habitSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: {
    type: String,
    required: [true, 'Please provide a habit title'],
    trim: true,
    minlength: [2, 'Habit title must be at least 2 characters'],
    maxlength: [100, 'Habit title cannot exceed 100 characters'],
  },
  description: {
    type: String,
    trim: true,
    maxlength: [300, 'Description cannot exceed 300 characters'],
    default: '',
  },
  category: {
    type: String,
    required: [true, 'Please select a category'],
    enum: {
      values: HABIT_CATEGORIES,
      message: 'Please select a valid category',
    },
    default: 'Productivity',
  },
  frequency: {
    type: String,
    required: [true, 'Please select a frequency'],
    enum: {
      values: ['daily', 'weekly'],
      message: 'Frequency must be either daily or weekly',
    },
    default: 'daily',
  },
  // Days of the week (0 = Sunday ... 6 = Saturday) this habit is scheduled
  scheduledDays: {
    type: [Number],
    default: [0, 1, 2, 3, 4, 5, 6],
    validate: {
      validator: (days) =>
        Array.isArray(days) &&
        days.length > 0 &&
        days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6),
      message: 'Scheduled days must contain valid weekday numbers (0-6)',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

habitSchema.statics.CATEGORIES = HABIT_CATEGORIES;

module.exports = mongoose.model('Habit', habitSchema);
