"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// welcome: first-launch landing; language detection already done in app launch
const index_1 = require("../../i18n/index");
const container_1 = require("../../services/container");
const demo_1 = require("../../data/demo");
const navigation_1 = require("../../services/navigation");
const WELCOME_KEY = "folda_welcomed";
Page({
    data: {
        t: {},
        locale: "zh-CN",
    },
    onLoad() {
        this.refresh();
        const c = (0, container_1.getContainer)();
        // seed demo data on first ever launch
        try {
            if (!wx.getStorageSync("folda_seeded")) {
                const zh = (0, index_1.tLocale)() === "zh-CN";
                const demo = (0, demo_1.buildDemoData)(zh);
                c.journalRepo.replaceAll(demo.entries);
                c.moodRepo.replaceAll(demo.moods);
                wx.setStorageSync("folda_seeded", "1");
            }
        }
        catch (e) {
            /* ignore seeding failure */
        }
    },
    onShow() {
        this.refresh();
        // returning launch skips the welcome screen; switchTab can fail while the
        // reLaunch is still settling, so retry a few times
        try {
            if (wx.getStorageSync(WELCOME_KEY)) {
                const attempt = (n) => wx.switchTab({
                    url: navigation_1.Routes.diary,
                    fail: () => {
                        if (n > 0)
                            setTimeout(() => attempt(n - 1), 300);
                    },
                });
                setTimeout(() => attempt(5), 80);
            }
        }
        catch (e) {
            /* ignore */
        }
    },
    refresh() {
        const tt = (0, index_1.t)();
        this.setData({
            t: tt,
            locale: (0, index_1.tLocale)(),
            title: tt.welcomeTitle,
            subtitle: tt.welcomeSubtitle,
            start: tt.startButton,
            note: tt.privacyNote,
        });
    },
    switchLang(e) {
        const l = e.currentTarget.dataset.l;
        (0, index_1.changeLocale)(l);
        (0, container_1.getContainer)().settingsRepo.setLocale(l);
        this.refresh();
    },
    enter() {
        try {
            wx.setStorageSync(WELCOME_KEY, "1");
        }
        catch (e) {
            /* ignore */
        }
        wx.switchTab({ url: navigation_1.Routes.diary });
    },
});
