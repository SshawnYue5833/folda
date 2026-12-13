// trash: soft-deleted entries, restore / delete forever, 30-day auto purge
import { t } from "../../i18n/index";
import { getContainer } from "../../services/container";
import { RETENTION_DAYS, type DiaryEntry } from "../../models/index";

Page({
  data: {
    t: {} as any,
    items: [] as any[],
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const c = getContainer();
    const dict = t();
    const deleted = c.journalRepo.getDeleted();
    const now = Date.now();
    this.setData({
      t: dict,
      items: deleted
        .map((e: DiaryEntry) => {
          const daysLeft = Math.max(0, RETENTION_DAYS - Math.floor((now - (e.deletedAt || now)) / 86400000));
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

  restore(e: any) {
    const c = getContainer();
    c.journalRepo.restore(e.currentTarget.dataset.id);
    this.refresh();
    wx.showToast({ title: t().restore + " ✓", icon: "none" });
  },

  deleteForever(e: any) {
    const dict = this.data.t;
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: dict.deleteForever,
      content: dict.deleteForeverConfirm,
      confirmColor: "#E47777",
      success: (res) => {
        if (!res.confirm) return;
        const c = getContainer();
        const removed = c.journalRepo.hardRemove(id);
        if (removed) {
          for (const m of removed.media) {
            if (!m.path.startsWith("demo://")) c.mediaService.remove(m);
          }
        }
        this.refresh();
      },
    });
  },
});
