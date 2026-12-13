"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// search: local search + filters
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const navigation_1 = require("../../services/navigation");
const MOODS = ["happy", "excited", "calm", "grateful", "neutral", "tired", "anxious", "sad", "frustrated"];
Page({
    data: {
        t: {},
        query: "",
        filters: {},
        filtersActive: false,
        showFilterPanel: false,
        moodOptions: [],
        results: [],
        searched: false,
    },
    onLoad() {
        const dict = (0, index_1.t)();
        this.setData({
            t: dict,
            moodOptions: MOODS.map((m) => ({
                id: m,
                label: dict["mood" + m.charAt(0).toUpperCase() + m.slice(1)],
            })),
        });
    },
    onQuery(e) {
        this.setData({ query: e.detail.value });
        this.runSearch();
    },
    togglePanel() {
        this.setData({ showFilterPanel: !this.data.showFilterPanel });
    },
    setFilter(e) {
        const { key, value } = e.currentTarget.dataset;
        const filters = { ...this.data.filters };
        if (filters[key] === value)
            delete filters[key];
        else
            filters[key] = value;
        this.setData({ filters });
        this.runSearch();
    },
    clearFilters() {
        this.setData({ filters: {} });
        this.runSearch();
    },
    filtersCount() {
        return Object.keys(this.data.filters).length;
    },
    runSearch() {
        const c = (0, container_1.getContainer)();
        const filters = this.data.filters;
        const results = c.journalRepo.search(this.data.query, filters);
        const dict = (0, index_1.t)();
        this.setData({
            searched: true,
            filtersActive: Object.keys(filters).length > 0,
            results: results.map((e) => ({
                id: e.id,
                title: e.title || ((0, index_1.tLocale)() === "zh-CN" ? "无标题" : "Untitled"),
                date: e.date,
                time: e.time,
                preview: e.text.length > 50 ? e.text.slice(0, 50) + "…" : e.text,
                mood: e.mood,
                photoCount: e.media.filter((m) => m.kind === "photo" || m.kind === "handwriting").length,
            })),
        });
    },
    open(e) {
        (0, navigation_1.goDetail)(e.currentTarget.dataset.id);
    },
});
