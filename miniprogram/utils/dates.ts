import { Locale } from '../models/index';

export interface MonthGridCell {
  dateKey: string;
  day: number;
  inCurrentMonth: boolean;
  weekdayIndex: number;
}

const WEEKDAYS: Record<Locale, { long: string[]; short: string[]; mondayFirst: string[] }> = {
  'zh-CN': {
    long: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'],
    short: ['周日', '周一', '周二', '周三', '周四', '周五', '周六'],
    mondayFirst: ['一', '二', '三', '四', '五', '六', '日'],
  },
  en: {
    long: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    short: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    mondayFirst: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  ja: {
    long: ['日曜日', '月曜日', '火曜日', '水曜日', '木曜日', '金曜日', '土曜日'],
    short: ['日', '月', '火', '水', '木', '金', '土'],
    mondayFirst: ['月', '火', '水', '木', '金', '土', '日'],
  },
};

const MONTHS: Record<Locale, string[]> = {
  'zh-CN': ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'],
  en: [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ],
  ja: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
};

export function pad2(value: number): string {
  return value < 10 ? `0${value}` : String(value);
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayKey(): string {
  return toDateKey(new Date());
}

export function parseDateKey(key: string): Date {
  const parts = String(key || '').split('-').map((item) => parseInt(item, 10));
  if (parts.length !== 3 || parts.some((item) => Number.isNaN(item))) {
    return new Date();
  }
  // Noon avoids daylight-saving date shifts around midnight.
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0, 0);
}

export function isValidDateKey(key: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(key || ''))) return false;
  const date = parseDateKey(key);
  return toDateKey(date) === key;
}

export function addDaysKey(key: string, days: number): string {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + days);
  return toDateKey(date);
}

export function startOfWeekKey(key: string): string {
  const date = parseDateKey(key);
  const weekday = date.getDay();
  const offset = (weekday + 6) % 7;
  date.setDate(date.getDate() - offset);
  return toDateKey(date);
}

export function getWeekdayIndex(key: string): number {
  return (parseDateKey(key).getDay() + 6) % 7;
}

export function getWeekdayLong(key: string, locale: Locale): string {
  return WEEKDAYS[locale].long[parseDateKey(key).getDay()];
}

export function getWeekdayShort(key: string, locale: Locale): string {
  return WEEKDAYS[locale].short[parseDateKey(key).getDay()];
}

export function getWeekdayStrip(locale: Locale): string[] {
  return WEEKDAYS[locale].mondayFirst.slice();
}

export function getMonthName(monthIndex: number, locale: Locale): string {
  return MONTHS[locale][((monthIndex % 12) + 12) % 12];
}

export function formatMonthYear(key: string, locale: Locale): string {
  const date = parseDateKey(key);
  const year = date.getFullYear();
  const month = date.getMonth();
  if (locale === 'en') return `${MONTHS.en[month]} ${year}`;
  return `${year}年${MONTHS[locale][month]}`;
}

export function formatMonthYearFromParts(year: number, month: number, locale: Locale): string {
  if (locale === 'en') return `${MONTHS.en[month]} ${year}`;
  return `${year}年${MONTHS[locale][month]}`;
}

export function formatShortDate(key: string, locale: Locale): string {
  const date = parseDateKey(key);
  if (locale === 'en') return `${MONTHS.en[date.getMonth()].slice(0, 3)} ${date.getDate()}`;
  return `${date.getMonth() + 1}月${date.getDate()}日`;
}

export function formatFullDate(key: string, locale: Locale, includeYear = true): string {
  const date = parseDateKey(key);
  const year = date.getFullYear();
  const month = date.getMonth();
  const day = date.getDate();
  const weekdayLong = getWeekdayLong(key, locale);
  if (locale === 'en') {
    const base = `${weekdayLong}, ${MONTHS.en[month]} ${day}`;
    return includeYear ? `${base}, ${year}` : base;
  }
  if (locale === 'ja') {
    return `${includeYear ? `${year}年` : ''}${month + 1}月${day}日（${weekdayLong.charAt(0)}）`;
  }
  return `${includeYear ? `${year}年` : ''}${month + 1}月${day}日 · ${weekdayLong}`;
}

export function formatDateHeader(key: string, locale: Locale): string {
  const thisYear = new Date().getFullYear();
  const includeYear = parseDateKey(key).getFullYear() !== thisYear;
  return formatFullDate(key, locale, includeYear);
}

export function extractTimeParts(iso: string): { hours: string; minutes: string } {
  const date = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  return { hours: pad2(safe.getHours()), minutes: pad2(safe.getMinutes()) };
}

export function formatTime(iso: string, locale: Locale): string {
  const date = iso ? new Date(iso) : new Date();
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  const hours = safe.getHours();
  const minutes = pad2(safe.getMinutes());
  if (locale === 'en') {
    const suffix = hours >= 12 ? 'PM' : 'AM';
    const display = hours % 12 === 0 ? 12 : hours % 12;
    return `${display}:${minutes} ${suffix}`;
  }
  return `${pad2(hours)}:${minutes}`;
}

export function formatDateAndTime(iso: string, locale: Locale): string {
  return `${formatShortDate(toDateKey(new Date(iso)), locale)} · ${formatTime(iso, locale)}`;
}

export function combineDateAndTime(dateKey: string, time: string): string {
  const date = parseDateKey(dateKey);
  const parts = String(time || '00:00').split(':');
  const hours = parseInt(parts[0] || '0', 10);
  const minutes = parseInt(parts[1] || '0', 10);
  date.setHours(Number.isNaN(hours) ? 0 : hours, Number.isNaN(minutes) ? 0 : minutes, 0, 0);
  return date.toISOString();
}

export function buildWeekDays(key: string): string[] {
  const start = startOfWeekKey(key);
  return Array.from({ length: 7 }, (_, index) => addDaysKey(start, index));
}

export function buildMonthGrid(year: number, month: number): MonthGridCell[] {
  const first = new Date(year, month, 1, 12, 0, 0, 0);
  const mondayOffset = (first.getDay() + 6) % 7;
  const startDate = new Date(year, month, 1 - mondayOffset, 12, 0, 0, 0);
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);
    return {
      dateKey: toDateKey(date),
      day: date.getDate(),
      inCurrentMonth: date.getMonth() === month,
      weekdayIndex: (date.getDay() + 6) % 7,
    };
  });
}

export function addMonthsClamped(key: string, delta: number): string {
  const date = parseDateKey(key);
  const targetDay = date.getDate();
  const target = new Date(date.getFullYear(), date.getMonth() + delta, 1, 12, 0, 0, 0);
  const lastDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(targetDay, lastDay));
  return toDateKey(target);
}

export function diffInDays(fromKey: string, toKeyValue: string): number {
  const from = parseDateKey(fromKey).getTime();
  const to = parseDateKey(toKeyValue).getTime();
  return Math.round((to - from) / 86400000);
}

export function isDateInYear(key: string, year: number): boolean {
  return parseDateKey(key).getFullYear() === year;
}

export function isSameMonthDay(a: string, b: string): boolean {
  const left = parseDateKey(a);
  const right = parseDateKey(b);
  return left.getMonth() === right.getMonth() && left.getDate() === right.getDate();
}

export function dateRangeKeys(fromKey: string, toKeyValue: string): string[] {
  const start = parseDateKey(fromKey);
  const end = parseDateKey(toKeyValue);
  const keys: string[] = [];
  if (start.getTime() > end.getTime()) return keys;
  const cursor = new Date(start);
  let guard = 0;
  while (cursor.getTime() <= end.getTime() && guard < 3700) {
    keys.push(toDateKey(cursor));
    cursor.setDate(cursor.getDate() + 1);
    guard += 1;
  }
  return keys;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(Number(seconds) || 0));
  const minutes = Math.floor(safe / 60);
  const rest = safe % 60;
  return `${minutes}:${pad2(rest)}`;
}

export function formatStorageSize(bytes: number, locale: Locale): string {
  const safe = Math.max(0, Number(bytes) || 0);
  const units = ['B', 'KB', 'MB', 'GB'];
  let value = safe;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  const rounded = unitIndex === 0 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${formatNumber(rounded, locale, unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

export function formatNumber(value: number, locale: Locale, maximumFractionDigits = 0): string {
  const safe = Number(value) || 0;
  const intlLocale = locale === 'en' ? 'en-US' : locale === 'ja' ? 'ja-JP' : 'zh-CN';
  try {
    return new Intl.NumberFormat(intlLocale, {
      maximumFractionDigits,
      minimumFractionDigits: 0,
    }).format(safe);
  } catch (error) {
    const fixed = safe.toFixed(maximumFractionDigits);
    return maximumFractionDigits > 0 ? fixed.replace(/\.0+$/, '') : String(Math.round(safe));
  }
}

export function formatCountdownDays(deletedAt: string, retentionDays = 30): number {
  const deleted = new Date(deletedAt);
  const elapsed = Math.floor((Date.now() - deleted.getTime()) / 86400000);
  return Math.max(0, retentionDays - Math.max(0, elapsed));
}

export function formatDeletedDate(iso: string, locale: Locale): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return formatShortDate(toDateKey(date), locale);
}

export function getHourGreetingKey(): 'greeting.morning' | 'greeting.afternoon' | 'greeting.evening' | 'greeting.night' {
  const hour = new Date().getHours();
  if (hour < 5) return 'greeting.night';
  if (hour < 12) return 'greeting.morning';
  if (hour < 18) return 'greeting.afternoon';
  if (hour < 23) return 'greeting.evening';
  return 'greeting.night';
}

export function getMonthKey(key: string): string {
  return key.slice(0, 7);
}
