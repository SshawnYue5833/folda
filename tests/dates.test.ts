import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysKey,
  addMonthsClamped,
  buildMonthGrid,
  buildWeekDays,
  combineDateAndTime,
  diffInDays,
  formatDateHeader,
  formatDuration,
  formatMonthYear,
  formatStorageSize,
  formatTime,
  getWeekdayIndex,
  parseDateKey,
  startOfWeekKey,
  toDateKey,
} from '../miniprogram/utils/dates';

test('date keys are local and round-trip at noon', () => {
  const date = new Date(2026, 10, 30, 12, 0, 0, 0);
  assert.equal(toDateKey(date), '2026-11-30');
  assert.equal(toDateKey(parseDateKey('2026-11-30')), '2026-11-30');
  assert.equal(addDaysKey('2026-11-30', 1), '2026-12-01');
  assert.equal(addDaysKey('2026-03-01', -1), '2026-02-28');
});

test('weeks begin on Monday and contain seven days', () => {
  assert.equal(startOfWeekKey('2026-11-30'), '2026-11-30');
  assert.equal(startOfWeekKey('2026-12-06'), '2026-11-30');
  assert.deepEqual(buildWeekDays('2026-12-02'), [
    '2026-11-30',
    '2026-12-01',
    '2026-12-02',
    '2026-12-03',
    '2026-12-04',
    '2026-12-05',
    '2026-12-06',
  ]);
  assert.equal(getWeekdayIndex('2026-11-30'), 0);
  assert.equal(getWeekdayIndex('2026-12-06'), 6);
});

test('month grid is a stable six-week Monday-first calendar', () => {
  const grid = buildMonthGrid(2026, 10);
  assert.equal(grid.length, 42);
  assert.equal(getWeekdayIndex(grid[0].dateKey), 0);
  assert.equal(grid[0].dateKey, '2026-10-26');
  assert.equal(grid.filter((cell) => cell.inCurrentMonth).length, 30);
  assert.ok(grid.some((cell) => cell.dateKey === '2026-11-30' && cell.inCurrentMonth));
});

test('month navigation clamps the day when the target month is shorter', () => {
  assert.equal(addMonthsClamped('2026-01-31', 1), '2026-02-28');
  assert.equal(addMonthsClamped('2026-03-31', -1), '2026-02-28');
  assert.equal(addMonthsClamped('2026-12-15', 1), '2027-01-15');
});

test('month names, full dates and headers are locale-aware', () => {
  assert.equal(formatMonthYear('2026-11-30', 'zh-CN'), '2026年十一月');
  assert.equal(formatMonthYear('2026-11-30', 'en'), 'November 2026');
  assert.equal(formatMonthYear('2026-11-30', 'ja'), '2026年11月');
  assert.match(formatDateHeader('2026-11-30', 'zh-CN'), /11月30日/);
  assert.match(formatDateHeader('2026-11-30', 'en'), /Monday, November 30/);
  assert.match(formatDateHeader('2026-11-30', 'ja'), /11月30日（月）/);
});

test('time rendering uses 12-hour English and 24-hour zh/ja', () => {
  const iso = new Date(2026, 10, 30, 21, 5, 0, 0).toISOString();
  assert.equal(formatTime(iso, 'en'), '9:05 PM');
  assert.equal(formatTime(iso, 'zh-CN'), '21:05');
  assert.equal(formatTime(iso, 'ja'), '21:05');
});

test('date/time combination preserves the selected local wall clock', () => {
  const iso = combineDateAndTime('2026-11-30', '07:40');
  const date = new Date(iso);
  assert.equal(date.getFullYear(), 2026);
  assert.equal(date.getMonth(), 10);
  assert.equal(date.getDate(), 30);
  assert.equal(date.getHours(), 7);
  assert.equal(date.getMinutes(), 40);
  assert.equal(diffInDays('2026-11-29', '2026-12-01'), 2);
});

test('duration and storage sizes are formatted predictably', () => {
  assert.equal(formatDuration(0), '0:00');
  assert.equal(formatDuration(65), '1:05');
  assert.equal(formatStorageSize(0, 'en'), '0 B');
  assert.equal(formatStorageSize(1536, 'en'), '1.5 KB');
  assert.equal(formatStorageSize(1024 * 1024 * 2.25, 'ja'), '2.3 MB');
});
