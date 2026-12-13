"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// trash: soft-deleted entries, restore / delete forever, 30-day auto purge
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const index_2 = require("../../models/index");
Page({
    data: {
        t: {},
        items: [],
    },
    onShow() {
        this.refresh();
    },
    refresh() {
        const c = (0, container_1.getContainer)();
        const dict = (0, index_1.t)();
        const deleted = c.journalRepo.getDeleted();
        const now = Date.now();
        this.setData({
            t: dict,
            items: deleted
                .map((e) => {
                const daysLeft = Math.max(0, index_2.RETENTION_DAYS - Math.floor((now - (e.deletedAt || now)) / 86400000));
                return {
                    id: e.id,
                    title: e.title || (dict.empty),
                    date: e.date,
                    time: e.time,
                    mediaCount: e.media.length,
                    daysLeft,
                };
            })
                .sort((a, b) => (a.date < b.date ? 1 : -1)),
        });
    },
    restore(e) {
        const c = (0, container_1.getContainer)();
        c.journalRepo.restore(e.currentTarget.dataset.id);
        this.refresh();
        wx.showToast({ title: (0, index_1.t)().restore + " ✓", icon: "none" });
    },
    deleteForever(e) {
        const dict = this.data.t;
        const id = e.currentTarget.dataset.id;
        wx.showModal({
            title: dict.deleteForever,
            content: dict.deleteForeverConfirm,
            confirmColor: "#E47777",
            success: (res) => {
                if (!res.confirm)
                    return;
                const c = (0, container_1.getContainer)();
                const removed = c.journalRepo.hardRemove(id);
                if (removed) {
                    for (const m of removed.media) {
                        if (!m.path.startsWith("demo://"))
                            c.mediaService.remove(m);
                    }
                }
                this.refresh();
            },
        });
    },
});
