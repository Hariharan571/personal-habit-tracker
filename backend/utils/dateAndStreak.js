/**
 * Date and Streak Calculation Utilities
 * Uses YYYY-MM-DD strings with UTC calendar arithmetic so dates never shift across timezones.
 */

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates that a string is a real calendar date in YYYY-MM-DD format.
 */
const isValidDateString = (dateStr) => {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
};

/**
 * Returns today's date as YYYY-MM-DD based on server local calendar date.
 */
const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Converts a YYYY-MM-DD string to a UTC Date at midnight.
 */
const parseUTCDate = (dateStr) => {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
};

/**
 * Formats a UTC Date back to YYYY-MM-DD.
 */
const formatUTCDate = (dateObj) => {
  const year = dateObj.getUTCFullYear();
  const month = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Adds (or subtracts) calendar days from a YYYY-MM-DD string.
 */
const addDays = (dateStr, deltaDays) => {
  const dt = parseUTCDate(dateStr);
  dt.setUTCDate(dt.getUTCDate() + deltaDays);
  return formatUTCDate(dt);
};

/**
 * Returns the day of week (0 = Sunday .. 6 = Saturday) for a YYYY-MM-DD string.
 */
const getDayOfWeek = (dateStr) => {
  return parseUTCDate(dateStr).getUTCDay();
};

/**
 * Returns an ordered array of the last `numDays` YYYY-MM-DD strings ending on `endDateStr`.
 */
const getPastDateRange = (endDateStr, numDays) => {
  const dates = [];
  for (let i = numDays - 1; i >= 0; i -= 1) {
    dates.push(addDays(endDateStr, -i));
  }
  return dates;
};

/**
 * Determines whether a habit is scheduled on a given YYYY-MM-DD date.
 */
const isHabitScheduledOnDate = (habit, dateStr) => {
  if (habit.frequency === 'daily') {
    return true;
  }
  const scheduledDays =
    Array.isArray(habit.scheduledDays) && habit.scheduledDays.length > 0
      ? habit.scheduledDays
      : [0, 1, 2, 3, 4, 5, 6];
  return scheduledDays.includes(getDayOfWeek(dateStr));
};

/**
 * Calculates currentStreak and longestStreak for a single habit.
 *
 * @param {Object} habit - Habit document/object
 * @param {Set<string>} completedDatesSet - Set of YYYY-MM-DD strings completed
 * @param {string} todayStr - Reference "today" date in YYYY-MM-DD
 * @returns {{ currentStreak: number, longestStreak: number }}
 */
const calculateStreaks = (habit, completedDatesSet, todayStr) => {
  if (!completedDatesSet || completedDatesSet.size === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const sortedDates = Array.from(completedDatesSet).sort();
  const earliestDate = sortedDates[0];
  const latestDate = sortedDates[sortedDates.length - 1];
  const scanEnd = latestDate > todayStr ? latestDate : todayStr;

  // 1. Compute longestStreak by scanning from earliest completed date to scanEnd
  let longestStreak = 0;
  let runningStreak = 0;
  let cursor = earliestDate;

  // Guard loop with reasonable max span (e.g., 3650 days = 10 years)
  let safetyCounter = 0;
  while (cursor <= scanEnd && safetyCounter < 3650) {
    if (completedDatesSet.has(cursor)) {
      runningStreak += 1;
      if (runningStreak > longestStreak) {
        longestStreak = runningStreak;
      }
    } else if (isHabitScheduledOnDate(habit, cursor)) {
      runningStreak = 0;
    }
    cursor = addDays(cursor, 1);
    safetyCounter += 1;
  }

  // 2. Compute currentStreak backwards from todayStr (if today isn't done yet, start from yesterday)
  let currentStreak = 0;
  let backCursor = completedDatesSet.has(todayStr)
    ? todayStr
    : addDays(todayStr, -1);

  safetyCounter = 0;
  while (backCursor >= earliestDate && safetyCounter < 3650) {
    if (completedDatesSet.has(backCursor)) {
      currentStreak += 1;
    } else if (isHabitScheduledOnDate(habit, backCursor)) {
      break;
    }
    backCursor = addDays(backCursor, -1);
    safetyCounter += 1;
  }

  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
  }

  return { currentStreak, longestStreak };
};

module.exports = {
  isValidDateString,
  getTodayDateString,
  addDays,
  getDayOfWeek,
  getPastDateRange,
  isHabitScheduledOnDate,
  calculateStreaks,
};
