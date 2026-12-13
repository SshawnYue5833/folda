// storage: local usage stats, orphan cleanup
import { t } from "../../i18n/index";
import { getContainer } from "../../services/container";
import { formatSize } from "../../utils/dates";

Page({
  data: {
    t: {} as any,
    mediaBytes: "",
    diaryBytes: "",
    quota: "10.0 MB",
    mediaCount: 0,
  },

  onShow() {
    this.refresh();
  },

  refresh() {
    const c = getContainer();
    const dict = t();
    const mediaBytes = c.mediaService.totalBytes();
    const diaryBytes = c.journalRepo.storageBytes();
    const paths = new Set(
      c.journalRepo.getAll().flatMap((e) => e.media.map((m) => m.path))
    );
    this.setData({
      t: dict,
      mediaBytes: formatSize(mediaBytes),
      diaryBytes: formatSize(diaryBytes),
      mediaCount: c.mediaService.allPaths().length,
      referenced: paths,
    });
  },

  cleanOrphans() {
    const c = getContainer();
    const referenced = c.journalRepo
      .getAll()
      .flatMap((e) => e.media.map((m) => m.path))
      .filter((p) => !p.startsWith("demo://"));
    const n = c.mediaService.cleanOrphans(referenced);
    wx.showToast({ title: `${t().cleaned} (${n})`, icon: "none" });
    this.refresh();
  },
} as any);
