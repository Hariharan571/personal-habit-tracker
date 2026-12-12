const Habit = require('../models/Habit');
const HabitCompletion = require('../models/HabitCompletion');
const {
  isValidDateString,
  getTodayDateString,
  getPastDateRange,
  isHabitScheduledOnDate,
  calculateStreaks,
} = require('../utils/dateAndStreak');

/**
 * Helper to build completion statistics over a range of dates.
 */
const buildRangeStats = (habits, completionByHabit, dateRange) => {
  let totalScheduledSlots = 0;
  let totalCompletedSlots = 0;

  const dailyBreakdown = dateRange.map((dateStr) => {
    let scheduledForDay = 0;
    let completedForDay = 0;

    for (const habit of habits) {
      const isScheduled = isHabitScheduledOnDate(habit, dateStr);
      const completedSet = completionByHabit.get(habit._id.toString());
      const isDone = completedSet ? completedSet.has(dateStr) : false;

      if (isScheduled) {
        scheduledForDay += 1;
        if (isDone) {
          completedForDay += 1;
        }
      }
    }

    totalScheduledSlots += scheduledForDay;
    totalCompletedSlots += completedForDay;

    const percentage =
      scheduledForDay > 0
        ? Math.round((completedForDay / scheduledForDay) * 100)
        : 0;

    return {
      date: dateStr,
      scheduled: scheduledForDay,
      completed: completedForDay,
      percentage,
    };
  });

  const completionRate =
    totalScheduledSlots > 0
      ? Math.round((totalCompletedSlots / totalScheduledSlots) * 100)
      : 0;

  return {
    totalScheduledSlots,
    totalCompletedSlots,
    completionRate,
    dailyBreakdown,
  };
};

/**
 * @desc    Get weekly, monthly, and overall progress statistics + habit streaks
 * @route   GET /api/progress
 * @access  Private
 */
const getProgressStats = async (req, res, next) => {
  try {
    const rawDate = req.query.date;
    const todayStr = rawDate ? rawDate : getTodayDateString();

    if (!isValidDateString(todayStr)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid date format. Use YYYY-MM-DD.',
      });
    }

    const habits = await Habit.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    const completions = await HabitCompletion.find({
      userId: req.user._id,
      completed: true,
    }).lean();

    const completionByHabit = new Map();
    for (const record of completions) {
      const key = record.habitId.toString();
      if (!completionByHabit.has(key)) {
        completionByHabit.set(key, new Set());
      }
      completionByHabit.get(key).add(record.completionDate);
    }

    // Last 7 days (weekly) and last 30 days (monthly)
    const weeklyDates = getPastDateRange(todayStr, 7);
    const monthlyDates = getPastDateRange(todayStr, 30);

    const weekly = buildRangeStats(habits, completionByHabit, weeklyDates);
    const monthly = buildRangeStats(habits, completionByHabit, monthlyDates);

    // Per-habit streak and 30-day rate
    const habitStreaks = habits.map((habit) => {
      const completedSet =
        completionByHabit.get(habit._id.toString()) || new Set();
      const { currentStreak, longestStreak } = calculateStreaks(
        habit,
        completedSet,
        todayStr
      );

      let scheduled30 = 0;
      let completed30 = 0;
      for (const dateStr of monthlyDates) {
        if (isHabitScheduledOnDate(habit, dateStr)) {
          scheduled30 += 1;
          if (completedSet.has(dateStr)) {
            completed30 += 1;
          }
        }
      }

      return {
        _id: habit._id,
        title: habit.title,
        category: habit.category,
        frequency: habit.frequency,
        currentStreak,
        longestStreak,
        totalCompletions: completedSet.size,
        monthlyRate:
          scheduled30 > 0 ? Math.round((completed30 / scheduled30) * 100) : 0,
      };
    });

    // Category breakdown
    const categoryMap = new Map();
    for (const habit of habits) {
      const completedSet =
        completionByHabit.get(habit._id.toString()) || new Set();
      const prev = categoryMap.get(habit.category) || {
        category: habit.category,
        habitsCount: 0,
        completionsCount: 0,
      };
      prev.habitsCount += 1;
      prev.completionsCount += completedSet.size;
      categoryMap.set(habit.category, prev);
    }

    const bestStreak = habitStreaks.reduce(
      (max, h) => Math.max(max, h.longestStreak),
      0
    );
    const activeBestStreak = habitStreaks.reduce(
      (max, h) => Math.max(max, h.currentStreak),
      0
    );

    const todaySummary = weekly.dailyBreakdown[weekly.dailyBreakdown.length - 1] || {
      date: todayStr,
      scheduled: 0,
      completed: 0,
      percentage: 0,
    };

    res.status(200).json({
      success: true,
      date: todayStr,
      overview: {
        totalHabits: habits.length,
        totalCompletionsAllTime: completions.length,
        bestCurrentStreak: activeBestStreak,
        bestLongestStreak: bestStreak,
        today: todaySummary,
      },
      weekly,
      monthly,
      habitStreaks,
      categoryBreakdown: Array.from(categoryMap.values()),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProgressStats };
