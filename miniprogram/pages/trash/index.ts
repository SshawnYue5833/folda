import { container } from '../../services/container';
import { getCurrentLocale, t } from '../../i18n/index';
import { JournalEntry, Locale, MediaAttachment } from '../../models/index';
import {
  formatCountdownDays,
  formatDateHeader,
  formatDeletedDate,
} from '../../utils/dates';
import { excerpt } from '../../utils/text';
import { getPageThemeData, syncPageTheme } from '../../theme/index';

interface TrashUi {
  title: string;
  intro: string;
  retentionNotice: string;
  emptyTitle: string;
  emptyBody: string;
  restore: string;
  deleteForever: string;
  autoCleanHint: string;
  backToDiary: string;
}

interface TrashItem {
  id: string;
  title: string;
  excerpt: string;
  dateLabel: string;
  deletedLabel: string;
  daysLeftLabel: string;
  isLastDay: boolean;
}

const RETENTION_DAYS = 30;

Page({
  data: {
    ...getPageThemeData(),
    locale: 'zh-CN' as Locale,
    ui: {} as TrashUi,
    items: [] as TrashItem[],
    hasItems: false,
    countText: '',
  },

  onLoad() {
    this.setupUi(getCurrentLocale());
    this.purgeExpired(true);
  },

  onShow() {
    syncPageTheme(this);
    const locale = getCurrentLocale();
    if (locale !== this.data.locale) this.setupUi(locale);
    this.purgeExpired(false);
  },

  setupUi(locale: Locale) {
    this.setData({
      locale,
      ui: {
        title: t('trash.title'),
        intro: t('trash.intro'),
        retentionNotice: t('trash.retentionNotice', { days: RETENTION_DAYS }),
        emptyTitle: t('trash.emptyTitle'),
        emptyBody: t('trash.emptyBody'),
        restore: t('trash.restore'),
        deleteForever: t('trash.deleteForever'),
        autoCleanHint: t('trash.autoCleanHint'),
        backToDiary: t('trash.backToDiary'),
      },
    });
  },

  refreshList() {
    const locale = this.data.locale as Locale;
    const entries = container.journal.listDeleted();
    const items = entries.map((entry) => this.toItem(entry, locale));
    this.setData({
      items,
      hasItems: items.length > 0,
      countText: items.length === 1 ? t('common.entryCountOne') : t('common.entryCount', { count: items.length }),
    });
  },

  toItem(entry: JournalEntry, locale: Locale): TrashItem {
    const daysLeft = formatCountdownDays(entry.deletedAt || entry.updatedAt, RETENTION_DAYS);
    return {
      id: entry.id,
      title: entry.title || t('common.untitled'),
      excerpt: entry.content ? excerpt(entry.content, 95) : t('diary.previewNoText'),
      dateLabel: formatDateHeader(entry.diaryDate, locale),
      deletedLabel: t('trash.deletedOn', {
        date: formatDeletedDate(entry.deletedAt || entry.updatedAt, locale),
      }),
      daysLeftLabel: daysLeft <= 0 ? t('trash.lastDay') : t('trash.daysLeft', { count: daysLeft }),
      isLastDay: daysLeft <= 0,
    };
  },

  purgeExpired(initial: boolean) {
    const deleted = container.journal.listDeleted();
    const now = Date.now();
    const expired = deleted.filter((entry) => {
      const deletedAt = new Date(entry.deletedAt || entry.updatedAt).getTime();
      return !Number.isNaN(deletedAt) && now - deletedAt >= RETENTION_DAYS * 86400000;
    });
    if (expired.length) {
      expired.forEach((entry) => {
        this.permanentlyDeleteEntry(entry);
      });
      wx.showToast({ title: t('trash.purgedToast', { count: expired.length }), icon: 'none' });
    }
    this.refreshList();
  },

  permanentlyDeleteEntry(entry: JournalEntry) {
    const removed = container.journal.permanentlyDelete(entry.id);
    container.moods.removeForEntry(entry.id);
    if (!removed) return;
    const paths: string[] = [];
    removed.media.forEach((media: MediaAttachment) => {
      if (media.localPath) paths.push(media.localPath);
      if (media.thumbPath) paths.push(media.thumbPath);
    });
    paths.forEach((path) => {
      if (!container.journal.isPathReferenced(path)) {
        container.media.deleteByPath(path);
      }
    });
  },

  async onRestore(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    if (!id) return;
    const entry = container.journal.getById(id);
    if (!entry) return;
    let missingCount = 0;
    try {
      const verified = await container.media.verifyAttachments(entry.media);
      missingCount = verified.filter((media) => media.missing).length;
      container.journal.update(id, { media: verified, deleted: false, deletedAt: undefined });
      // update() may keep the deleted flag if the platform strips undefined:
      // call restore explicitly so the intended state is unambiguous.
      container.journal.restore(id);
      this.refreshList();
      wx.showToast({
        title:
          missingCount > 0
            ? t('trash.restoreMissing', { count: missingCount })
            : t('trash.restored'),
        icon: 'none',
      });
    } catch (error) {
      wx.showToast({ title: t('errors.genericBody'), icon: 'none' });
    }
  },

  onDeleteForever(event: WechatMiniprogram.TouchEvent) {
    const id = event.currentTarget.dataset.id as string;
    const entry = container.journal.getById(id);
    if (!entry) return;
    wx.showModal({
      title: t('trash.deleteForeverTitle'),
      content: t('trash.deleteForeverBody'),
      confirmText: t('trash.deleteForever'),
      confirmColor: '#B46455',
      cancelText: t('common.cancel'),
      success: (res) => {
        if (!res.confirm) return;
        this.permanentlyDeleteEntry(entry);
        this.refreshList();
        wx.showToast({ title: t('trash.deletedToast'), icon: 'success' });
      },
    });
  },

  onBackToDiary() {
    wx.switchTab({ url: '/pages/diary/index' });
  },
});
