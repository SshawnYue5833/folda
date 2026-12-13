// settings: language, notifications, privacy, storage, export/sync/sub placeholders, reset
import { t, tLocale, changeLocale } from "../../i18n/index";
import { getContainer } from "../../services/container";
import type { Locale } from "../../i18n/types";

Page({
  data: {
    t: {} as any,
    locale: "zh-CN",
    notifications: false,
    langOptions: [] as { id: Locale; label: string }[],
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const c = getContainer();
    const s = c.settingsRepo.get();
    this.setData({
      t: t(),
      locale: s.locale,
      notifications: s.notifications,
      langOptions: [
        { id: "zh-CN", label: t().languageZh },
        { id: "en", label: t().languageEn },
      ],
    });
  },

  pickLang(e: any) {
    const l = e.currentTarget.dataset.id as Locale;
    changeLocale(l);
    getContainer().settingsRepo.setLocale(l);
    this.refresh();
  },

  toggleNotify(e: any) {
    getContainer().settingsRepo.update({ notifications: e.detail.value });
    this.refresh();
  },

  go(e: any) {
    wx.navigateTo({ url: e.currentTarget.dataset.url });
  },

  resetData() {
    const dict = this.data.t;
    wx.showModal({
      title: dict.resetData,
      content: dict.resetConfirm,
      confirmColor: "#E47777",
      success: (res) => {
        if (!res.confirm) return;
        const c = getContainer();
        const demo = require("../../data/demo").buildDemoData(tLocale() === "zh-CN");
        c.journalRepo.replaceAll(demo.entries);
        c.moodRepo.replaceAll(demo.moods);
        wx.showToast({ title: dict.resetDone, icon: "success" });
      },
    });
  },

  exportData() {
    const c = getContainer();
    c.exportService.exportDiaries().then((path) => {
      const dict = t();
      wx.showToast({
        title: path ? (dict.storageNote.length > 15 ? dict.exportPlaceholder : dict.exportPlaceholder) : dict.exportPlaceholder,
        icon: "none",
      });
    });
  },
});
