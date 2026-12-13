"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Diary home — dark navy header, week strip calendar, summary cards, day timeline
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const dates_1 = require("../../utils/dates");
const navigation_1 = require("../../services/navigation");
function keyOf(d) {
    return (0, dates_1.toKey)(d);
}
Page({
    data: {
        t: {},
        statusBarH: 44,
        greeting: "",
        monthYear: "",
        weekCells: [],
        monthCells: [],
        expanded: false,
        selectedDate: "",
        selectedFull: "",
        weekdayLabel: "",
        relative: "",
        isToday: false,
        summary: [],
        entries: [],
        entryCount: 0,
    },
    onLoad() {
        try {
            const info = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
            this.setData({ statusBarH: info.statusBarHeight || 44 });
        }
        catch (e) {
            /* default */
        }
        this.setData({ selectedDate: (0, dates_1.todayKey)() });
    },
    onShow() {
        this.refresh();
    },
    refresh() {
        const c = (0, container_1.getContainer)();
        const dict = (0, index_1.t)();
        const selected = this.data.selectedDate || (0, dates_1.todayKey)();
        const entriesByDate = c.journalRepo.getEntriesByDate();
        const week = (0, dates_1.weekStrip)((0, dates_1.parseDateKey)(selected), entriesByDate);
        const d = (0, dates_1.parseDateKey)(selected);
        const monthCells = (0, dates_1.monthGrid)(d.getFullYear(), d.getMonth() + 1, entriesByDate);
        const h = new Date().getHours();
        const greeting = h < 12 ? dict.greetingMorning : h < 18 ? dict.greetingAfternoon : dict.greetingEvening;
        const all = c.journalRepo.getAll();
        const todayEntries = all.filter((e) => e.date === (0, dates_1.todayKey)()).length;
        const photos = all.reduce((n, e) => n + e.media.filter((m) => m.kind === "photo" || m.kind === "handwriting").length, 0);
        const now = Date.now();
        const weekCount = all.filter((e) => {
            const diff = (now - (0, dates_1.parseDateKey)(e.date).getTime()) / 86400000;
            return diff >= -1 && diff <= 7;
        }).length;
        let moodVal = "—";
        const todays = c.moodRepo.getByDate((0, dates_1.todayKey)());
        if (todays.length) {
            const m = todays[todays.length - 1].mood;
            moodVal = dict["mood" + m.charAt(0).toUpperCase() + m.slice(1)];
        }
        const dayEntries = c.journalRepo.getByDate(selected);
        const wd = d.getDay();
        this.setData({
            t: dict,
            greeting,
            monthYear: (0, dates_1.monthTitle)(d.getFullYear(), d.getMonth() + 1),
            weekCells: week,
            monthCells,
            selectedDate: selected,
            selectedFull: (0, dates_1.fullDate)(selected, wd),
            weekdayLabel: dict.weekdays[wd],
            relative: (0, dates_1.relativeDay)(selected) || "",
            isToday: selected === (0, dates_1.todayKey)(),
            summary: [
                { key: "today", label: dict.todayEntries, value: String(todayEntries), accent: "blue" },
                { key: "photos", label: dict.photosCaptured, value: String(photos), accent: "amber" },
                { key: "mood", label: dict.moodOverview, value: moodVal, accent: "green" },
                { key: "week", label: dict.memoriesThisWeek, value: String(weekCount), accent: "blue" },
            ],
            entries: dayEntries.map((e) => this.decorate(e, dict)),
            entryCount: dayEntries.length,
        });
    },
    decorate(e, dict) {
        return {
            id: e.id,
            title: e.title || ((0, index_1.tLocale)() === "zh-CN" ? "无标题" : "Untitled"),
            preview: e.text.length > 60 ? e.text.slice(0, 60) + "…" : e.text,
            time: e.time,
            mood: e.mood,
            moodLabel: e.mood ? dict["mood" + e.mood.charAt(0).toUpperCase() + e.mood.slice(1)] : "",
            photos: e.media.filter((m) => m.kind === "photo" || m.kind === "handwriting").slice(0, 3),
            hasVideo: e.media.some((m) => m.kind === "video"),
            hasAudio: e.media.some((m) => m.kind === "audio"),
            favorite: e.favorite,
            hasAI: !!e.ai && !e.ai.outdated,
        };
    },
    shiftWeek(n) {
        const d = (0, dates_1.parseDateKey)(this.data.selectedDate);
        const sel = (0, dates_1.addDays)(d, n);
        this.setData({ selectedDate: keyOf(sel) });
        this.refresh();
    },
    prevWeek() {
        this.shiftWeek(-7);
    },
    nextWeek() {
        this.shiftWeek(7);
    },
    goToday() {
        this.setData({ selectedDate: (0, dates_1.todayKey)() });
        this.refresh();
    },
    toggleExpand() {
        this.setData({ expanded: !this.data.expanded });
    },
    tapDay(e) {
        this.setData({ selectedDate: e.currentTarget.dataset.date, expanded: false });
        this.refresh();
    },
    createEntry() {
        (0, navigation_1.goEditor)(undefined, this.data.selectedDate);
    },
    openEntry(e) {
        (0, navigation_1.goDetail)(e.currentTarget.dataset.id);
    },
});
