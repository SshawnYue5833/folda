"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// insights: weekly/monthly activity, mood trend, topics, on this day, monthly recap
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const dates_1 = require("../../utils/dates");
Page({
    data: {
        t: {},
        statusBar: 44,
        weekly: [],
        monthly: [],
        moodTrend: [],
        topics: [],
        onThisDay: [],
        recap: null,
        hasData: false,
        totalEntries: 0,
        monthLabel: "",
    },
    onShow() {
        this.refresh();
    },
    refresh() {
        const c = (0, container_1.getContainer)();
        const dict = (0, index_1.t)();
        const all = c.journalRepo.getAll();
        const now = new Date();
        // weekly activity: last 7 days counts
        const weekly = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date(now);
            d.setDate(d.getDate() - i);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
            const count = all.filter((e) => e.date === key).length;
            weekly.push({
                label: dict.weekdays[d.getDay()],
                count,
                isToday: i === 0,
            });
        }
        const wMax = Math.max(1, ...weekly.map((w) => w.count));
        // monthly activity: 4 weeks of current month approx
        const monthly = [];
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        for (let w = 0; w < 4; w++) {
            const s = new Date(monthStart);
            s.setDate(s.getDate() + w * 7);
            const en = new Date(s);
            en.setDate(en.getDate() + 6);
            const count = all.filter((e) => {
                const ed = (0, dates_1.parseDateKey)(e.date);
                return ed >= s && ed <= en && ed.getMonth() === now.getMonth();
            }).length;
            monthly.push({ label: `${dict.weekLabel}${w + 1}`, count });
        }
        const mMax = Math.max(1, ...monthly.map((m) => m.count));
        // mood trend counts (distribution over dates)
        const moods = c.moodRepo.getAll();
        const moodTrend = MOODS_MINI.map((m) => ({
            mood: m,
            label: dict["mood" + m.charAt(0).toUpperCase() + m.slice(1)],
            count: moods.filter((r) => r.mood === m).length,
        })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
        const mtMax = Math.max(1, ...moodTrend.map((m) => m.count));
        // topics from tags & AI
        const tagCount = {};
        for (const e of all) {
            for (const tag of e.tags)
                tagCount[tag] = (tagCount[tag] || 0) + 1;
            if (e.ai) {
                for (const tp of e.ai.topics)
                    tagCount[tp] = (tagCount[tp] || 0) + 1;
            }
        }
        const topics = Object.entries(tagCount)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);
        // on this day (previous years)
        const md = now.getMonth() + 1, dd = now.getDate();
        const onThisDay = all.filter((e) => {
            const ed = (0, dates_1.parseDateKey)(e.date);
            return ed.getMonth() + 1 === md && ed.getDate() === dd && ed.getFullYear() < now.getFullYear();
        });
        // monthly recap
        const monthEntries = all.filter((e) => {
            const ed = (0, dates_1.parseDateKey)(e.date);
            return ed.getMonth() === now.getMonth() && ed.getFullYear() === now.getFullYear();
        });
        const favs = monthEntries.filter((e) => e.favorite).length;
        const withMedia = monthEntries.filter((e) => e.media.length).length;
        const recap = {
            total: monthEntries.length,
            favorites: favs,
            withMedia,
            monthLabel: (0, dates_1.monthTitle)(now.getFullYear(), now.getMonth() + 1),
        };
        this.setData({
            t: dict,
            weekly: weekly.map((w) => ({ ...w, pct: Math.round((w.count / wMax) * 100) })),
            monthly: monthly.map((m) => ({ ...m, pct: Math.round((m.count / mMax) * 100) })),
            moodTrend: moodTrend.map((m) => ({ ...m, pct: Math.round((m.count / mtMax) * 100) })),
            topics,
            onThisDay: onThisDay.map((e) => this.decorate(e, dict)),
            recap,
            hasData: all.length > 0,
            totalEntries: all.length,
        });
    },
    decorate(e, dict) {
        return {
            id: e.id,
            title: e.title || ((0, index_1.tLocale)() === "zh-CN" ? "无标题" : "Untitled"),
            date: e.date,
            preview: e.text.length > 50 ? e.text.slice(0, 50) + "…" : e.text,
        };
    },
    openEntry(e) {
        wx.navigateTo({ url: `/pages/detail/index?id=${e.currentTarget.dataset.id}` });
    },
});
const MOODS_MINI = ["happy", "excited", "calm", "grateful", "neutral", "tired", "anxious", "sad", "frustrated"];
