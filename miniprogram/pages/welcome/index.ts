// welcome: first-launch landing; language detection already done in app launch
import { t, tLocale, changeLocale } from "../../i18n/index";
import { getContainer } from "../../services/container";
import { buildDemoData } from "../../data/demo";
import { Routes } from "../../services/navigation";
import type { Locale } from "../../i18n/types";

const WELCOME_KEY = "folda_welcomed";

Page({
  data: {
    t: {} as any,
    locale: "zh-CN" as Locale,
  },

  onLoad() {
    this.refresh();
    const c = getContainer();
    // seed demo data on first ever launch
    try {
      if (!wx.getStorageSync("folda_seeded")) {
        const zh = tLocale() === "zh-CN";
        const demo = buildDemoData(zh);
        c.journalRepo.replaceAll(demo.entries);
        c.moodRepo.replaceAll(demo.moods);
        wx.setStorageSync("folda_seeded", "1");
      }
    } catch (e) {
      /* ignore seeding failure */
    }
  },

  onShow() {
    this.refresh();
    // returning launch skips the welcome screen; switchTab can fail while the
    // reLaunch is still settling, so retry a few times
    try {
      if (wx.getStorageSync(WELCOME_KEY)) {
        const attempt = (n: number) =>
          wx.switchTab({
            url: Routes.diary,
            fail: () => {
              if (n > 0) setTimeout(() => attempt(n - 1), 300);
            },
          });
        setTimeout(() => attempt(5), 80);
      }
    } catch (e) {
      /* ignore */
    }
  },

  refresh() {
    const tt = t();
    this.setData({
      t: tt,
      locale: tLocale(),
      title: tt.welcomeTitle,
      subtitle: tt.welcomeSubtitle,
      start: tt.startButton,
      note: tt.privacyNote,
    });
  },

  switchLang(e: any) {
    const l = e.currentTarget.dataset.l as Locale;
    changeLocale(l);
    getContainer().settingsRepo.setLocale(l);
    this.refresh();
  },

  enter() {
    try {
      wx.setStorageSync(WELCOME_KEY, "1");
    } catch (e) {
      /* ignore */
    }
    wx.switchTab({ url: Routes.diary });
  },
});
