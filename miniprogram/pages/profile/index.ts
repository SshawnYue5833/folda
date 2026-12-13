// profile: user card, entry stats, links to settings/search/trash, companion entry
import { t, tLocale } from "../../i18n/index";
import { getContainer } from "../../services/container";
import { formatSize } from "../../utils/dates";

Page({
  data: {
    t: {} as any,
    statusBar: 44,
    stats: { total: 0, favorites: 0, withMedia: 0, deleted: 0 },
    storage: "",
    locale: "zh-CN",
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const c = getContainer();
    const dict = t();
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
      storage: formatSize(c.mediaService.totalBytes() + c.journalRepo.storageBytes()),
      locale: tLocale(),
    });
  },

  go(e: any) {
    wx.navigateTo({ url: e.currentTarget.dataset.url });
  },

  logout() {
    const dict = this.data.t;
    wx.showModal({
      title: dict.logout,
      content: dict.confirm + "?",
      success: (res) => {
        if (res.confirm) {
          getContainer().authService.logout();
          wx.reLaunch({ url: "/pages/welcome/index" });
        }
      },
    });
  },
} as any);
