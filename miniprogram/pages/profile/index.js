"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// profile: user card, entry stats, links to settings/search/trash, companion entry
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const dates_1 = require("../../utils/dates");
Page({
    data: {
        t: {},
        statusBar: 44,
        stats: { total: 0, favorites: 0, withMedia: 0, deleted: 0 },
        storage: "",
        locale: "zh-CN",
    },
    onShow() {
        this.refresh();
    },
    refresh() {
        const c = (0, container_1.getContainer)();
        const dict = (0, index_1.t)();
        const entries = c.journalRepo.getAll();
        const counts = c.journalRepo.countAll();
        this.setData({
            t: dict,
            stats: {
                total: counts.total,
                favorites: entries.filter((e) => e.favorite).length,
                withMedia: counts.withMedia,
                deleted: counts.deleted,
            },
            storage: (0, dates_1.formatSize)(c.mediaService.totalBytes() + c.journalRepo.storageBytes()),
            locale: (0, index_1.tLocale)(),
        });
    },
    go(e) {
        wx.navigateTo({ url: e.currentTarget.dataset.url });
    },
    logout() {
        const dict = this.data.t;
        wx.showModal({
            title: dict.logout,
            content: dict.confirm + "?",
            success: (res) => {
                if (res.confirm) {
                    (0, container_1.getContainer)().authService.logout();
                    wx.reLaunch({ url: "/pages/welcome/index" });
                }
            },
        });
    },
});
