const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  isValidDateString,
  addDays,
  isHabitScheduledOnDate,
  calculateStreaks,
} = require('../utils/dateAndStreak');

describe('Date & Streak Utilities', () => {
  it('validates real YYYY-MM-DD dates and rejects invalid dates', () => {
    assert.equal(isValidDateString('2026-12-11'), true);
    assert.equal(isValidDateString('2026-02-30'), false);
    assert.equal(isValidDateString('11-12-2026'), false);
    assert.equal(isValidDateString(''), false);
  });

  it('adds and subtracts calendar days cleanly', () => {
    assert.equal(addDays('2026-12-11', 1), '2026-12-12');
    assert.equal(addDays('2026-12-01', -1), '2026-11-30');
  });

  it('calculates current and longest streaks for daily habits', () => {
    const habit = { frequency: 'daily', scheduledDays: [0, 1, 2, 3, 4, 5, 6] };
    const completed = new Set([
      '2026-12-01',
      '2026-12-02',
      '2026-12-03',
      '2026-12-04',
      // gap on Dec 5
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
    ]);

    const result = calculateStreaks(habit, completed, '2026-12-11');
    assert.equal(result.currentStreak, 3);
    assert.equal(result.longestStreak, 4);
  });

  it('keeps active daily streak alive from yesterday when today is not yet completed', () => {
    const habit = { frequency: 'daily', scheduledDays: [0, 1, 2, 3, 4, 5, 6] };
    const completed = new Set(['2026-12-09', '2026-12-10']);

    const result = calculateStreaks(habit, completed, '2026-12-11');
    assert.equal(result.currentStreak, 2);
    assert.equal(result.longestStreak, 2);
  });

  it('resets current streak to 0 when yesterday was missed on a daily habit', () => {
    const habit = { frequency: 'daily', scheduledDays: [0, 1, 2, 3, 4, 5, 6] };
    const completed = new Set(['2026-12-08', '2026-12-09']);

    const result = calculateStreaks(habit, completed, '2026-12-11');
    assert.equal(result.currentStreak, 0);
    assert.equal(result.longestStreak, 2);
  });

  it('handles weekly scheduled days without breaking streak on rest days', () => {
    // Scheduled Monday (1) and Friday (5)
    const habit = { frequency: 'weekly', scheduledDays: [1, 5] };
    // 2026-12-07 is Mon, 2026-12-11 is Fri
    assert.equal(isHabitScheduledOnDate(habit, '2026-12-07'), true);
    assert.equal(isHabitScheduledOnDate(habit, '2026-12-08'), false);
    assert.equal(isHabitScheduledOnDate(habit, '2026-12-11'), true);

    const completed = new Set(['2026-12-07', '2026-12-11']);
    const result = calculateStreaks(habit, completed, '2026-12-11');
    assert.equal(result.currentStreak, 2);
    assert.equal(result.longestStreak, 2);
  });
});
