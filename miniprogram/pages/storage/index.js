"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// storage: local usage stats, orphan cleanup
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const dates_1 = require("../../utils/dates");
Page({
    data: {
        t: {},
        mediaBytes: "",
        diaryBytes: "",
        quota: "10.0 MB",
        mediaCount: 0,
    },
    onShow() {
        this.refresh();
    },
    refresh() {
        const c = (0, container_1.getContainer)();
        const dict = (0, index_1.t)();
        const mediaBytes = c.mediaService.totalBytes();
        const diaryBytes = c.journalRepo.storageBytes();
        const paths = new Set(c.journalRepo.getAll().flatMap((e) => e.media.map((m) => m.path)));
        this.setData({
            t: dict,
            mediaBytes: (0, dates_1.formatSize)(mediaBytes),
            diaryBytes: (0, dates_1.formatSize)(diaryBytes),
            mediaCount: c.mediaService.allPaths().length,
            referenced: paths,
        });
    },
    cleanOrphans() {
        const c = (0, container_1.getContainer)();
        const referenced = c.journalRepo
            .getAll()
            .flatMap((e) => e.media.map((m) => m.path))
            .filter((p) => !p.startsWith("demo://"));
        const n = c.mediaService.cleanOrphans(referenced);
        wx.showToast({ title: `${(0, index_1.t)().cleaned} (${n})`, icon: "none" });
        this.refresh();
    },
});
