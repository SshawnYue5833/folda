"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDateKey = parseDateKey;
exports.addDays = addDays;
exports.startOfWeek = startOfWeek;
exports.sameDay = sameDay;
exports.todayKey = todayKey;
exports.monthTitle = monthTitle;
exports.fullDate = fullDate;
exports.toKey = toKey;
exports.weekStrip = weekStrip;
exports.monthGrid = monthGrid;
exports.relativeDay = relativeDay;
exports.formatSize = formatSize;
const index_1 = require("../i18n/index");
function parseDateKey(key) {
    const [y, m, d] = key.split("-").map((x) => parseInt(x, 10));
    return new Date(y, m - 1, d);
}
function addDays(d, n) {
    const r = new Date(d);
    r.setDate(r.getDate() + n);
    return r;
}
function startOfWeek(d) {
    const r = new Date(d);
    r.setDate(r.getDate() - r.getDay());
    return r;
}
function sameDay(a, b) {
    return (a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate());
}
function todayKey() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}
/** Localized month-year title, e.g. "2026年12月" or "Dec 2026". */
function monthTitle(year, month) {
    const loc = (0, index_1.tLocale)();
    if (loc === "zh-CN")
        return `${year}年${month}月`;
    return `${(0, index_1.t)().months[month - 1]} ${year}`;
}
/** Localized full date, e.g. "2026年12月9日 周三" or "Wed, Dec 9, 2026". */
function fullDate(dateKey, weekday) {
    const d = parseDateKey(dateKey);
    const loc = (0, index_1.tLocale)();
    const wd = (0, index_1.t)().weekdays[weekday];
    if (loc === "zh-CN")
        return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 ${wd}`;
    return `${wd}, ${(0, index_1.t)().months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
/** Week strip cells (7) containing `anchor`. */
function weekStrip(anchor, entriesByDate) {
    const start = startOfWeek(anchor);
    const today = new Date();
    return Array.from({ length: 7 }, (_, i) => {
        const d = addDays(start, i);
        const key = toKey(d);
        return {
            date: key,
            day: d.getDate(),
            weekday: d.getDay(),
            inMonth: true,
            isToday: sameDay(d, today),
            hasEntry: !!entriesByDate[key],
        };
    });
}
/** Month grid (weeks × 7) containing `anchor`. */
function monthGrid(year, month, entriesByDate, selected) {
    const first = new Date(year, month - 1, 1);
    const gridStart = startOfWeek(first);
    const today = new Date();
    const weeks = [];
    let cur = gridStart;
    do {
        const week = [];
        for (let i = 0; i < 7; i++) {
            const key = toKey(cur);
            week.push({
                date: key,
                day: cur.getDate(),
                weekday: cur.getDay(),
                inMonth: cur.getMonth() === month - 1,
                isToday: sameDay(cur, today),
                hasEntry: !!entriesByDate[key],
            });
            cur = addDays(cur, 1);
        }
        weeks.push(week);
    } while (cur.getMonth() === month - 1 || (cur.getDay() !== 0 && false));
    return weeks;
}
function toKey(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}
/** Relative label vs today: 今天 / 昨天 / N 天前 etc. */
function relativeDay(dateKey) {
    const d = parseDateKey(dateKey);
    const now = new Date();
    // compare midnights so the time of day cannot round "today" into "yesterday"
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diff = Math.round((today.getTime() - d.getTime()) / 86400000);
    const dict = (0, index_1.t)();
    if (diff === 0)
        return dict.today;
    if (diff === 1)
        return (0, index_1.tLocale)() === "zh-CN" ? "昨天" : "Yesterday";
    if (diff > 1 && diff < 7)
        return (0, index_1.tLocale)() === "zh-CN" ? `${diff} 天前` : `${diff} days ago`;
    return null;
}
function formatSize(bytes) {
    if (bytes < 1024)
        return `${bytes} B`;
    if (bytes < 1024 * 1024)
        return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}
