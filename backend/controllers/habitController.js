const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');
const {
  isValidDateString,
  getTodayDateString,
  getDayOfWeek,
  isHabitScheduledOnDate,
  calculateStreaks,
} = require('../utils/dateAndStreak');

/**
 * Helper to resolve the target date from query/body (or default to today's YYYY-MM-DD).
 */
const resolveDate = (rawDate) => {
  if (!rawDate) {
    return getTodayDateString();
  }
  if (!isValidDateString(rawDate)) {
    return null;
  }
  return rawDate;
};

/**
 * Helper to enrich an array of habits with completion status for `targetDate` and streak data.
 */
const attachHabitMetadata = async (habits, userId, targetDate) => {
  if (habits.length === 0) {
    return [];
  }

  const habitIds = habits.map((h) => h._id);
  const completions = await HabitCompletion.find({
    userId,
    habitId: { $in: habitIds },
    completed: true,
  }).lean();

  // Group completed dates by habitId
  const completionMap = new Map();
  for (const record of completions) {
    const key = record.habitId.toString();
    if (!completionMap.has(key)) {
      completionMap.set(key, new Set());
    }
    completionMap.get(key).add(record.completionDate);
  }

  return habits.map((habit) => {
    const completedSet = completionMap.get(habit._id.toString()) || new Set();
    const { currentStreak, longestStreak } = calculateStreaks(
      habit,
      completedSet,
      targetDate
    );

    return {
      _id: habit._id,
      userId: habit.userId,
      title: habit.title,
      description: habit.description,
      category: habit.category,
      frequency: habit.frequency,
      scheduledDays: habit.scheduledDays,
      createdAt: habit.createdAt,
      completedToday: completedSet.has(targetDate),
      scheduledToday: isHabitScheduledOnDate(habit, targetDate),
      currentStreak,
      longestStreak,
      totalCompletions: completedSet.size,
    };
  });
};

/**
 * @desc    Create a new habit
 * @route   POST /api/habits
 * @access  Private
 */
const createHabit = async (req, res, next) => {
  try {
    const { title, description, category, frequency, scheduledDays, date } =
      req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Habit title is required.',
      });
    }

    const habitFrequency = frequency === 'weekly' ? 'weekly' : 'daily';
    const refDate = resolveDate(date) || getTodayDateString();

    let resolvedDays = [0, 1, 2, 3, 4, 5, 6];
    if (habitFrequency === 'weekly') {
      if (Array.isArray(scheduledDays) && scheduledDays.length > 0) {
        resolvedDays = [...new Set(scheduledDays.map(Number))].filter(
          (d) => Number.isInteger(d) && d >= 0 && d <= 6
        );
      }
      if (resolvedDays.length === 0) {
        // Default weekly habit to today's weekday so it appears on Today's list immediately
        resolvedDays = [getDayOfWeek(refDate)];
      }
    }

    const habit = await Habit.create({
      userId: req.user._id,
      title: title.trim(),
      description: description ? description.trim() : '',
      category: category || 'Productivity',
      frequency: habitFrequency,
      scheduledDays: resolvedDays,
    });

    const [enriched] = await attachHabitMetadata(
      [habit.toObject()],
      req.user._id,
      refDate
    );

    res.status(201).json({
      success: true,
      message: 'Habit created successfully!',
      habit: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all habits belonging to the logged-in user
 * @route   GET /api/habits
 * @access  Private
 */
const getHabits = async (req, res, next) => {
  try {
    const targetDate = resolveDate(req.query.date);
    if (!targetDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD.',
      });
    }

    const habits = await Habit.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const enrichedHabits = await attachHabitMetadata(
      habits,
      req.user._id,
      targetDate
    );

    res.status(200).json({
      success: true,
      count: enrichedHabits.length,
      date: targetDate,
      habits: enrichedHabits,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get habits scheduled for today (or specified YYYY-MM-DD date)
 * @route   GET /api/habits/today
 * @access  Private
 */
const getTodayHabits = async (req, res, next) => {
  try {
    const targetDate = resolveDate(req.query.date);
    if (!targetDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD.',
      });
    }

    const allHabits = await Habit.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const enriched = await attachHabitMetadata(
      allHabits,
      req.user._id,
      targetDate
    );

    const todayHabits = enriched.filter((h) => h.scheduledToday);
    const completedCount = todayHabits.filter((h) => h.completedToday).length;
    const totalCount = todayHabits.length;
    const pendingCount = totalCount - completedCount;
    const completionPercentage =
      totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    res.status(200).json({
      success: true,
      date: targetDate,
      summary: {
        totalHabits: allHabits.length,
        scheduledToday: totalCount,
        completedToday: completedCount,
        pendingToday: pendingCount,
        completionPercentage,
      },
      habits: todayHabits,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update an existing habit (owned by the logged-in user)
 * @route   PUT /api/habits/:id
 * @access  Private
 */
const updateHabit = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found.',
      });
    }

    const { title, description, category, frequency, scheduledDays, date } =
      req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Habit title cannot be empty.',
        });
      }
      habit.title = title.trim();
    }

    if (description !== undefined) {
      habit.description = description.trim();
    }

    if (category !== undefined) {
      habit.category = category;
    }

    if (frequency !== undefined) {
      habit.frequency = frequency === 'weekly' ? 'weekly' : 'daily';
      if (habit.frequency === 'daily') {
        habit.scheduledDays = [0, 1, 2, 3, 4, 5, 6];
      }
    }

    if (habit.frequency === 'weekly' && Array.isArray(scheduledDays)) {
      const validDays = [...new Set(scheduledDays.map(Number))].filter(
        (d) => Number.isInteger(d) && d >= 0 && d <= 6
      );
      if (validDays.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Please select at least one day for a weekly habit.',
        });
      }
      habit.scheduledDays = validDays;
    }

    const updatedHabit = await habit.save();
    const refDate = resolveDate(date) || getTodayDateString();
    const [enriched] = await attachHabitMetadata(
      [updatedHabit.toObject()],
      req.user._id,
      refDate
    );

    res.status(200).json({
      success: true,
      message: 'Habit updated successfully!',
      habit: enriched,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a habit and all its completion history
 * @route   DELETE /api/habits/:id
 * @access  Private
 */
const deleteHabit = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found.',
      });
    }

    await HabitCompletion.deleteMany({
      habitId: habit._id,
      userId: req.user._id,
    });
    await habit.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Habit deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle or set completion status for a habit on a given date
 *          Prevents duplicate completion records using findOneAndUpdate + unique index.
 * @route   POST /api/habits/:id/toggle
 * @access  Private
 */
const toggleHabitCompletion = async (req, res, next) => {
  try {
    const habit = await Habit.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).lean();

    if (!habit) {
      return res.status(404).json({
        success: false,
        message: 'Habit not found.',
      });
    }

    const targetDate = resolveDate(req.body.date || req.query.date);
    if (!targetDate) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD.',
      });
    }

    const existing = await HabitCompletion.findOne({
      habitId: habit._id,
      completionDate: targetDate,
    });

    let nextCompletedState;
    if (typeof req.body.completed === 'boolean') {
      nextCompletedState = req.body.completed;
    } else {
      nextCompletedState = existing ? !existing.completed : true;
    }

    // Upsert guarantees a single record per (habitId, completionDate)
    await HabitCompletion.findOneAndUpdate(
      { habitId: habit._id, completionDate: targetDate },
      {
        $set: {
          userId: req.user._id,
          completed: nextCompletedState,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    const [enriched] = await attachHabitMetadata(
      [habit],
      req.user._id,
      targetDate
    );

    res.status(200).json({
      success: true,
      message: nextCompletedState
        ? `Great job! "${habit.title}" marked as completed.`
        : `"${habit.title}" marked as incomplete.`,
      habit: enriched,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createHabit,
  getHabits,
  getTodayHabits,
  updateHabit,
  deleteHabit,
  toggleHabitCompletion,
};
