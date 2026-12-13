"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// settings: language, notifications, privacy, storage, export/sync/sub placeholders, reset
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
Page({
    data: {
        t: {},
        locale: "zh-CN",
        notifications: false,
        langOptions: [],
    },
    onShow() {
        this.refresh();
    },
    refresh() {
        const c = (0, container_1.getContainer)();
        const s = c.settingsRepo.get();
        this.setData({
            t: (0, index_1.t)(),
            locale: s.locale,
            notifications: s.notifications,
            langOptions: [
                { id: "zh-CN", label: (0, index_1.t)().languageZh },
                { id: "en", label: (0, index_1.t)().languageEn },
            ],
        });
    },
    pickLang(e) {
        const l = e.currentTarget.dataset.id;
        (0, index_1.changeLocale)(l);
        (0, container_1.getContainer)().settingsRepo.setLocale(l);
        this.refresh();
    },
    toggleNotify(e) {
        (0, container_1.getContainer)().settingsRepo.update({ notifications: e.detail.value });
        this.refresh();
    },
    go(e) {
        wx.navigateTo({ url: e.currentTarget.dataset.url });
    },
    resetData() {
        const dict = this.data.t;
        wx.showModal({
            title: dict.resetData,
            content: dict.resetConfirm,
            confirmColor: "#E47777",
            success: (res) => {
                if (!res.confirm)
                    return;
                const c = (0, container_1.getContainer)();
                const demo = require("../../data/demo").buildDemoData((0, index_1.tLocale)() === "zh-CN");
                c.journalRepo.replaceAll(demo.entries);
                c.moodRepo.replaceAll(demo.moods);
                wx.showToast({ title: dict.resetDone, icon: "success" });
            },
        });
    },
    exportData() {
        const c = (0, container_1.getContainer)();
        c.exportService.exportDiaries().then((path) => {
            const dict = (0, index_1.t)();
            wx.showToast({
                title: path ? (dict.storageNote.length > 15 ? dict.exportPlaceholder : dict.exportPlaceholder) : dict.exportPlaceholder,
                icon: "none",
            });
        });
    },
});
